# Benchrs v2.0 - Project Context

## Project Overview

**Name**: Benchrs v2.0
**Type**: Cross-platform sports management platform
**Mode**: from-scratch (repo initialized empty)
**Status**: Phase 1 - Foundation (Complete)

## Architectural Decisions

### Technology Stack

| Component | Decision | Rationale |
|-----------|----------|-----------|
| **Frontend Mobile** | React Native + Expo | 70% code sharing, managed builds |
| **Frontend Web** | React Native Web | Same codebase compile to web |
| **State Management** | Zustand | Lightweight, TypeScript, flexible |
| **Server State** | React Query | Powerful caching & sync |
| **Local Database** | Realm (mobile), IndexedDB (web) | Offline-first support |
| **Backend Framework** | Express.js | Simple, fast, well-known |
| **Backend Runtime** | Node.js 18+ | Good ecosystem, TypeScript |
| **Backend Database** | PostgreSQL 15+ | Relational, RLS, powerful |
| **Hosting** | Scaleway VM (5€/mth) | Affordable, full control |
| **Authentication** | Firebase Auth | Managed, JWT, OAuth support |
| **AI Features** | Claude API | Match analysis via OpenAI fallback |
| **CDN** | Cloudflare Pages | FREE for static web |
| **Monitoring** | Sentry + Uptime Robot | Error tracking, uptime |

### Two Modes Architecture

1. **Club Mode**: Multi-team management
   - License & certificate tracking
   - Financial management
   - Member administration
   - Admin dashboard

2. **Team Mode**: Single team management
   - Event scheduling (matches + training)
   - Roster management
   - Chat & notifications
   - Statistics & analysis

### Database Architecture

- **Multi-tenant**: club_id & team_id scoping
- **Row Level Security**: PostgreSQL RLS policies
- **Offline-first**: Realm + IndexedDB with sync
- **Indexing**: Strategic for common queries
- **Backups**: Daily snapshots on B2

## Critical Files & Zones

### Hot Zones (Frequently Modified)

```
apps/api/src/server.ts              → Entry point, middleware setup
apps/api/src/routes/                → API endpoint implementations
packages/@benchrs/core/src/store/   → State management (Zustand)
packages/@benchrs/data/src/cache/   → React Query configuration
packages/@benchrs/shared/src/types/ → Domain models & interfaces
supabase/migrations/                → Database schema evolution
```

### Configuration Files

```
docker-compose.yml                  → Local dev environment
docker-compose.prod.yml             → Production deployment
.env.example                         → Environment variables template
turbo.json                          → Monorepo build orchestration
tsconfig.base.json                  → TypeScript configuration
nginx.conf                          → Reverse proxy + SSL config
```

## Development Conventions

### Code Organization
- **Monorepo**: pnpm workspaces
- **Package Structure**: `packages/@benchrs/<domain>/src/`
- **App Structure**: `apps/<platform>/src/`
- **Testing**: Vitest + Jest collocated with source

### TypeScript
- **Strict Mode**: Enabled globally
- **Path Aliases**: Via tsconfig.base.json
- **Generated Types**: From API contracts

### Git Workflow
- **Main Branch**: Production-ready code
- **Develop Branch**: Integration branch
- **Feature Branches**: `feature/<name>` or `fix/<name>`
- **Commit Messages**: Conventional commits (`feat:`, `fix:`, `docs:`, etc.)

## Infrastructure

### Local Development
```bash
docker-compose up -d          # PostgreSQL + Redis
pnpm install                  # Install dependencies
pnpm dev                       # Start all dev servers
```

### Production (Scaleway)
```
VM: Ubuntu 22.04, 2GB RAM, 20GB disk
Services: Docker, docker-compose
Reverse Proxy: Nginx + Let's Encrypt SSL
Database: PostgreSQL container
Backups: Daily snapshots
```

## API Design Principles

- **REST**: Standard HTTP methods + status codes
- **Pagination**: Default 50 items/page
- **Authentication**: Firebase JWT in Authorization header
- **Errors**: Consistent error response format
- **Versioning**: Via URL path (`/api/v1/...`)

## Data Flow Patterns

### Create Event
```
Client (Zustand) → Realm/IndexedDB → API POST → PostgreSQL → Response → Zustand update
```

### Sync Changes
```
Client batches changes → POST /api/sync/changes → Server → Conflict resolution → Response
```

### Real-time Chat
```
Client → WebSocket → Server → Broadcast → All clients (future: Socket.io)
```

## Performance Budgets

- **API Response**: < 500ms (p95)
- **Database Query**: < 100ms (p95)
- **Page Load**: < 2s (web)
- **App Startup**: < 3s (mobile)
- **Memory**: < 100MB (mobile), < 500MB (server)

## Security Considerations

- **Secrets**: Never in repo, via .env
- **API Rate Limiting**: 10 req/s per user
- **SQL Injection**: Parameterized queries
- **CORS**: Whitelist trusted origins
- **TLS**: HTTPS everywhere (Let's Encrypt)
- **RLS**: PostgreSQL row-level security

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] SSL certificate activated
- [ ] Backups scheduled
- [ ] Monitoring alerts configured
- [ ] CI/CD pipelines tested

## Roadmap Phases

1. **Phase 1 - Foundation** (Weeks 1-2): Monorepo, DB, Auth ✅
2. **Phase 2 - Web MVP** (Weeks 3-4): 10 screens, Zustand, deploy
3. **Phase 3 - Mobile** (Weeks 5-8): React Native, Realm, Expo
4. **Phase 4 - Advanced Features** (Weeks 9-14): Stats, AI, admin
5. **Phase 5 - Launch** (Weeks 15-20): App stores, beta testing

## Known Constraints

1. **Scaleway**: No automatic scaling (manual VM upgrade needed)
2. **Email**: SMTP not included (use SendGrid/Postmark)
3. **Image Storage**: Use Cloudflare R2 or B2 (not included)
4. **WebSockets**: Phase 2+ (initially REST only)
5. **Offline Sync**: Phase 2+ (Realm/IndexedDB not syncing yet)

## Success Metrics

- [ ] Monorepo buildable
- [ ] API server running locally
- [ ] Database migrations applied
- [ ] GitHub Actions workflows green
- [ ] Documentation comprehensive
- [ ] 90%+ test coverage target

---

**Last Updated**: 2024-12-16
**Created By**: ADIA Coordinator
**Status**: Phase 1 Complete
