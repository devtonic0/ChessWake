import { Chess } from 'chess.js';
import puzzleData from '../../assets/puzzles/mate_puzzles.json';

export interface Puzzle {
  fen: string;
  solution: string[];
  elo?: number;
}

let cachedPuzzles: { [key: number]: Puzzle[] } = {};

export const fetchMateInPuzzle = async (mateIn: number, targetElo = 1000): Promise<Puzzle | null> => {
  try {
    if (!cachedPuzzles[mateIn]) {
      cachedPuzzles[mateIn] = puzzleData
        .filter(p => p.themes.includes(`mateIn${mateIn}`) && p.fen && Array.isArray(p.moves))
        .map(p => ({ fen: p.fen, solution: p.moves, elo: p.elo }));
    }

    const puzzles = cachedPuzzles[mateIn];
    if (!puzzles || puzzles.length === 0) return null;

    const filtered = puzzles.filter(p => typeof p.elo === 'number');
    const sorted = filtered.sort((a, b) =>
      Math.abs((a.elo ?? 0) - targetElo) - Math.abs((b.elo ?? 0) - targetElo)
    );

    return sorted[0] || null;
  } catch (err) {
    console.error('Puzzle fetch error:', err);
    return null;
  }
};
