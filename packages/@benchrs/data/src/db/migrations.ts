/**
 * Database Migration and Setup Script
 * Creates all tables and seeds initial data
 */

import { Database } from './database';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
};

async function runMigrations() {
  console.log(`${colors.blue}🚀 Starting database migrations...${colors.reset}\n`);

  try {
    // Create extensions
    console.log(`${colors.yellow}📦 Creating extensions...${colors.reset}`);
    await Database.client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    console.log(`${colors.green}✅ Extensions created${colors.reset}\n`);

    // Create users table
    console.log(`${colors.yellow}👤 Creating users table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS users (
        uid VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        account_type VARCHAR(50) CHECK (account_type IN ('club', 'team')),
        role VARCHAR(50) DEFAULT 'player',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`${colors.green}✅ Users table created${colors.reset}\n`);

    // Create clubs table
    console.log(`${colors.yellow}🏛️  Creating clubs table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS clubs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        website VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(20),
        owner_id VARCHAR(255) NOT NULL REFERENCES users(uid),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`${colors.green}✅ Clubs table created${colors.reset}\n`);

    // Create teams table
    console.log(`${colors.yellow}⚽ Creating teams table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS teams (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        color_primary VARCHAR(7),
        color_secondary VARCHAR(7),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`${colors.green}✅ Teams table created${colors.reset}\n`);

    // Create team members table
    console.log(`${colors.yellow}👥 Creating team_members table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS team_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
        user_id VARCHAR(255) NOT NULL REFERENCES users(uid),
        role VARCHAR(50),
        shirt_number INT,
        position VARCHAR(50),
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(team_id, user_id)
      )
    `);
    console.log(`${colors.green}✅ Team members table created${colors.reset}\n`);

    // Create events table
    console.log(`${colors.yellow}📅 Creating events table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        team_id UUID NOT NULL REFERENCES teams(id),
        type VARCHAR(50) CHECK (type IN ('match', 'training')),
        title VARCHAR(255) NOT NULL,
        event_date TIMESTAMP NOT NULL,
        location VARCHAR(255),
        opponent VARCHAR(255),
        status VARCHAR(50) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`${colors.green}✅ Events table created${colors.reset}\n`);

    // Create availability table
    console.log(`${colors.yellow}📋 Creating match_availability table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS match_availability (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_id UUID NOT NULL REFERENCES events(id),
        user_id VARCHAR(255) NOT NULL REFERENCES users(uid),
        availability VARCHAR(50) CHECK (availability IN ('dispo', 'pas_dispo', 'incertain')),
        absence_reason TEXT,
        responded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(event_id, user_id)
      )
    `);
    console.log(`${colors.green}✅ Match availability table created${colors.reset}\n`);

    // Create match stats table
    console.log(`${colors.yellow}📊 Creating match_stats table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS match_stats (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_id UUID NOT NULL REFERENCES events(id),
        player_id VARCHAR(255) NOT NULL REFERENCES users(uid),
        goals INT DEFAULT 0,
        assists INT DEFAULT 0,
        yellow_cards INT DEFAULT 0,
        red_cards INT DEFAULT 0,
        rating DECIMAL(3,1),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`${colors.green}✅ Match stats table created${colors.reset}\n`);

    // Create licenses table
    console.log(`${colors.yellow}📄 Creating licences table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS licences (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id UUID NOT NULL REFERENCES clubs(id),
        player_id VARCHAR(255) NOT NULL REFERENCES users(uid),
        licence_number VARCHAR(255) UNIQUE,
        category VARCHAR(50),
        expires_at DATE,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(club_id, player_id)
      )
    `);
    console.log(`${colors.green}✅ Licenses table created${colors.reset}\n`);

    // Create financials table
    console.log(`${colors.yellow}💰 Creating financial_transactions table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS financial_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id UUID NOT NULL REFERENCES clubs(id),
        type VARCHAR(50) CHECK (type IN ('subscription', 'fee', 'donation', 'revenue')),
        amount DECIMAL(10,2) NOT NULL,
        description TEXT,
        due_date DATE,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`${colors.green}✅ Financial transactions table created${colors.reset}\n`);

    // Create club members table
    console.log(`${colors.yellow}👫 Creating club_members table...${colors.reset}`);
    await Database.client.query(`
      CREATE TABLE IF NOT EXISTS club_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id UUID NOT NULL REFERENCES clubs(id),
        user_id VARCHAR(255) NOT NULL REFERENCES users(uid),
        role VARCHAR(50) DEFAULT 'member',
        affiliated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(club_id, user_id)
      )
    `);
    console.log(`${colors.green}✅ Club members table created${colors.reset}\n`);

    console.log(`${colors.green}✅ All migrations completed successfully!${colors.reset}\n`);
  } catch (error: any) {
    console.error(`${colors.red}❌ Migration error: ${error.message}${colors.reset}\n`);
    throw error;
  }
}

