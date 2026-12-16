#!/usr/bin/env bash
# Quick Start Guide for Phase 2 Continuation

cat << 'EOF'

╔════════════════════════════════════════════════════════════════════════════╗
║                     BENCHRS PHASE 2 - QUICK START                         ║
╚════════════════════════════════════════════════════════════════════════════╝

## 🚀 GET STARTED

1. Navigate to project:
   cd ../workspace/Benchrs_refonte

2. Install dependencies (first time only):
   pnpm install

3. Start development:
   pnpm dev              # Runs API + Web together

## 🔧 COMMON COMMANDS

### Development
  pnpm web:dev          # Web only (port 5173)
  pnpm api:dev          # API only (port 3000)
  pnpm dev              # Both together

### Testing
  pnpm test             # Run all tests
  pnpm test:watch       # Watch mode
  pnpm test:coverage    # Coverage report

### Building
  pnpm build            # Build all
  pnpm web:build        # Web production build
  pnpm api:build        # API production build

### Database
  pnpm db:migrate       # Run migrations
  pnpm db:seed          # Seed test data

### Cleanup
  pnpm clean            # Remove all node_modules

## 📂 KEY FILES TO EDIT

### For Screens
  apps/web-rn/src/screens/*/

### For State Management
  packages/@benchrs/core/src/store/

### For API Endpoints
  apps/api/src/routes/

### For UI Components
  apps/web-rn/src/components/

### For Testing
  apps/web-rn/src/__tests__/

## 🔌 NEXT PHASE TASKS

### High Priority (Blocking)
  [ ] 1. Set up Firebase authentication
      - Create Firebase project
      - Add config to Auth Store
      - Integrate with LoginScreen

  [ ] 2. Connect to PostgreSQL
      - Implement database layer
      - Replace API TODO comments
      - Add connection pooling

  [ ] 3. Build API middleware
      - Auth guards
      - Error handler
      - Logger

### Medium Priority
  [ ] 4. Input validation library
  [ ] 5. Deploy to Cloudflare Pages
  [ ] 6. Write integration tests

## 📊 CURRENT STATUS

Screens:        11/11 ✅
Stores:         4/4 ✅
API Routes:     20+ endpoints ✅
UI Components:  4/4 ✅
Tests:          Templates ready 🟡
Firebase:       Not yet 🔴
Database:       Not yet 🔴
Deployment:     Not yet 🔴

## 💡 ARCHITECTURE QUICK REFERENCE

Authentication Flow:
  LoginScreen → useAuthStore.login() → apiClient.login() 
  → Express API → Firebase (pending) → Token stored

State Update Flow:
  Component → useStore() → Store action → apiClient.* 
  → Express route → Database (pending)

Navigation Structure:
  Login/Register (Auth Stack)
      ↓
  Club Mode (TabNavigator) OR Team Mode (TabNavigator)
      ↓
  Detail screens in Stack/Modal

## 🎯 PHASE 2 COMPLETION CHECKLIST

Minimum Viable Product (60% complete):
  ✅ 10+ screens implemented
  ✅ Zustand stores with mock data
  ✅ API routes stubbed
  ✅ UI component library
  ⏳ Database integration (3-5 hours)
  ⏳ Firebase auth (3-4 hours)
  ⏳ Cloudflare deployment (2-3 hours)

## 📚 DOCUMENTATION

  docs/PHASE2_PROGRESS.md    - Detailed status
  PHASE2_SUMMARY.md          - Full summary
  docs/ARCHITECTURE.md       - System design
  docs/DATABASE.md           - DB schema

## 🐛 DEBUGGING TIPS

1. Check API connectivity:
   curl http://localhost:3000/api/health

2. View Store state (React DevTools):
   Extension: React Developer Tools

3. Check TypeScript errors:
   pnpm type-check

4. View test coverage:
   pnpm test:coverage --open

## 🔗 USEFUL LINKS

GitHub:         github.com:corentinbondeau/Benchrs_refonte.git
Current Branch: main
Latest Commits: b3ba36b, 5d6b8ff

## ⚠️ IMPORTANT NOTES

- Do NOT modify database schema without migrations
- Do NOT commit .env files (use .env.example)
- Always run tests before pushing
- Keep TypeScript strict mode enabled
- Follow existing code style (Prettier)

═════════════════════════════════════════════════════════════════════════════

Ready to continue? Start with Firebase setup!
Run: pnpm web:dev (after pnpm install)

═════════════════════════════════════════════════════════════════════════════

EOF
