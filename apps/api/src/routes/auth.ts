/**
 * Auth Routes
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@benchrs/data';
import { Database } from '@benchrs/data/db/database';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-prod';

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

    // Create Firebase user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Create user in PostgreSQL
    const result = await Database.createUser(uid, email, name, accountType);
    const user = result.rows[0];

    // Generate JWT token
    const token = jwt.sign({ uid, email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      uid,
      email,
      name,
      accountType,
      role: 'owner',
      token,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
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

    // Authenticate with Firebase
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Get user from PostgreSQL
    const result = await Database.getUserByUid(uid);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    const token = jwt.sign({ uid, email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      uid,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      role: 'player',
      token,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// POST /api/auth/logout
router.post('/logout', async (req: Request, res: Response) => {
  // Client-side sign out in Firebase, server just confirms
  res.json({ status: 'logged out' });
});

// POST /api/auth/refresh-token
router.post('/refresh-token', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Missing authorization header' });
    }

    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);

    const newToken = jwt.sign({ uid: decoded.uid, email: decoded.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token: newToken });
  } catch (error: any) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
