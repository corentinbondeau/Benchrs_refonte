# Architecture - Benchrs v2.0

## System Overview

Benchrs v2.0 est une plateforme de gestion sportive construite sur une architecture distribuée moderne :

```
┌─────────────────────────────────────────────────────────┐
│ CLIENT LAYER                                            │
│ ├─ iOS App (React Native + Expo)                        │
│ ├─ Android App (React Native + Expo)                    │
│ └─ Web App (React Native Web)                           │
│                                                         │
│ State: Zustand + React Query                           │
│ Offline DB: Realm (mobile), IndexedDB (web)            │
└──────────────┬──────────────────────────────────────────┘
               │
     ┌─────────▼──────────┐
     │  API Gateway       │
     │  Nginx + SSL       │
     │  Rate Limiting     │
     │  Reverse Proxy     │
     └────────┬───────────┘
              │
┌─────────────▼──────────────────────────────────────────┐
│ APPLICATION LAYER                                       │
│ ├─ Express.js Server (Node.js 18+)                     │
│ ├─ REST API (TypeScript)                               │
│ ├─ Business Logic                                      │
│ ├─ AI Features (Claude/OpenAI)                         │
│ └─ Firebase Auth Verification                          │
└─────────────┬────────────────────────────────────────┘
              │
     ┌────────┴──────────────┐
     │                       │
┌────▼─────────────┐  ┌──────▼─────────┐
│  PostgreSQL      │  │  Firebase      │
│  (Scaleway)      │  │  (Auth + RDB)  │
│  Business Data   │  │  Realtime Sync │
└──────────────────┘  └────────────────┘
```

## Component Organization

### Frontend Layer

#### React Native (Mobile)
- **Platform**: iOS, Android via Expo EAS
- **State**: Zustand (global state) + React Query (server state)
- **Database**: Realm (offline-first)
- **Performance**: Lazy loading, code splitting

#### React Native Web
- **Platform**: Web browsers
- **State**: Zustand + React Query (same as mobile)
- **Database**: IndexedDB (offline support)
- **Performance**: Webpack bundling, CDN distribution

### Backend Layer

#### Express.js API
- **Framework**: Express.js (HTTP REST)
- **Language**: TypeScript
- **Database**: PostgreSQL (Scaleway managed)
- **Authentication**: Firebase Auth JWT verification
- **Caching**: Redis (optional for phase 2+)

#### Database
- **Primary**: PostgreSQL 15+
- **Hosting**: Scaleway VM Docker container
- **Backups**: Daily snapshots
- **Scaling**: Vertical scaling, read replicas (future)

### Integration Points

#### Offline-First Sync
1. **Client Changes** → Realm/IndexedDB (immediate)
2. **Sync Manager** → Batches changes
3. **API** → `/api/sync/changes` endpoint
4. **Server** → Processes & updates PostgreSQL
5. **Response** → Conflict resolution + server changes
6. **Client** → Merges and updates local DB

#### Real-time Features
- **Chat**: WebSocket via Socket.io (phase 2+)
- **Notifications**: Firebase Cloud Messaging
- **Availability Polling**: Webhooks (phase 3+)

#### AI Integration
- **Service**: Claude API (primary) or OpenAI (fallback)
- **Features**: Match analysis, training suggestions
- **Rate Limit**: User-based throttling
- **Caching**: Redis for prompt caching (phase 2+)

## Data Flow

### Create Event (Example)
```
1. User creates event in mobile app
   ↓
2. Zustand store updates locally
   ↓
3. Event saved to Realm (offline)
   ↓
4. Sync Manager batches change
   ↓
5. POST /api/events → Express API
   ↓
6. Firebase Auth verification
   ↓
7. Insert into PostgreSQL
   ↓
8. Response with server ID + timestamp
   ↓
9. Client updates local Realm with server ID
   ↓
10. UI reflects server-confirmed data
```

### Two Modes Architecture

#### Mode CLUB
```
Club
├─ Multiple Teams (1..n)
│  ├─ Events
│  ├─ Members
│  └─ Statistics
├─ Licenses Management
├─ Medical Certificates
├─ Financial Transactions
└─ Admin Dashboard
```

#### Mode ÉQUIPE
```
Team
├─ Single Team
├─ Events (Matches + Training)
├─ Members (Roster)
├─ Statistics
├─ Chat/Communication
└─ Calendar
```

## Code Organization

### Monorepo Structure
```
packages/
  @benchrs/core/        # Business logic, Zustand stores
  @benchrs/data/        # DB adapters, API client, React Query
  @benchrs/ui/          # Design system, shared components
  @benchrs/shared/      # Types, utilities, constants
  @benchrs/ai/          # Claude/OpenAI integration

apps/
  api/                  # Express.js backend
  mobile-rn/            # React Native app
  web-rn/               # React Native Web
```

### Dependency Graph
```
mobile-rn, web-rn
  ↓
  @benchrs/core, @benchrs/data, @benchrs/ui
  ↓
  @benchrs/shared, @benchrs/ai

api/
  ↓
  @benchrs/shared, @benchrs/ai
  ↓
  PostgreSQL, Firebase Admin SDK
```

## Security Architecture

### Authentication
- **Client**: Firebase Auth (email/password, OAuth)
- **Tokens**: JWT ID tokens in Authorization header
- **Verification**: Backend validates JWT signature + expiry

### Authorization
- **Role-Based**: admin, coach, player, parent
- **Data Isolation**: PostgreSQL RLS (Row Level Security)
- **Club/Team**: Automatic scoping by account_type

### Infrastructure
- **API Gateway**: Nginx reverse proxy + rate limiting
- **TLS**: Let's Encrypt SSL certificates
- **Network**: Docker bridge network, no external DB access
- **Secrets**: Environment variables, .env files (not in repo)

## Performance Optimization

### Frontend
- **Code Splitting**: Module-based lazy loading
- **Image Optimization**: WebP with fallbacks
- **State Management**: Zustand (lightweight)
- **Caching**: React Query with stale-while-revalidate

### Backend
- **Connection Pooling**: PostgreSQL max 20 connections
- **Indexing**: Strategic indexes on frequently queried columns
- **Pagination**: Limit 50 items per request by default
- **Compression**: Gzip for all responses

### Database
- **Query Optimization**: Explain plans, batch operations
- **Replication**: Read replicas (phase 2+)
- **Backups**: Daily automated snapshots
- **Monitoring**: Slow query logs, pg_stat_statements

## Deployment Strategy

### Development
- Local: `docker-compose up` (all services)
- CI: GitHub Actions (test + lint on PR)
- Staging: Same Dockerfile, different env vars

### Production
- **Hosting**: Scaleway VM (Ubuntu 22.04)
- **Container**: Docker with docker-compose
- **Reverse Proxy**: Nginx + Let's Encrypt SSL
- **Monitoring**: Sentry (errors) + Uptime Robot (availability)
- **Backups**: Daily PostgreSQL snapshots to B2 storage

---

**Last Updated**: 2024
**Version**: 1.0 Architecture Design
