/**
 * Clubs Routes (Club mode only)
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Database } from '@benchrs/data/db/database';

const router = Router();

// GET /api/clubs/:clubId
router.get('/:clubId', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const result = await Database.getClub(clubId);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Club not found' });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, website, email, phone, ownerId } = req.body;
    const result = await Database.createClub(name, website, email, phone, ownerId);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/teams
router.get('/:clubId/teams', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const result = await Database.getClubTeams(clubId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/teams
router.post('/:clubId/teams', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { name, colorPrimary, colorSecondary } = req.body;
    const result = await Database.createTeam(name, clubId, colorPrimary, colorSecondary);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/members
router.get('/:clubId/members', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const result = await Database.getClubMembers(clubId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/members
router.post('/:clubId/members', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { userId, role } = req.body;
    const result = await Database.addClubMember(clubId, userId, role);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/licences
router.get('/:clubId/licences', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const result = await Database.getClubLicenses(clubId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/licences
router.post('/:clubId/licences', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { playerId, licenceNumber, category, expiresAt } = req.body;
    const result = await Database.createLicense(clubId, playerId, licenceNumber, category, new Date(expiresAt));
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/financials
router.get('/:clubId/financials', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const result = await Database.getClubFinancials(clubId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/transactions
router.post('/:clubId/transactions', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { type, amount, description, dueDate } = req.body;
    const result = await Database.recordTransaction(clubId, type, amount, description, dueDate ? new Date(dueDate) : undefined);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
