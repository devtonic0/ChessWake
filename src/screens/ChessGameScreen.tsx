// ChessGameScreen.tsx (Puzzle-Only Mode with ELO integration)
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  BackHandler,
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { Chess } from 'chess.js';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import ChessBoard from '../components/ChessBoard';
import Button from '../components/Button';
import AlarmService from '../services/AlarmService';
import EloService from '../services/EloService';
import { RootStackParamList } from '../types/navigation';
import { COLORS, FONT_SIZES, SPACING } from '../utils/theme';

import { Alarm, GameResult } from '../types';
import { fetchMateInPuzzle } from '../services/PuzzleService';

type ChessGameScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ChessGame'>;
type ChessGameScreenRouteProp = RouteProp<RootStackParamList, 'ChessGame'>;

interface Props {
  navigation: ChessGameScreenNavigationProp;
  route: ChessGameScreenRouteProp;
}

async function fetchPuzzleMatchingElo(targetElo: number, mateIn: number): Promise<any | null> {
  const allPuzzlesRaw = await fetchMateInPuzzle(mateIn);
  console.log('Fetched puzzles:', allPuzzlesRaw);

  const allPuzzles = Array.isArray(allPuzzlesRaw) ? allPuzzlesRaw : [allPuzzlesRaw];

  const filtered = allPuzzles
    .map(p => {
      if (!p.moves && Array.isArray(p.solution)) {
        p.moves = p.solution;
      }
      return p;
    })
    .filter(p => typeof p.elo === 'number' && typeof p.fen === 'string' && Array.isArray(p.moves));

  if (filtered.length === 0) {
    console.log('❌ No valid puzzles after filtering');
    return null;
  }

  const sorted = filtered.sort((a, b) =>
    Math.abs(a.elo - targetElo) - Math.abs(b.elo - targetElo)
  );

  const bestMatch = sorted[0];
  console.log('✅ Returning puzzle:', bestMatch);
  return bestMatch;
}



