/**
 * Events Routes
 */
import express, { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/events/:eventId
router.get('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    // TODO: Query database
    const mockEvent = {
      id: eventId,
      type: 'match',
      title: 'Sample Event',
      eventDate: new Date(),
      status: 'upcoming',
      createdAt: new Date(),
    };
    res.json(mockEvent);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/events/:eventId
router.put('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const data = req.body;
    // TODO: Update events table
    res.json({ id: eventId, ...data, updatedAt: new Date() });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/events/:eventId
router.delete('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    // TODO: Delete from events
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
    const statId = uuidv4();

    // TODO: Insert into match_stats
    const newStat = { id: statId, eventId, playerId, goals, assists, yellowCards, rating, createdAt: new Date() };
    res.status(201).json(newStat);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:eventId/availability
router.post('/:eventId/availability', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { userId, availability, absenceReason } = req.body;
    const availId = uuidv4();

    // TODO: Insert into match_availability
    const newAvail = { id: availId, eventId, userId, availability, absenceReason, respondedAt: new Date() };
    res.status(201).json(newAvail);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/:eventId/availability
router.get('/:eventId/availability', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    // TODO: Query match_availability
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:eventId/stats
router.get('/:eventId/stats', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    // TODO: Query match_stats
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
