/**
 * Auth Routes
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, accountType, name } = req.body;

    // Validation
    if (!email || !password || !accountType || !name) {
      return res.status(400).json({
        error: 'Missing required fields: email, password, accountType, name',
      });
    }

    // TODO: Create Firebase user & profile in DB
    const mockUser = {
      uid: uuidv4(),
      email,
      name,
      accountType,
      role: 'player',
      createdAt: new Date(),
    };

    res.status(201).json(mockUser);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Missing email or password' });
    }

    // TODO: Verify with Firebase & return user + token
    const mockUser = {
      uid: 'user-' + Date.now(),
      email,
      name: 'Sample User',
      accountType: 'team',
      role: 'player',
    };

    res.json(mockUser);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/logout
router.post('/logout', async (req: Request, res: Response) => {
  res.json({ status: 'logged out' });
});

// POST /api/auth/refresh-token
router.post('/refresh-token', async (req: Request, res: Response) => {
  res.json({ token: 'new-token-' + Date.now() });
});

export default router;