const ChessGameScreen: React.FC<Props> = ({ navigation, route }) => {
  const { alarmId } = route.params;
  const [alarm, setAlarm] = useState<Alarm | null>(null);
  const [chess, setChess] = useState<Chess>(new Chess());
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [status, setStatus] = useState('');
  const [thinking, setThinking] = useState(false);
  const [puzzleMoves, setPuzzleMoves] = useState<string[]>([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  const [hintMove, setHintMove] = useState<{ from: string; to: string } | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const [fontsLoaded] = useFonts({ PlayfairDisplay_700Bold });

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
    loadAlarmAndPuzzle();
    playAlarmSound();
    return () => {
      backHandler.remove();
      stopAlarmSound();
    };
  }, [alarmId]);

  const playAlarmSound = async () => {
    try {
      // const { sound } = await Audio.Sound.createAsync(require('../../assets/sounds/alarm-sound.mp3'), { shouldPlay: true, isLooping: true });
      // soundRef.current = sound;
    } catch (e) {
      console.error('Alarm sound error:', e);
    }
  };

  const stopAlarmSound = async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  };

  const loadAlarmAndPuzzle = async () => {
    const alarms = await AlarmService.getAlarms();
    const found = alarms.find(a => a.id === alarmId);
    if (!found) return;
    setAlarm(found);

    const depth = found.chessSettings.minimumMoves || 2;
    const stats = await EloService.getUserStats();
    const userElo = stats.elo;
    console.log('User ELO:', userElo);
    const puzzle = await fetchPuzzleMatchingElo(userElo, depth);
console.log('📦 Puzzle returned to screen:', puzzle);
    console.log('Selected puzzle:', puzzle);
    if (!puzzle) return;
    const newGame = new Chess();
    newGame.load(puzzle.fen);
    setChess(newGame);
    setPuzzleMoves(puzzle.moves);
    console.log('Loaded moves:', puzzle.moves);
    setCurrentMoveIndex(0);
    setPlayerColor(newGame.turn());
    setHintMove(null);
    updateStatus(newGame);
  };

  const maybeAutoPlayOpponentMove = (game: Chess, solution: string[], index: number) => {
    if (solution.length > index && game.turn() !== playerColor) {
      const moveSan = solution[index];
      const legalMoves = game.moves({ verbose: true });
      for (let move of legalMoves) {
        const tempGame = new Chess(game.fen());
        const result = tempGame.move(move);
        if (result?.san === moveSan) {
          game.move(move);
          const updatedGame = new Chess(game.fen());
          setChess(updatedGame);
          setCurrentMoveIndex(index + 1);
          updateStatus(updatedGame);
          setHintMove(null);
          setTimeout(() => maybeAutoPlayOpponentMove(updatedGame, solution, index + 1), 400);
          return;
        }
      }
    }
  };

  const handleMove = async (move: { from: string; to: string; promotion?: string }) => {
    if (!puzzleMoves.length || currentMoveIndex >= puzzleMoves.length) return;
    const expectedSan = puzzleMoves[currentMoveIndex];
    const current = new Chess(chess.fen());
    const result = current.move({ from: move.from, to: move.to, promotion: move.promotion });

    if (result && result.san === expectedSan) {
      await EloService.updateElo(GameResult.CORRECT, EloService.calculateEngineElo(alarm?.chessSettings.minimumMoves || 1));
      const nextIndex = currentMoveIndex + 1;
      setChess(new Chess(current.fen()));
      setCurrentMoveIndex(nextIndex);
      setHintMove(null);
      updateStatus(current);

      if (nextIndex === puzzleMoves.length) return dismissAlarm();
      setTimeout(() => maybeAutoPlayOpponentMove(current, puzzleMoves, nextIndex), 500);
    } else {
      await EloService.updateElo(GameResult.INCORRECT, EloService.calculateEngineElo(alarm?.chessSettings.minimumMoves || 1));
      Alert.alert('Incorrect move', 'Try again!');
    }
  };

  const showHint = () => {
    if (!puzzleMoves.length || currentMoveIndex >= puzzleMoves.length) return;
    const expectedSan = puzzleMoves[currentMoveIndex];
    const game = new Chess(chess.fen());
    const legalMoves = game.moves({ verbose: true });
    for (let move of legalMoves) {
      const tempGame = new Chess(game.fen());
      const result = tempGame.move(move);
      if (result?.san === expectedSan) {
        setHintMove({ from: move.from, to: move.to });
        break;
      }
    }
  };

  const updateStatus = (game: Chess) => {
    const msg = game.isCheckmate() ? 'Checkmate!' :
                game.isDraw() ? 'Draw!' :
                game.isCheck() ? 'Check!' :
                `${game.turn() === 'w' ? 'White' : 'Black'} to move`;
    setStatus(msg);
  };

  const dismissAlarm = () => {
    stopAlarmSound();
    setTimeout(() => {
      Alert.alert('Puzzle Complete', 'You solved the puzzle!', [
        { text: 'OK', onPress: () => navigation.navigate('Home', { refresh: true }) }
      ]);
    }, 300);
  };

  if (!fontsLoaded) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} />
        <Text style={styles.title}>ChessWake</Text>
        <Text style={styles.alarmTime}>{alarm ? `${alarm.hour.toString().padStart(2, '0')}:${alarm.minute.toString().padStart(2, '0')}` : ''}</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>Mate in {alarm?.chessSettings.minimumMoves}</Text>
      </View>

      <View style={styles.boardGlow}>
        <ChessBoard
          position={chess.fen()}
          onMove={handleMove}
          playerColor={playerColor}
          disabled={thinking || chess.turn() !== playerColor}
          showLegalMoves
          squareColors={{ light: '#d4af37', dark: '#636363' }}
          hintMove={hintMove}
        />
      </View>

      <Text style={styles.status}>{thinking ? '...' : status}</Text>

      <View style={styles.actionsContainer}>
        <Button title="Retry" onPress={loadAlarmAndPuzzle} variant="secondary" style={styles.actionButton} />
        <Button title="Hint" onPress={showHint} variant="primary" style={styles.actionButton} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.DEEP_CHARCOAL, padding: SPACING.M, paddingTop: '15%' },
  header: { alignItems: 'center', marginBottom: SPACING.L },
  logo: { width: 64, height: 64, marginBottom: SPACING.S },
  title: { fontSize: 28, fontFamily: 'PlayfairDisplay_700Bold', color: COLORS.GOLD_YELLOW },
  alarmTime: { fontSize: FONT_SIZES.ALARM_TIME / 2, fontWeight: 'bold', color: COLORS.BRIGHT_WHITE, marginTop: SPACING.S },
  infoContainer: { alignItems: 'center', marginBottom: SPACING.M },
  infoText: { fontSize: FONT_SIZES.BODY, color: COLORS.SOFT_GRAY },
  boardGlow: { alignSelf: 'center', width: '100%', aspectRatio: 1, maxWidth: 360, borderRadius: 12, overflow: 'hidden', shadowColor: COLORS.GOLD_YELLOW, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 20, elevation: 15 },
  status: { fontSize: FONT_SIZES.SUBHEADING, color: COLORS.BRIGHT_WHITE, textAlign: 'center', marginTop: SPACING.L, marginBottom: SPACING.M },
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginTop: SPACING.M },
  actionButton: { width: '40%' },
});

export default ChessGameScreen;