async function seedData() {
  console.log(`${colors.blue}🌱 Starting data seeding...${colors.reset}\n`);

  try {
    // Check if data already exists
    const userCheck = await Database.client.query('SELECT COUNT(*) FROM users');
    if (userCheck.rows[0].count > 0) {
      console.log(`${colors.yellow}⚠️  Database already seeded, skipping...${colors.reset}\n`);
      return;
    }

    // Create test users
    console.log(`${colors.yellow}👤 Creating test users...${colors.reset}`);
    const users = [
      { uid: 'user_001', email: 'owner@benchrs.com', name: 'Club Owner' },
      { uid: 'user_002', email: 'coach@benchrs.com', name: 'Head Coach' },
      { uid: 'user_003', email: 'player1@benchrs.com', name: 'Player One' },
      { uid: 'user_004', email: 'player2@benchrs.com', name: 'Player Two' },
      { uid: 'user_005', email: 'player3@benchrs.com', name: 'Player Three' },
    ];

    for (const user of users) {
      await Database.createUser(user.uid, user.email, user.name, 'club');
    }
    console.log(`${colors.green}✅ Created ${users.length} test users${colors.reset}\n`);

    // Create test club
    console.log(`${colors.yellow}🏛️  Creating test club...${colors.reset}`);
    const clubResult = await Database.createClub(
      'FC Benchrs',
      'user_001',
      'https://fc-benchrs.local',
      'info@benchrs.local',
      '+33 1 23 45 67 89'
    );
    const clubId = clubResult.rows[0].id;
    console.log(`${colors.green}✅ Created club: ${clubId}${colors.reset}\n`);

    // Create test teams
    console.log(`${colors.yellow}⚽ Creating test teams...${colors.reset}`);
    const teamsResult = await Database.client.query(`
      INSERT INTO teams (club_id, name, color_primary, color_secondary)
      VALUES 
        ($1, 'First Team', '#FF0000', '#FFFFFF'),
        ($1, 'Second Team', '#0000FF', '#FFFFFF')
      RETURNING id, name
    `, [clubId]);

    const teamId = teamsResult.rows[0].id;
    console.log(`${colors.green}✅ Created ${teamsResult.rows.length} teams${colors.reset}\n`);

    // Add players to team
    console.log(`${colors.yellow}👥 Adding players to team...${colors.reset}`);
    const positions = ['goalkeeper', 'defender', 'midfielder', 'forward'];
    for (let i = 2; i < 5; i++) {
      await Database.client.query(`
        INSERT INTO team_members (team_id, user_id, role, shirt_number, position)
        VALUES ($1, $2, 'player', $3, $4)
      `, [teamId, `user_00${i}`, i + 10, positions[i % 4]]);
    }
    console.log(`${colors.green}✅ Added players to team${colors.reset}\n`);

    // Create test events
    console.log(`${colors.yellow}📅 Creating test events...${colors.reset}`);
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    await Database.client.query(`
      INSERT INTO events (team_id, type, title, event_date, location, opponent, status)
      VALUES 
        ($1, 'match', 'vs FC United', $2, 'Stadium A', 'FC United', 'upcoming'),
        ($1, 'training', 'Weekly Training', $3, 'Training Ground', NULL, 'upcoming')
    `, [teamId, nextWeek.toISOString(), new Date().toISOString()]);

    console.log(`${colors.green}✅ Created test events${colors.reset}\n`);

    console.log(`${colors.green}✅ All seeding completed successfully!${colors.reset}\n`);
  } catch (error: any) {
    console.error(`${colors.red}❌ Seeding error: ${error.message}${colors.reset}\n`);
    throw error;
  }
}

// Run migrations and seeding
async function main() {
  try {
    await runMigrations();
    await seedData();
    console.log(`${colors.green}🎉 Database setup complete!${colors.reset}`);
    process.exit(0);
  } catch (error) {
    console.error(`${colors.red}Fatal error:${colors.reset}`, error);
    process.exit(1);
  }
}

main();
