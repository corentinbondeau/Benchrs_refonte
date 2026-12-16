# Benchrs v2.0 - Cross-Platform Sports Management

Benchrs est une plateforme mobile-first de gestion sportive construite avec React Native + Expo.

## 🎯 Vision

Transformer la gestion d'équipes et de clubs sportifs avec une plateforme moderne, intuitive et entièrement offline-first.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│ CLIENT LAYER (React Native + Web)                       │
├─────────────────────────────────────────────────────────┤
│ • iOS/Android apps (via Expo EAS)                       │
│ • Web app (React Native Web)                            │
│ • Offline-first (Realm + IndexedDB)                     │
│ • Zustand state management                              │
│ • Firebase Auth                                         │
└───────────────┬─────────────────────────────────────────┘
                │
        ┌───────▼──────────┐
        │  API Gateway     │
        │  (Nginx + SSL)   │
        └────────┬─────────┘
                 │
┌────────────────▼─────────────────────────────────────────┐
│ SERVER LAYER (Express.js + Node.js)                      │
├─────────────────────────────────────────────────────────┤
│ • REST API endpoints                                    │
│ • Business logic (Club, Team, Events, Training)        │
│ • AI features (Claude/OpenAI)                          │
│ • WebSocket for real-time (Chat)                       │
│ • Firebase Auth verification                           │
└───────────────┬────────────────────────────────────────┘
                │
      ┌─────────┴──────────────┐
      │                        │
┌─────▼──────────────┐  ┌─────▼─────────┐
│   PostgreSQL       │  │  Firebase     │
│   (Scaleway)       │  │  (Auth + RDB) │
└────────────────────┘  └───────────────┘
```

## 📱 Deux Modes d'Utilisation

### Mode CLUB
- Accès à **plusieurs équipes**
- Gestion des **licences, certificats médicaux**
- Vue financière et administrative
- Gestion des **membres du club**

### Mode ÉQUIPE
- Gestion d'**une seule équipe**
- Préparation de matchs, training, statistiques
- Communication d'équipe (chat, notifications)
- Accès simplifié sans fonctions admin

## 🚀 Stack Technique

| Composant | Technologie | Raison |
|-----------|-------------|--------|
| **Frontend Mobile** | React Native + Expo | Cross-platform, 70% code sharing |
| **Frontend Web** | React Native Web | Same codebase |
| **State Management** | Zustand | Lightweight, TypeScript |
| **Local Database** | Realm (mobile), IndexedDB (web) | Offline-first |
| **Server State** | React Query | Powerful caching |
| **Backend** | Express.js (Node.js 18+) | Simple, well-known |
| **Database** | PostgreSQL | Relational, RLS policies |
| **Hosting** | Scaleway VM (5€/mth) | Affordable, full control |
| **Auth** | Firebase Auth | Managed, JWT tokens |
| **AI** | Claude API | Match analysis & training |
| **CDN** | Cloudflare Pages | FREE for static web |
| **Monitoring** | Sentry + Uptime Robot | Error tracking, uptime |

## 📦 Monorepo Structure

```
benchrs-mono/
├── apps/
│   ├── api/              # Express.js backend
│   ├── mobile-rn/        # React Native (iOS/Android)
│   └── web-rn/           # React Native Web
├── packages/
│   ├── @benchrs/core/    # Zustand stores + services
│   ├── @benchrs/data/    # DB adapters + React Query
│   ├── @benchrs/ui/      # Design system + components
│   ├── @benchrs/shared/  # Types + utilities
│   └── @benchrs/ai/      # Claude/OpenAI integration
├── docs/                 # Documentation
├── supabase/            # DB migrations
└── .github/workflows/   # CI/CD
```

## 🔄 Development Workflow

```bash
# Install dependencies
pnpm install

# Start all dev servers
pnpm dev

# Start specific app
cd apps/api && pnpm dev      # Backend on :3000
cd apps/mobile-rn && pnpm start  # Mobile dev
cd apps/web-rn && pnpm start     # Web dev

# Run tests
pnpm test

# Build for production
pnpm build

# Docker local development
docker-compose up -d
```

## 📋 Project Phases

### Phase 1 : Foundation (Weeks 1-2) ✅
- Monorepo setup
- Database schema
- Authentication
- Docker configuration

### Phase 2 : Web MVP (Weeks 3-4)
- Core 10 screens (web)
- Zustand stores
- API integration
- Cloudflare deployment

### Phase 3 : Mobile (Weeks 5-8)
- React Native screens
- Realm database
- Expo builds
- Push notifications

### Phase 4 : Advanced Features (Weeks 9-14)
- Match statistics
- Training module
- AI features
- Admin panel

### Phase 5 : Launch (Weeks 15-20)
- App Store submission
- Play Store submission
- Launch announcement

## 🔐 Credentials to Configure

```bash
# .env file (see .env.example)
FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=
DATABASE_URL=postgresql://user:pass@localhost:5432/benchrs
CLAUDE_API_KEY=
OPENAI_API_KEY=
```

## 📚 Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Database Schema](./docs/DATABASE.md)
- [API Contracts](./docs/API_CONTRACTS.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 💰 Budget

- Scaleway VM: 5€/month
- Cloudflare: FREE
- Backups: 0-3€/month
- AI services: 0-5€/month (optional)
- **Total: ~20€/month**

## 🔗 Links

- [Figma Design](https://figma.com/...) (to be created)
- [Jira Board](https://jira.yourcompany.com/...) (to be created)
- [Production API](https://api.benchrs.app) (to be deployed)

## 📞 Support

For questions or issues, please open an issue on GitHub.

---

**Last Updated:** 2024
**Status:** 🚀 Ready to Build
