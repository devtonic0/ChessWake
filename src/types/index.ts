export interface Alarm {
  id: string;
  hour: number;
  minute: number;
  days: string[];
  active: boolean;
  chessSettings: ChessSettings;
}

export interface ChessSettings {
  mode: 'moves' | 'puzzle';
  minimumMoves?: number;
  difficulty?: string;
  initialElo?: number;
}

export interface UserStats {
  elo: number;
  correctMoves: number;
  incorrectMoves: number;
  historyElo: Array<{
    date: string;
    elo: number;
  }>;
}

export enum GameResult {
  CORRECT = 'correct',
  INCORRECT = 'incorrect'
}

export enum SubscriptionTier {
  FREE = 'free',
  PREMIUM = 'premium'
}

export interface SubscriptionFeatures {
  maxAlarms: number;
  recurringAlarms: boolean;
  adFree: boolean;
  customSounds: boolean;
  chessThemes: string[];
  maxChessDifficulty: number;
  statsTracking: boolean;
  puzzleMode: boolean;
  adjustableSettings: boolean;
}

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  price: {
    monthly: number;
    yearly: number;
  };
  features: SubscriptionFeatures;
  color: string;
}
