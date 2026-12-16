/**
 * Phase 4 - Advanced Features API Routes
 */
import express, { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware';
import {
  analyzeGameWithAI,
  generateTrainingPlan,
  getTacticalAdvice,
} from '../services/ai.service';
import {
  calculateSeasonStats,
  calculateWinProbability,
  getLeaderboard,
} from '../services/stats.service';

const router = Router();

/**
 * AI-Powered Analysis Routes
 */

// POST /api/ai/analyze-game
router.post('/analyze-game', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { matchStats, teamStats, opponentStats } = req.body;
    const analysis = await analyzeGameWithAI(matchStats, teamStats, opponentStats);
    res.json(analysis);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ai/training-plan
router.post('/training-plan', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { strengths, weaknesses, targetSkills, level } = req.body;
    const plan = await generateTrainingPlan(strengths, weaknesses, targetSkills, level);
    res.json(plan);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ai/tactical-advice
router.post('/tactical-advice', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { teamFormation, opponentFormation, recentResults } = req.body;
    const advice = await getTacticalAdvice(teamFormation, opponentFormation, recentResults);
    res.json({ advice });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Advanced Statistics Routes
 */

// GET /api/stats/team/:teamId/season/:season
router.get('/team/:teamId/season/:season', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { teamId, season } = req.params;
    const stats = await calculateSeasonStats(teamId, parseInt(season));
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats/leaderboard/:metric
router.get('/leaderboard/:metric', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { metric } = req.params;
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = await getLeaderboard(metric as any, limit);
    res.json(leaderboard);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats/win-probability/:teamId/:opponentId
router.get(
  '/win-probability/:teamId/:opponentId',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { teamId, opponentId } = req.params;
      const probability = await calculateWinProbability(teamId, opponentId);
      res.json({ teamId, opponentId, winProbability: probability });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
