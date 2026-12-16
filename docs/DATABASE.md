# Database Schema - Benchrs v2.0

## Overview

PostgreSQL 15+ database with Row Level Security (RLS) for multi-tenant isolation.

## Entity-Relationship Diagram

```
┌─────────────┐
│  profiles   │◄─────────────────┐
└─────────────┘                  │
     ▲                            │
     │                            │
     ├──────────────────────┐     │
     │                      │     │
┌────┴────────┐  ┌────────┴───┐  │
│   clubs      │  │   teams    │◄─┘
└─────────────┘  └─────────────┘
     │                │
     │                │
     ├─── club_members
     ├─── club_accounts
     ├─── licences
     ├─── medical_certificates
     ├─── financial_transactions
     │
     └────► events ◄─── team_members
                │
                ├─── match_availability
                ├─── match_stats
                ├─── match_prep
                │    └─── set_pieces
                │    └─── formations
                ├─── match_analysis
                └─── training_sessions

chat_messages ──► teams
             └──► clubs

sync_metadata ──► profiles
              └──► teams
              └──► clubs
```

## Table Definitions

### Core Tables

#### profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  account_type VARCHAR (club|team),
  role VARCHAR (admin|coach|player|parent),
  avatar_url VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - email (UNIQUE)
  - account_type
  - created_at DESC
```

#### clubs
```sql
CREATE TABLE clubs (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  comite_user_id UUID FK→profiles,
  website VARCHAR,
  email VARCHAR,
  phone VARCHAR,
  logo_url VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - comite_user_id
  - created_at DESC
```

#### teams
```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY,
  club_id UUID FK→clubs (nullable for independent teams),
  name VARCHAR NOT NULL,
  coach_user_id UUID FK→profiles,
  color_primary VARCHAR,
  color_secondary VARCHAR,
  logo_url VARCHAR,
  account_type VARCHAR (club|team),
  settings JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - (club_id, created_at DESC)
  - account_type
  - coach_user_id
```

### Club Management (Mode CLUB only)

#### club_accounts
```sql
CREATE TABLE club_accounts (
  id UUID PRIMARY KEY,
  user_id UUID FK→profiles NOT NULL,
  club_id UUID FK→clubs NOT NULL,
  role VARCHAR (comite|manager),
  can_manage_teams BOOLEAN,
  can_view_all_stats BOOLEAN,
  can_manage_licences BOOLEAN,
  can_manage_members BOOLEAN,
  can_view_financials BOOLEAN,
  can_send_notifications BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, club_id)
);

INDEXES:
  - (club_id, role)
  - user_id
```

#### club_members
```sql
CREATE TABLE club_members (
  id UUID PRIMARY KEY,
  club_id UUID FK→clubs NOT NULL,
  user_id UUID FK→profiles NOT NULL,
  role VARCHAR (coach|player|parent|staff),
  affiliation_number VARCHAR,
  affiliated_at TIMESTAMP,
  UNIQUE(club_id, user_id)
);

INDEXES:
  - club_id
  - role
