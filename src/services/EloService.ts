import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserStats, GameResult } from '../types';

class EloService {
  private readonly STORAGE_KEY = 'chess_alarm_user_stats';
  private readonly DEFAULT_ELO = 1000;
  private readonly K_FACTOR = 32;

  async getUserStats(): Promise<UserStats> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (data) {
        return JSON.parse(data) as UserStats;
      }

      const defaultStats: UserStats = this.getDefaultStats();
      await this.saveUserStats(defaultStats);
      return defaultStats;
    } catch (error) {
      console.error('Failed to get user stats:', error);
      return this.getDefaultStats();
    }
  }

  async saveUserStats(stats: UserStats): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
      console.error('Failed to save user stats:', error);
    }
  }

  private getDefaultStats(): UserStats {
    return {
      elo: this.DEFAULT_ELO,
      correctMoves: 0,
      incorrectMoves: 0,
      historyElo: [
        {
          date: new Date().toISOString(),
          elo: this.DEFAULT_ELO,
        },
      ],
    };
  }

  private calculateExpectedScore(playerElo: number, opponentElo: number): number {
    return 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  }

  private calculateNewElo(playerElo: number, opponentElo: number, result: number): number {
    const expectedScore = this.calculateExpectedScore(playerElo, opponentElo);
    return Math.round(playerElo + this.K_FACTOR * (result - expectedScore));
  }

  async updateElo(result: GameResult, engineElo: number): Promise<UserStats> {
    const stats = await this.getUserStats();

    let resultValue: number;
    switch (result) {
      case GameResult.CORRECT:
        resultValue = 1;
        stats.correctMoves++;
        break;
      case GameResult.INCORRECT:
        resultValue = 0;
        stats.incorrectMoves++;
        break;
    }

    const newElo = this.calculateNewElo(stats.elo, engineElo, resultValue);
    stats.elo = newElo;
    stats.historyElo.push({
      date: new Date().toISOString(),
      elo: newElo,
    });

    if (stats.historyElo.length > 30) {
      stats.historyElo = stats.historyElo.slice(-30);
    }

    await this.saveUserStats(stats);
    return stats;
  }

  mapEloToEngineLevel(userElo: number): number {
    if (userElo < 800) return 0;
    if (userElo > 2200) return 20;
    return Math.round((userElo - 800) / 70);
  }

  calculateEngineElo(skillLevel: number): number {
    return 800 + skillLevel * 70;
  }
}

export default new EloService();
