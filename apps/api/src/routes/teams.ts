/**
 * Teams Routes (All modes)
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/teams/:teamId
router.get('/:teamId', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    // TODO: Query database
    const mockTeam = {
      id: teamId,
      name: 'Sample Team',
      accountType: 'team',
      createdAt: new Date(),
    };
    res.json(mockTeam);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, clubId, colorPrimary, colorSecondary } = req.body;
    const teamId = uuidv4();

    // TODO: Insert into teams table
    const newTeam = { id: teamId, clubId, name, colorPrimary, colorSecondary, accountType: 'team', createdAt: new Date() };
    res.status(201).json(newTeam);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teams/:teamId/members
router.get('/:teamId/members', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    // TODO: Query team_members
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams/:teamId/members
router.post('/:teamId/members', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const { userId, role, shirtNumber, position } = req.body;
    const memberId = uuidv4();

    // TODO: Insert into team_members
    const newMember = { id: memberId, teamId, userId, role, shirtNumber, position, joinedAt: new Date() };
    res.status(201).json(newMember);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teams/:teamId/events
router.get('/:teamId/events', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    // TODO: Query events by team_id
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams/:teamId/events
router.post('/:teamId/events', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const { type, title, eventDate, location, opponent } = req.body;
    const eventId = uuidv4();

    // TODO: Insert into events table
    const newEvent = { id: eventId, teamId, type, title, eventDate, location, opponent, status: 'upcoming', createdAt: new Date() };
    res.status(201).json(newEvent);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teams/:teamId/stats
router.get('/:teamId/stats', async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    // TODO: Calculate stats from events & match_stats
    const mockStats = {
      gamesPlayed: 10,
      wins: 7,
      losses: 2,
      draws: 1,
      goalsFor: 25,
      goalsAgainst: 12,
      winRate: 0.7,
    };
    res.json(mockStats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
