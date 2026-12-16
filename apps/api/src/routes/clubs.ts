/**
 * Clubs Routes (Club mode only)
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/clubs/:clubId
router.get('/:clubId', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    // TODO: Query database
    const mockClub = {
      id: clubId,
      name: 'Sample Club',
      website: 'https://example.com',
      email: 'club@example.com',
      createdAt: new Date(),
    };
    res.json(mockClub);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, website, email, phone } = req.body;
    const clubId = uuidv4();

    // TODO: Insert into clubs table
    const newClub = { id: clubId, name, website, email, phone, createdAt: new Date() };
    res.status(201).json(newClub);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/teams
router.get('/:clubId/teams', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    // TODO: Query teams by club_id
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/teams
router.post('/:clubId/teams', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { name, colorPrimary, colorSecondary } = req.body;
    const teamId = uuidv4();

    // TODO: Insert into teams table
    const newTeam = { id: teamId, clubId, name, colorPrimary, colorSecondary, createdAt: new Date() };
    res.status(201).json(newTeam);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/members
router.get('/:clubId/members', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    // TODO: Query club_members
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/members
router.post('/:clubId/members', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { userId, role } = req.body;
    const memberId = uuidv4();

    // TODO: Insert into club_members
    const newMember = { id: memberId, clubId, userId, role, affiliatedAt: new Date() };
    res.status(201).json(newMember);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/licences
router.get('/:clubId/licences', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    // TODO: Query licences
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/licences
router.post('/:clubId/licences', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { playerId, licenceNumber, category, expiresAt } = req.body;
    const licenceId = uuidv4();

    // TODO: Insert into licences
    const newLicence = { id: licenceId, clubId, playerId, licenceNumber, category, expiresAt, status: 'pending', createdAt: new Date() };
    res.status(201).json(newLicence);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/clubs/:clubId/financials
router.get('/:clubId/financials', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    // TODO: Query financial_transactions
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/clubs/:clubId/transactions
router.post('/:clubId/transactions', async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { type, amount, description, dueDate } = req.body;
    const transactionId = uuidv4();

    // TODO: Insert into financial_transactions
    const newTransaction = { id: transactionId, clubId, type, amount, description, dueDate, status: 'pending', createdAt: new Date() };
    res.status(201).json(newTransaction);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
