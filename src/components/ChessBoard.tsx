// ChessBoard.tsx (with hint support added)
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { COLORS } from '../utils/theme';

interface ChessBoardProps {
  position: string;
  onMove: (move: { from: string; to: string; promotion?: string }) => void;
  playerColor?: 'w' | 'b';
  lastMove?: string;
  disabled?: boolean;
  showLegalMoves?: boolean;
  squareColors?: {
    light: string;
    dark: string;
  };
  hintMove?: { from: string; to: string } | null;
}

const ChessBoard: React.FC<ChessBoardProps> = ({
  position,
  onMove,
  playerColor = 'w',
  disabled = false,
  showLegalMoves = false,
  squareColors = {
    light: '#fff',
    dark: '#ccc',
  },
  hintMove = null,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [board, setBoard] = useState<string[][]>([]);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [invalidSquare, setInvalidSquare] = useState<string | null>(null);

  useEffect(() => {
    const parseFen = (fen: string) => {
      const boardPart = fen.split(' ')[0];
      const rows = boardPart.split('/');
      const newBoard: string[][] = [];

      rows.forEach(row => {
        const rowArray: string[] = [];
        for (let i = 0; i < row.length; i++) {
          const char = row[i];
          if (!isNaN(Number(char))) {
            for (let j = 0; j < parseInt(char); j++) {
              rowArray.push('');
            }
          } else {
            rowArray.push(char);
          }
        }
        newBoard.push(rowArray);
      });

      return newBoard;
    };

    setBoard(parseFen(position));
  }, [position]);

  const handleSquareTap = (row: number, col: number) => {
    if (disabled) return;
    const fileChar = String.fromCharCode(97 + col);
    const rankChar = 8 - row;
    const squareNotation = fileChar + rankChar;

    if (selectedSquare === squareNotation) {
      setSelectedSquare(null);
      setLegalMoves([]);
      return;
    }

    if (selectedSquare) {
      const from = selectedSquare;
      const to = squareNotation;
      onMove({ from, to, promotion: 'q' });
      setSelectedSquare(null);
      setLegalMoves([]);
    } else {
      const piece = board[row][col];
      const isPlayerPiece = (playerColor === 'w' && piece === piece.toUpperCase()) ||
                            (playerColor === 'b' && piece === piece.toLowerCase());

      if (piece && isPlayerPiece) {
        setSelectedSquare(squareNotation);

        if (showLegalMoves) {
          const game = new (require('chess.js')).Chess(position);
          const moves = game.moves({ square: squareNotation, verbose: true });
          setLegalMoves(moves.map((m: any) => m.to));
        }
      }
    }
  };

  const getPieceImage = (piece: string) => {
    const pieceMap: Record<string, any> = {
      p: require('../../assets/pieces/bp.png'),
      n: require('../../assets/pieces/bn.png'),
      b: require('../../assets/pieces/bb.png'),
      r: require('../../assets/pieces/br.png'),
      q: require('../../assets/pieces/bq.png'),
      k: require('../../assets/pieces/bk.png'),
      P: require('../../assets/pieces/wp.png'),
      N: require('../../assets/pieces/wn.png'),
      B: require('../../assets/pieces/wb.png'),
      R: require('../../assets/pieces/wr.png'),
      Q: require('../../assets/pieces/wq.png'),
      K: require('../../assets/pieces/wk.png'),
    };
    return pieceMap[piece] || null;
  };

  const isSquareDark = (row: number, col: number) => (row + col) % 2 === 1;

  const displayBoard = playerColor === 'w' ? board : [...board].reverse().map(row => [...row].reverse());
  const screenWidth = Dimensions.get('window').width;
  const boardSize = Math.min(screenWidth - 32, 360);
  const squareSize = boardSize / 8;

  return (
    <View style={[styles.board, { width: boardSize, height: boardSize }]}> 
      {displayBoard.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.row}>
          {row.map((piece, colIndex) => {
            const actualRow = playerColor === 'w' ? rowIndex : 7 - rowIndex;
            const actualCol = playerColor === 'w' ? colIndex : 7 - colIndex;
            const fileChar = String.fromCharCode(97 + actualCol);
            const rankChar = 8 - actualRow;
            const squareNotation = fileChar + rankChar;
            const isDark = isSquareDark(rowIndex, colIndex);
            const isSelected = selectedSquare === squareNotation;
            const isLegal = legalMoves.includes(squareNotation);
            const isHint = hintMove && (squareNotation === hintMove.from || squareNotation === hintMove.to);

            return (
              <TouchableOpacity
                key={`square-${rowIndex}-${colIndex}`}
                style={[styles.square, {
                  width: squareSize,
                  height: squareSize,
                  backgroundColor: isDark ? squareColors.dark : squareColors.light
                },
                  isSelected && styles.selectedSquare,
                  isLegal && styles.legalMoveHighlight,
                  isHint && styles.hintSquare,
                  squareNotation === invalidSquare && styles.invalidSquare]}
                onPress={() => handleSquareTap(actualRow, actualCol)}
                disabled={disabled}
              >
                {getPieceImage(piece) && (
                  <Image
                    source={getPieceImage(piece)}
                    style={{
                      width: squareSize * 0.85,
                      height: squareSize * 0.85,
                      resizeMode: 'contain',
                    }}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  board: {
    borderWidth: 4,
    borderColor: COLORS.GOLD_YELLOW,
    borderRadius: 12,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  row: {
    flex: 1,
    flexDirection: 'row'
  },
  square: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  selectedSquare: {
    backgroundColor: '#ffd70066',
  },
  legalMoveHighlight: {
    borderWidth: 2,
    borderColor: COLORS.GOLD_YELLOW,
  },
  hintSquare: {
    borderWidth: 2,
    borderColor: '#00ff00',
  },
  invalidSquare: {
    backgroundColor: '#ff4d4d',
  },
});

export default ChessBoard;
