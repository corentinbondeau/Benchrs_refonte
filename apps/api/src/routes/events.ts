/**
 * Events Routes
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Database } from '@benchrs/data/db/database';

const router = Router();

// GET /api/events/:eventId
router.get('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const result = await Database.getEvent(eventId);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/events/:eventId
router.put('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const result = await Database.updateEvent(eventId, req.body);
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/events/:eventId
router.delete('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    await Database.deleteEvent(eventId);
    res.json({ id: eventId, deleted: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:eventId/stats
router.post('/:eventId/stats', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { playerId, goals, assists, yellowCards, rating } = req.body;
    const result = await Database.recordMatchStats(eventId, playerId, goals, assists, yellowCards, rating);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:eventId/availability
router.post('/:eventId/availability', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { userId, availability, absenceReason } = req.body;
    const result = await Database.setAvailability(eventId, userId, availability, absenceReason);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/:eventId/availability
router.get('/:eventId/availability', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const result = await Database.getEventAvailability(eventId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/:eventId/stats
router.get('/:eventId/stats', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const result = await Database.getEventStats(eventId);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
