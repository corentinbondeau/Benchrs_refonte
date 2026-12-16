/**
 * Database layer - PostgreSQL queries
 * Handles all data persistence for Benchrs
 */
import { Pool, PoolClient } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'benchrs',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export class Database {
  /**
   * AUTH
   */
  static async createUser(uid: string, email: string, name: string, accountType: 'club' | 'team') {
    const query = `
      INSERT INTO users (uid, email, name, account_type, created_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      ON CONFLICT (uid) DO UPDATE SET updated_at = NOW()
      RETURNING *;
    `;
    return pool.query(query, [uid, email, name, accountType]);
  }

  static async getUserByUid(uid: string) {
    const query = 'SELECT * FROM users WHERE uid = $1;';
    return pool.query(query, [uid]);
  }

  static async getUserByEmail(email: string) {
    const query = 'SELECT * FROM users WHERE email = $1;';
    return pool.query(query, [email]);
  }

  /**
   * CLUBS (Club mode only)
   */
  static async createClub(name: string, website?: string, email?: string, phone?: string, ownerId?: string) {
    const query = `
      INSERT INTO clubs (name, website, email, phone, owner_id, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING *;
    `;
    return pool.query(query, [name, website, email, phone, ownerId]);
  }

  static async getClub(clubId: string) {
    const query = 'SELECT * FROM clubs WHERE id = $1;';
    return pool.query(query, [clubId]);
  }

  static async getClubTeams(clubId: string) {
    const query = 'SELECT * FROM teams WHERE club_id = $1 ORDER BY created_at DESC;';
    return pool.query(query, [clubId]);
  }

  static async getClubMembers(clubId: string) {
    const query = `
      SELECT cm.*, u.email, u.name FROM club_members cm
      JOIN users u ON cm.user_id = u.uid
      WHERE cm.club_id = $1 ORDER BY cm.affiliated_at DESC;
    `;
    return pool.query(query, [clubId]);
  }

  static async addClubMember(clubId: string, userId: string, role: string) {
    const query = `
      INSERT INTO club_members (id, club_id, user_id, role, affiliated_at)
      VALUES (gen_random_uuid(), $1, $2, $3, NOW())
      RETURNING *;
    `;
    return pool.query(query, [clubId, userId, role]);
  }

  static async removeClubMember(clubId: string, memberId: string) {
    const query = 'DELETE FROM club_members WHERE id = $1 AND club_id = $2 RETURNING *;';
    return pool.query(query, [memberId, clubId]);
  }

  /**
   * TEAMS
   */
  static async createTeam(name: string, clubId?: string, colorPrimary?: string, colorSecondary?: string) {
    const query = `
      INSERT INTO teams (id, club_id, name, color_primary, color_secondary, created_at, updated_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())
      RETURNING *;
    `;
    return pool.query(query, [clubId, name, colorPrimary, colorSecondary]);
  }

  static async getTeam(teamId: string) {
    const query = 'SELECT * FROM teams WHERE id = $1;';
    return pool.query(query, [teamId]);
  }

  static async updateTeam(teamId: string, data: any) {
    const { name, colorPrimary, colorSecondary } = data;
    const query = `
      UPDATE teams SET name = $1, color_primary = $2, color_secondary = $3, updated_at = NOW()
      WHERE id = $4 RETURNING *;
    `;
    return pool.query(query, [name, colorPrimary, colorSecondary, teamId]);
  }

  static async getTeamMembers(teamId: string) {
    const query = `
      SELECT tm.*, u.email, u.name FROM team_members tm
      JOIN users u ON tm.user_id = u.uid
      WHERE tm.team_id = $1 ORDER BY tm.joined_at DESC;
    `;
    return pool.query(query, [teamId]);
  }

  static async addTeamMember(teamId: string, userId: string, role: string, shirtNumber?: number, position?: string) {
    const query = `
      INSERT INTO team_members (id, team_id, user_id, role, shirt_number, position, joined_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW())
      RETURNING *;
    `;
    return pool.query(query, [teamId, userId, role, shirtNumber, position]);
  }

  static async removeTeamMember(teamId: string, memberId: string) {
    const query = 'DELETE FROM team_members WHERE id = $1 AND team_id = $2 RETURNING *;';
    return pool.query(query, [memberId, teamId]);
  }

  /**
   * EVENTS
   */
  static async createEvent(teamId: string, type: string, title: string, eventDate: Date, location?: string, opponent?: string) {
    const query = `
      INSERT INTO events (id, team_id, type, title, event_date, location, opponent, status, created_at, updated_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, 'upcoming', NOW(), NOW())
      RETURNING *;
    `;
    return pool.query(query, [teamId, type, title, eventDate, location, opponent]);
  }

  static async getEvent(eventId: string) {
    const query = 'SELECT * FROM events WHERE id = $1;';
    return pool.query(query, [eventId]);
  }

  static async getTeamEvents(teamId: string) {
    const query = 'SELECT * FROM events WHERE team_id = $1 ORDER BY event_date DESC;';
    return pool.query(query, [teamId]);
  }

  static async updateEvent(eventId: string, data: any) {
    const { type, title, eventDate, location, opponent, status } = data;
    const query = `
      UPDATE events SET type = $1, title = $2, event_date = $3, location = $4, opponent = $5, status = $6, updated_at = NOW()
      WHERE id = $7 RETURNING *;
    `;
    return pool.query(query, [type, title, eventDate, location, opponent, status, eventId]);
  }

  static async deleteEvent(eventId: string) {
    const query = 'DELETE FROM events WHERE id = $1 RETURNING *;';
    return pool.query(query, [eventId]);
  }

  /**
   * MATCH AVAILABILITY
   */
  static async setAvailability(eventId: string, userId: string, availability: string, absenceReason?: string) {
    const query = `
      INSERT INTO match_availability (id, event_id, user_id, availability, absence_reason, responded_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW())
      ON CONFLICT (event_id, user_id) DO UPDATE SET availability = $3, absence_reason = $4, responded_at = NOW()
      RETURNING *;
    `;
    return pool.query(query, [eventId, userId, availability, absenceReason]);
  }

  static async getEventAvailability(eventId: string) {
    const query = `
      SELECT ma.*, u.name, u.email FROM match_availability ma
      JOIN users u ON ma.user_id = u.uid
      WHERE ma.event_id = $1 ORDER BY ma.responded_at DESC;
    `;
    return pool.query(query, [eventId]);
  }

  /**
   * MATCH STATS
   */
  static async recordMatchStats(eventId: string, playerId: string, goals: number, assists: number, yellowCards: number, rating: number) {
    const query = `
      INSERT INTO match_stats (id, event_id, player_id, goals, assists, yellow_cards, rating, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW())
      RETURNING *;
    `;
    return pool.query(query, [eventId, playerId, goals, assists, yellowCards, rating]);
  }

  static async getEventStats(eventId: string) {
    const query = `
      SELECT ms.*, u.name FROM match_stats ms
      JOIN users u ON ms.player_id = u.uid
      WHERE ms.event_id = $1 ORDER BY ms.rating DESC;
    `;
    return pool.query(query, [eventId]);
  }

  static async getTeamStats(teamId: string) {
    const query = `
      SELECT 
        COUNT(DISTINCT e.id) as games_played,
        SUM(CASE WHEN e.status = 'completed' AND e.result = 'win' THEN 1 ELSE 0 END) as wins,
        SUM(CASE WHEN e.status = 'completed' AND e.result = 'loss' THEN 1 ELSE 0 END) as losses,
        SUM(CASE WHEN e.status = 'completed' AND e.result = 'draw' THEN 1 ELSE 0 END) as draws,
        COALESCE(SUM(ms.goals), 0) as goals_for,
        COALESCE(SUM(ms.yellow_cards), 0) as cards
      FROM events e
      LEFT JOIN match_stats ms ON e.id = ms.event_id
      WHERE e.team_id = $1 AND e.status = 'completed';
    `;
    return pool.query(query, [teamId]);
  }

  /**
   * LICENSES & FINANCIALS (Club mode)
   */
  static async createLicense(clubId: string, playerId: string, licenseNumber: string, category: string, expiresAt: Date) {
    const query = `
      INSERT INTO licences (id, club_id, player_id, licence_number, category, expires_at, status, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, 'active', NOW())
      RETURNING *;
    `;
    return pool.query(query, [clubId, playerId, licenseNumber, category, expiresAt]);
  }

  static async getClubLicenses(clubId: string) {
    const query = `
      SELECT l.*, u.name, u.email FROM licences l
      JOIN users u ON l.player_id = u.uid
      WHERE l.club_id = $1 ORDER BY l.created_at DESC;
    `;
    return pool.query(query, [clubId]);
  }

  static async recordTransaction(clubId: string, type: string, amount: number, description: string, dueDate?: Date) {
    const query = `
      INSERT INTO financial_transactions (id, club_id, type, amount, description, due_date, status, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, 'pending', NOW())
      RETURNING *;
    `;
    return pool.query(query, [clubId, type, amount, description, dueDate]);
  }

  static async getClubFinancials(clubId: string) {
    const query = `
      SELECT * FROM financial_transactions 
      WHERE club_id = $1 ORDER BY created_at DESC;
    `;
    return pool.query(query, [clubId]);
  }

  /**
   * UTILITY
   */
  static async getPool() {
    return pool;
  }

  static async closePool() {
    return pool.end();
  }
}

export default Database;
