/**
 * API Integration Tests - Comprehensive test suite for all endpoints
 */

import request from 'supertest';
import express from 'express';
import { Database } from '@benchrs/data/db/database';
import authRoutes from '../routes/auth';
import clubsRoutes from '../routes/clubs';
import teamsRoutes from '../routes/teams';
import eventsRoutes from '../routes/events';

// Setup test app
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/clubs', clubsRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/events', eventsRoutes);

// Test constants
const TEST_USER = {
  email: 'test-integration@benchrs.local',
  password: 'TestPassword123!',
  name: 'Test User',
  accountType: 'club',
};

let authToken: string;
let testClubId: string;
let testTeamId: string;
let testUserId: string;

// ════════════════════════════════════════════════════════════
// AUTHENTICATION TESTS
// ════════════════════════════════════════════════════════════

describe('Authentication Endpoints', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(TEST_USER)
        .expect(201);

      expect(response.body).toHaveProperty('uid');
      expect(response.body).toHaveProperty('token');
      expect(response.body.email).toBe(TEST_USER.email);
      expect(response.body.accountType).toBe(TEST_USER.accountType);

      authToken = response.body.token;
      testUserId = response.body.uid;
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...TEST_USER,
          email: 'invalid-email',
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should validate password length', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...TEST_USER,
          password: 'short',
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password,
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('uid');
      expect(response.body.email).toBe(TEST_USER.email);
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: TEST_USER.email,
          password: 'WrongPassword123!',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject missing credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: TEST_USER.email })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/refresh-token', () => {
    it('should refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh-token')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body.token).not.toBe(authToken);
    });

    it('should reject invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh-token')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });
});

// ════════════════════════════════════════════════════════════
// CLUBS ENDPOINTS TESTS
// ════════════════════════════════════════════════════════════

describe('Clubs Endpoints', () => {
  describe('POST /api/clubs', () => {
    it('should create a club', async () => {
      const response = await request(app)
        .post('/api/clubs')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Club',
          website: 'https://testclub.local',
          email: 'info@testclub.local',
          phone: '+33 1 23 45 67 89',
        })
        .expect(201);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe('Test Club');

      testClubId = response.body.data.id;
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/clubs')
        .send({ name: 'Test Club' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should validate club name', async () => {
      const response = await request(app)
        .post('/api/clubs')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'A' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/clubs', () => {
    it('should list clubs for authenticated user', async () => {
      const response = await request(app)
        .get('/api/clubs')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('count');
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/clubs')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/clubs/:clubId', () => {
    it('should get club details', async () => {
      const response = await request(app)
        .get(`/api/clubs/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.id).toBe(testClubId);
    });

    it('should return 404 for non-existent club', async () => {
      const response = await request(app)
        .get('/api/clubs/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/clubs/:clubId', () => {
    it('should update club information', async () => {
      const response = await request(app)
        .put(`/api/clubs/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Club Name',
          email: 'newemail@testclub.local',
        })
        .expect(200);

      expect(response.body.data.name).toBe('Updated Club Name');
    });

    it('should validate club data', async () => {
      const response = await request(app)
        .put(`/api/clubs/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'A' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/clubs/:clubId', () => {
    it('should delete a club', async () => {
      const response = await request(app)
        .delete(`/api/clubs/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('deleted');
    });
  });
});

// ════════════════════════════════════════════════════════════
// TEAMS ENDPOINTS TESTS
// ════════════════════════════════════════════════════════════

describe('Teams Endpoints', () => {
  let createdClubId: string;

  beforeAll(async () => {
    // Create a club for team tests
    const clubRes = await request(app)
      .post('/api/clubs')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Team Test Club' });

    createdClubId = clubRes.body.data.id;
  });

  describe('POST /api/teams', () => {
    it('should create a team', async () => {
      const response = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clubId: createdClubId,
          name: 'First Team',
          colorPrimary: '#FF0000',
          colorSecondary: '#FFFFFF',
        })
        .expect(201);

      expect(response.body.data.name).toBe('First Team');
      testTeamId = response.body.data.id;
    });

    it('should validate team data', async () => {
      const response = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clubId: createdClubId,
          name: 'T', // Too short
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/teams/:teamId', () => {
    it('should get team details', async () => {
      const response = await request(app)
        .get(`/api/teams/${testTeamId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.id).toBe(testTeamId);
    });
  });
});

// ════════════════════════════════════════════════════════════
// EVENTS ENDPOINTS TESTS
// ════════════════════════════════════════════════════════════

describe('Events Endpoints', () => {
  describe('POST /api/events', () => {
    it('should create an event', async () => {
      const eventDate = new Date();
      eventDate.setDate(eventDate.getDate() + 7);

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          teamId: testTeamId,
          type: 'match',
          title: 'vs FC United',
          eventDate: eventDate.toISOString(),
          location: 'Stadium A',
          opponent: 'FC United',
        })
        .expect(201);

      expect(response.body.data.type).toBe('match');
      expect(response.body.data.title).toBe('vs FC United');
    });

    it('should validate event type', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          teamId: testTeamId,
          type: 'invalid-type',
          title: 'Event',
          eventDate: new Date().toISOString(),
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/events/:teamId', () => {
    it('should list team events', async () => {
      const response = await request(app)
        .get(`/api/events?teamId=${testTeamId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
});

// ════════════════════════════════════════════════════════════
// HEALTH CHECK
// ════════════════════════════════════════════════════════════

describe('Health Check', () => {
  it('should return server status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body).toHaveProperty('status');
  });
});