```

#### licences
```sql
CREATE TABLE licences (
  id UUID PRIMARY KEY,
  player_id UUID FK→profiles,
  club_id UUID FK→clubs NOT NULL,
  licence_number VARCHAR,
  category VARCHAR,
  valid_from TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  status VARCHAR (valid|expired|pending),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - (club_id, expires_at DESC)
  - (player_id, status)
```

#### medical_certificates
```sql
CREATE TABLE medical_certificates (
  id UUID PRIMARY KEY,
  player_id UUID FK→profiles,
  club_id UUID FK→clubs NOT NULL,
  valid_from TIMESTAMP,
  valid_until TIMESTAMP NOT NULL,
  notes TEXT,
  status VARCHAR (valid|expired|pending),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - (club_id, valid_until DESC)
  - (player_id, status)
```

#### financial_transactions
```sql
CREATE TABLE financial_transactions (
  id UUID PRIMARY KEY,
  club_id UUID FK→clubs NOT NULL,
  type VARCHAR (license_fee|training|match|other),
  amount DECIMAL(10, 2),
  currency VARCHAR (default: EUR),
  description TEXT,
  related_player_id UUID FK→profiles,
  related_team_id UUID FK→teams,
  status VARCHAR (pending|paid|cancelled),
  due_date TIMESTAMP,
  paid_date TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - (club_id, status)
  - (club_id, created_at DESC)
  - (status, due_date)
```

### Team & Events (All Modes)

#### team_members
```sql
CREATE TABLE team_members (
  id UUID PRIMARY KEY,
  team_id UUID FK→teams NOT NULL,
  user_id UUID FK→profiles NOT NULL,
  role VARCHAR (player|parent|coach|assistant_coach),
  shirt_number INT,
  position VARCHAR,
  joined_at TIMESTAMP,
  UNIQUE(team_id, user_id)
);

INDEXES:
  - (team_id, role)
  - (team_id, shirt_number)
```

#### events
```sql
CREATE TABLE events (
  id UUID PRIMARY KEY,
  team_id UUID FK→teams NOT NULL,
  club_id UUID FK→clubs,
  type VARCHAR (match|training),
  title VARCHAR NOT NULL,
  description TEXT,
  event_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP,
  location VARCHAR,
  opponent VARCHAR,
  status VARCHAR (upcoming|ongoing|completed|cancelled),
  score_us INT,
  score_them INT,
  created_by UUID FK→profiles,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

INDEXES:
  - (team_id, event_date DESC)
  - (team_id, status)
  - event_date
  - (club_id, event_date DESC)
```

#### match_availability
```sql
CREATE TABLE match_availability (
  id UUID PRIMARY KEY,
  event_id UUID FK→events NOT NULL,
  user_id UUID FK→profiles NOT NULL,
  team_id UUID FK→teams NOT NULL,
  availability VARCHAR (dispo|pas_dispo|incertain),
  responded_at TIMESTAMP,
  absence_reason VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(event_id, user_id)
);

INDEXES:
  - (event_id, availability)
  - (team_id, event_id)
```

#### match_stats
```sql
CREATE TABLE match_stats (
  id UUID PRIMARY KEY,
  event_id UUID FK→events NOT NULL,
  player_id UUID FK→profiles,
  team_id UUID FK→teams NOT NULL,
  goals INT DEFAULT 0,
  assists INT DEFAULT 0,
  yellow_cards INT DEFAULT 0,
  red_cards INT DEFAULT 0,
  minutes_played INT,
  rating FLOAT,
  notes TEXT,
  created_at TIMESTAMP,
  UNIQUE(event_id, player_id)
);

INDEXES:
  - (event_id, player_id)
  - (team_id, event_date DESC) [join with events]
```

#### match_prep
```sql
CREATE TABLE match_prep (
  id UUID PRIMARY KEY,
  event_id UUID FK→events NOT NULL,
  team_id UUID FK→teams NOT NULL,
  coach_id UUID FK→profiles,
  objectives TEXT[],
  instructions TEXT,
  instructions_schema JSONB,
  opponent_strengths TEXT,
  opponent_weaknesses TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(event_id)
);

INDEXES:
  - event_id
  - team_id
```

#### match_analysis
```sql
CREATE TABLE match_analysis (
  id UUID PRIMARY KEY,
  event_id UUID FK→events,
  analysis_data JSONB NOT NULL,
  created_by UUID FK→profiles,
  created_at TIMESTAMP
);

INDEXES:
  - event_id
  - (created_at DESC) for recent analyses
```

### Communication

#### chat_messages
```sql
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY,
  team_id UUID FK→teams NOT NULL,
  club_id UUID FK→clubs,
  channel_id VARCHAR NOT NULL,
  sender_id UUID FK→profiles,
  content TEXT NOT NULL,
  attachments JSONB,
  created_at TIMESTAMP,
  deleted_at TIMESTAMP (soft delete)
);

INDEXES:
  - (team_id, channel_id, created_at DESC)
  - (club_id, channel_id, created_at DESC)
```

### Offline Sync

#### sync_metadata
```sql
CREATE TABLE sync_metadata (
  id UUID PRIMARY KEY,
  user_id UUID FK→profiles NOT NULL,
  team_id UUID FK→teams,
  club_id UUID FK→clubs,
  last_sync TIMESTAMP,
  device_id VARCHAR,
  app_version VARCHAR,
  account_type VARCHAR (club|team),
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, device_id)
);

INDEXES:
  - (user_id, last_sync DESC)
  - device_id
```

## Row Level Security (RLS) Policies

### Authentication-based Isolation

```sql
-- Club users can only see their club's data
ALTER TABLE clubs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "club_isolation" ON clubs
  FOR SELECT USING (
    comite_user_id = auth.uid() OR
    id IN (SELECT club_id FROM club_accounts WHERE user_id = auth.uid())
  );

-- Team users can only see teams they're part of
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "team_isolation" ON teams
  FOR SELECT USING (
    id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );
```

## Performance Considerations

### Indexing Strategy
- **Primary Keys**: UUID (better distribution than sequential)
- **Foreign Keys**: Indexed for JOIN performance
- **Created_at DESC**: For timeline queries
- **Composite Indexes**: (entity_id, date DESC) for common patterns

### Query Optimization
- Pagination: Limit 50 by default
- Lazy Loading: Don't fetch all relations
- Batch Operations: Use COPY for bulk inserts
- Prepared Statements: Always use parameterized queries

### Scaling Path
1. **Phase 1**: Single DB instance (Scaleway VM)
2. **Phase 2**: Read replicas for analytics
3. **Phase 3**: Sharding by club_id or team_id
4. **Phase 4**: Data warehouse (BigQuery/Redshift)

---

**Last Updated**: 2024
**Version**: 1.0 Schema Design
