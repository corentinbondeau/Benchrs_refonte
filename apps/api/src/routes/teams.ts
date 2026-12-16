/**
 * Teams Routes (All modes)
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Database } from '@benchrs/data/db/database';

const router = Router();

// GET /api/teams/:teamId
router.get('/:teamId', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const result = await Database.getTeam(teamId);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found' });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, clubId, colorPrimary, colorSecondary } = req.body;
    const result = await Database.createTeam(name, clubId, colorPrimary, colorSecondary);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teams/:teamId/members
router.get('/:teamId/members', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const result = await Database.getTeamMembers(teamId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams/:teamId/members
router.post('/:teamId/members', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const { userId, role, shirtNumber, position } = req.body;
    const result = await Database.addTeamMember(teamId, userId, role, shirtNumber, position);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teams/:teamId/events
router.get('/:teamId/events', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const result = await Database.getTeamEvents(teamId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams/:teamId/events
router.post('/:teamId/events', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const { type, title, eventDate, location, opponent } = req.body;
    const result = await Database.createEvent(teamId, type, title, new Date(eventDate), location, opponent);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teams/:teamId/stats
router.get('/:teamId/stats', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const result = await Database.getTeamStats(teamId);
    
    const stats = result.rows[0] || {
      games_played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      goals_for: 0,
      cards: 0,
    };

    res.json({
      gamesPlayed: parseInt(stats.games_played) || 0,
      wins: parseInt(stats.wins) || 0,
      losses: parseInt(stats.losses) || 0,
      draws: parseInt(stats.draws) || 0,
      goalsFor: parseInt(stats.goals_for) || 0,
      goalsAgainst: 0,
      winRate: parseInt(stats.games_played) > 0 ? (parseInt(stats.wins) / parseInt(stats.games_played)).toFixed(2) : 0,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
