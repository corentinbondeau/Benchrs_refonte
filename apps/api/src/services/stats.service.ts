/**
 * Advanced Statistics calculation service
 */
import { Database } from '@benchrs/data/db/database';

export interface PlayerStats {
  playerId: string;
  name: string;
  gamesPlayed: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  averageRating: number;
  position: string;
}

export interface TeamSeasonStats {
  teamId: string;
  season: number;
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  winRate: number;
  goalAverage: number;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  name: string;
  metric: string;
  value: number;
  team: string;
}

/**
 * Calculate team season statistics
 */
export async function calculateSeasonStats(teamId: string, season: number): Promise<TeamSeasonStats> {
  try {
    const result = await Database.getTeamStats(teamId);
    const stats = result.rows[0];

    const gamesPlayed = parseInt(stats.games_played) || 0;
    const wins = parseInt(stats.wins) || 0;
    const draws = parseInt(stats.draws) || 0;
    const losses = parseInt(stats.losses) || 0;
    const goalsFor = parseInt(stats.goals_for) || 0;

    return {
      teamId,
      season,
      gamesPlayed,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst: 0,
      goalDifference: goalsFor,
      points: wins * 3 + draws * 1,
      winRate: gamesPlayed > 0 ? (wins / gamesPlayed).toFixed(2) as any : 0,
      goalAverage: gamesPlayed > 0 ? (goalsFor / gamesPlayed).toFixed(2) as any : 0,
    };
  } catch (error) {
    console.error('Error calculating season stats:', error);
    return {
      teamId,
      season,
      gamesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      winRate: 0,
      goalAverage: 0,
    };
  }
}

/**
 * Get player statistics for a season
 */
export async function getPlayerStats(playerId: string, season: number): Promise<PlayerStats | null> {
  try {
    // This would fetch from database with season filtering
    // For now, returning null as placeholder
    return null;
  } catch (error) {
    console.error('Error getting player stats:', error);
    return null;
  }
}

/**
 * Get league leaderboard for a metric
 */
export async function getLeaderboard(
  metric: 'goals' | 'assists' | 'rating' | 'matches',
  limit: number = 10
): Promise<LeaderboardEntry[]> {
  try {
    // This would query database for top performers
    // Returning empty for now as placeholder
    return [];
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    return [];
  }
}

/**
 * Calculate win probability based on historical data
 */
export async function calculateWinProbability(teamId: string, opponentId: string): Promise<number> {
  try {
    const teamStatsResult = await Database.getTeamStats(teamId);
    const opponentStatsResult = await Database.getTeamStats(opponentId);

    const teamStats = teamStatsResult.rows[0];
    const opponentStats = opponentStatsResult.rows[0];

    const teamWinRate = parseInt(teamStats.wins) / parseInt(teamStats.games_played) || 0.5;
    const opponentWinRate = parseInt(opponentStats.wins) / parseInt(opponentStats.games_played) || 0.5;

    // Simple ELO-like calculation
    const probability = teamWinRate / (teamWinRate + opponentWinRate);
    return Math.round(probability * 100);
  } catch (error) {
    console.error('Error calculating win probability:', error);
    return 50;
  }
}
