# TODO_benchrs_phase2.md - Web MVP Implementation

## Overview
Phase 2 : Semaines 3-4 - Implémenter le MVP Web avec 10 écrans principaux, Zustand stores, intégration API, et déploiement Cloudflare.

**Start Date**: Week 3
**End Date**: Week 4
**Status**: 🔴 Not Started
**Team**: 2-3 developers + 1 QA

---

## Task Breakdown

### Domain 1: Authentication & onboarding

#### Task 1.1 - Firebase Integration
- [ ] Setup Firebase project (web config)
- [ ] Install Firebase SDK in `apps/web-rn`
- [ ] Implement email/password authentication
- [ ] Add password reset flow
- [ ] Add OAuth (Google, Apple if applicable)
- [ ] Store user profile after signup
- **Files**: `apps/web-rn/src/screens/auth/`
- **Dependencies**: None
- **Estimated**: 2-3 hours

#### Task 1.2 - Login Screen UI
- [ ] Design & implement LoginScreen component
- [ ] Form validation (email, password)
- [ ] Error handling display
- [ ] Loading state management
- [ ] Redirect to dashboard on success
- **Files**: `apps/web-rn/src/screens/auth/LoginScreen.tsx`
- **Dependencies**: Task 1.1 (Firebase)
- **Estimated**: 2 hours

#### Task 1.3 - Register Screen UI
- [ ] Design & implement RegisterScreen component
- [ ] Mode selection (Club vs Team)
- [ ] Form validation
- [ ] Success confirmation
- [ ] Auto-login after registration
- **Files**: `apps/web-rn/src/screens/auth/RegisterScreen.tsx`
- **Dependencies**: Task 1.1 (Firebase)
- **Estimated**: 2 hours

#### Task 1.4 - Mode Selection UI
- [ ] Create ModeSelectionScreen
- [ ] Clear explanation of Club vs Team modes
- [ ] Visual differentiation (icons, descriptions)
- [ ] Store mode choice in Zustand
- **Files**: `apps/web-rn/src/screens/auth/ModeSelectionScreen.tsx`
- **Dependencies**: Task 1.1
- **Estimated**: 1.5 hours

---

### Domain 2: State Management

#### Task 2.1 - Extend Auth Store
- [ ] Add mode tracking
- [ ] Add token refresh logic
- [ ] Add logout & session management
- [ ] Add error handling
- [ ] Add loading states
- **Files**: `packages/@benchrs/core/src/store/auth.store.ts`
- **Dependencies**: None
- **Estimated**: 2 hours

#### Task 2.2 - Create Club Store
- [ ] Design club store interface
- [ ] Add club data fetching
- [ ] Add team management actions
- [ ] Add member management
- [ ] Add error handling
- **Files**: `packages/@benchrs/core/src/store/club.store.ts`
- **Dependencies**: Task 2.1
- **Estimated**: 2.5 hours

#### Task 2.3 - Create Team Store
- [ ] Design team store interface
- [ ] Add team data fetching
- [ ] Add event management
- [ ] Add player roster
- [ ] Add stats loading
- **Files**: `packages/@benchrs/core/src/store/team.store.ts`
- **Dependencies**: Task 2.1
- **Estimated**: 2.5 hours

#### Task 2.4 - Create Event Store
- [ ] Design event store
- [ ] Add event list fetching
- [ ] Add event creation/update
- [ ] Add filtering & sorting
- [ ] Add error handling
- **Files**: `packages/@benchrs/core/src/store/events.store.ts`
- **Dependencies**: Task 2.1, 2.3
- **Estimated**: 2 hours

---

### Domain 3: API Integration

#### Task 3.1 - Setup API Client
- [ ] Configure Axios client
- [ ] Add request/response interceptors
- [ ] Add Firebase token handling
- [ ] Add error handling middleware
- [ ] Add request logging (dev only)
- **Files**: `packages/@benchrs/data/src/api/client.ts`
- **Dependencies**: None
- **Estimated**: 1.5 hours

#### Task 3.2 - Implement Auth Endpoints
- [ ] `POST /api/auth/register`
- [ ] `POST /api/auth/login`
- [ ] `POST /api/auth/logout`
- [ ] `POST /api/auth/refresh-token`
- [ ] Add error handling in API
- **Files**: `apps/api/src/routes/auth.ts`
- **Dependencies**: Task 3.1
- **Estimated**: 2 hours

#### Task 3.3 - Implement Club Endpoints
- [ ] `GET /api/clubs/:clubId`
- [ ] `POST /api/clubs`
- [ ] `GET /api/clubs/:clubId/teams`
- [ ] `GET /api/clubs/:clubId/members`
- [ ] Add authorization checks
- **Files**: `apps/api/src/routes/clubs.ts`
- **Dependencies**: Task 3.1
- **Estimated**: 2.5 hours

#### Task 3.4 - Implement Team Endpoints
- [ ] `GET /api/teams/:teamId`
- [ ] `POST /api/teams`
- [ ] `GET /api/teams/:teamId/members`
- [ ] `GET /api/teams/:teamId/events`
- [ ] Add authorization checks
- **Files**: `apps/api/src/routes/teams.ts`
- **Dependencies**: Task 3.1
- **Estimated**: 2.5 hours

#### Task 3.5 - Implement Event Endpoints
- [ ] `GET /api/events/:eventId`
- [ ] `POST /api/events`
- [ ] `PUT /api/events/:eventId`
- [ ] `GET /api/events/:eventId/stats`
- [ ] Add error handling
- **Files**: `apps/api/src/routes/events.ts`
- **Dependencies**: Task 3.1
- **Estimated**: 2 hours

---

### Domain 4: Web UI Screens

#### Task 4.1 - Club Dashboard Screen (Club mode)
- [ ] Display club info & logo
- [ ] Show team count, player count
- [ ] Display upcoming events (all teams)
- [ ] Show quick stats
- [ ] Add navigation to teams
- **Files**: `apps/web-rn/src/screens/club/ClubDashboardScreen.tsx`
- **Dependencies**: Task 2.2, 3.3
- **Estimated**: 2.5 hours

#### Task 4.2 - Team Dashboard Screen (Team mode)
- [ ] Display team name & colors
- [ ] Show next match details
- [ ] Display player count
- [ ] Show season record
- [ ] Add quick action buttons
- **Files**: `apps/web-rn/src/screens/team/TeamDashboardScreen.tsx`
- **Dependencies**: Task 2.3, 3.4
- **Estimated**: 2.5 hours

#### Task 4.3 - Teams List Screen (Club mode)
- [ ] Display all club teams
- [ ] Show team card with details
- [ ] Add "Create Team" button
- [ ] Edit/delete team options
- [ ] Search & filter
- **Files**: `apps/web-rn/src/screens/club/TeamsListScreen.tsx`
- **Dependencies**: Task 2.2, 3.3
- **Estimated**: 2 hours

#### Task 4.4 - Roster Screen (Team mode)
- [ ] Display team members
- [ ] Show player cards (name, position, shirt #)
- [ ] Add "Invite Player" button
- [ ] Edit player roles
- [ ] Remove members
- **Files**: `apps/web-rn/src/screens/team/RosterScreen.tsx`
- **Dependencies**: Task 2.3, 3.4
- **Estimated**: 2 hours

#### Task 4.5 - Events Calendar (Team mode)
- [ ] Display calendar view
- [ ] Show upcoming & past events
- [ ] Event type indicators (match vs training)
- [ ] Click to view details
- [ ] Add "Create Event" button
- **Files**: `apps/web-rn/src/screens/team/CalendarScreen.tsx`
- **Dependencies**: Task 2.4, 3.5
- **Estimated**: 2.5 hours

#### Task 4.6 - Event Detail Screen (All modes)
- [ ] Display event info (opponent, time, location)
- [ ] Show availability responses
- [ ] Display stats if completed
- [ ] Edit event (if coach)
- [ ] Delete event (if coach)
- **Files**: `apps/web-rn/src/screens/EventDetailScreen.tsx`
- **Dependencies**: Task 2.4, 3.5
- **Estimated**: 2.5 hours

#### Task 4.7 - Create/Edit Event Screen
- [ ] Form for event details
- [ ] Date/time picker
- [ ] Type selection (match vs training)
- [ ] Opponent field
- [ ] Location input
- [ ] Submit & validation
- **Files**: `apps/web-rn/src/screens/CreateEventScreen.tsx`
- **Dependencies**: Task 3.5
- **Estimated**: 2 hours

#### Task 4.8 - Settings & Profile Screen
- [ ] Display user profile info
- [ ] Edit profile picture
- [ ] Change password
- [ ] Notification preferences
- [ ] Logout button
- **Files**: `apps/web-rn/src/screens/SettingsScreen.tsx`
- **Dependencies**: Task 2.1
- **Estimated**: 1.5 hours

#### Task 4.9 - Members Management Screen (Club mode)
- [ ] List all club members
- [ ] Add/remove members
- [ ] Assign roles (coach, player, staff)
- [ ] Search & filter
- [ ] View member details
- **Files**: `apps/web-rn/src/screens/club/MembersScreen.tsx`
- **Dependencies**: Task 2.2, 3.3
- **Estimated**: 2 hours

#### Task 4.10 - Navigation & Layout
- [ ] Implement Tab Navigator (bottom tabs)
- [ ] Stack Navigator for details
- [ ] Route guards (auth required)
- [ ] Mode-based routing (Club vs Team)
- [ ] Breadcrumb navigation
- **Files**: `apps/web-rn/src/navigation/`
- **Dependencies**: All screens
- **Estimated**: 2.5 hours

---

### Domain 5: UI Components & Design System

#### Task 5.1 - Base Components
- [ ] Button component (variants: primary, secondary)
- [ ] Input component (text, password, email)
- [ ] Card component
- [ ] Badge component
- [ ] Modal/Dialog component
- **Files**: `packages/@benchrs/ui/src/components/ui/`
- **Dependencies**: None
- **Estimated**: 2 hours

#### Task 5.2 - Layout Components
- [ ] Header component
- [ ] Footer component
- [ ] Sidebar (responsive)
- [ ] SafeArea wrapper
- [ ] Container component
- **Files**: `packages/@benchrs/ui/src/components/layout/`
- **Dependencies**: Task 5.1
- **Estimated**: 1.5 hours

#### Task 5.3 - Domain Components
- [ ] TeamCard component
- [ ] EventCard component
- [ ] PlayerCard component
- [ ] StatWidget component
- [ ] MemberItem component
- **Files**: `packages/@benchrs/ui/src/components/domain/`
- **Dependencies**: Task 5.1, 5.2
- **Estimated**: 2.5 hours

#### Task 5.4 - Theme Configuration
- [ ] Define color palette
- [ ] Typography (font sizes, weights)
- [ ] Spacing system
- [ ] Dark mode support (future)
- **Files**: `packages/@benchrs/ui/src/theme/`
- **Dependencies**: None
- **Estimated**: 1 hour

---

### Domain 6: Testing & Quality

#### Task 6.1 - Unit Tests
- [ ] Test auth store (login, logout, mode)
- [ ] Test club store (fetch, create team)
- [ ] Test team store (fetch, events)
- [ ] Test API client (interceptors, errors)
- [ ] Target: 80%+ coverage
- **Files**: `**/*.test.ts`
- **Dependencies**: All implementations
- **Estimated**: 4 hours

#### Task 6.2 - Component Tests
- [ ] Test all screens (render, interactions)
- [ ] Test form validation
- [ ] Test error states
- [ ] Test loading states
- [ ] Target: 70%+ coverage
- **Files**: `**/*.test.tsx`
- **Dependencies**: All screens
- **Estimated**: 3 hours

#### Task 6.3 - Integration Tests
- [ ] Test auth flow (register → login → dashboard)
- [ ] Test team creation flow
- [ ] Test event creation flow
- [ ] Test mode switching
- **Files**: `__tests__/integration/`
- **Dependencies**: All implementations
- **Estimated**: 2.5 hours

#### Task 6.4 - E2E Tests (optional for Phase 2)
- [ ] Setup Cypress or Playwright
- [ ] Test critical user paths
- [ ] Test responsive design
- **Files**: `e2e/specs/`
- **Dependencies**: Phase 2 complete
- **Estimated**: 2 hours (optional)

---

### Domain 7: Deployment

#### Task 7.1 - Build Configuration
- [ ] Configure webpack for web-rn
- [ ] Setup build optimization
- [ ] Configure environment variables per stage
- [ ] Add build scripts to package.json
- **Files**: `apps/web-rn/webpack.config.js`
- **Dependencies**: None
- **Estimated**: 1.5 hours

#### Task 7.2 - Cloudflare Pages Setup
- [ ] Connect GitHub repo to Cloudflare
- [ ] Configure build command
- [ ] Configure output directory
- [ ] Setup environment variables
- [ ] Deploy web app
- **Files**: None (Cloudflare dashboard)
- **Dependencies**: Task 7.1
- **Estimated**: 1 hour

#### Task 7.3 - Docker & API Deployment
- [ ] Test Docker build locally
- [ ] Push Docker image to registry
- [ ] Deploy to Scaleway VM (if ready)
- [ ] Verify API endpoints
- [ ] Setup SSL/TLS
- **Files**: `apps/api/Dockerfile`, `docker-compose.prod.yml`
- **Dependencies**: Task 3.1-3.5
- **Estimated**: 2 hours

#### Task 7.4 - CI/CD Pipeline
- [ ] Update GitHub Actions workflows
- [ ] Add web build & deploy
- [ ] Add API build & deploy
- [ ] Add test coverage reporting
- [ ] Add Sentry integration
- **Files**: `.github/workflows/`
- **Dependencies**: All implementations
- **Estimated**: 2 hours

---

### Domain 8: Documentation & Knowledge

#### Task 8.1 - API Documentation
- [ ] Document all endpoints (Swagger/OpenAPI)
- [ ] Add request/response examples
- [ ] Add error codes
- [ ] Add authentication notes
- **Files**: `docs/API_CONTRACTS.md`, `docs/API.openapi.yaml`
- **Dependencies**: Task 3.1-3.5
- **Estimated**: 2 hours

#### Task 8.2 - Setup Guide
- [ ] Update README for Phase 2
- [ ] Add setup instructions (dev, staging, prod)
- [ ] Add troubleshooting guide
- [ ] Add development guidelines
- **Files**: `README.md`, `docs/SETUP.md`
- **Dependencies**: All implementations
- **Estimated**: 1.5 hours

#### Task 8.3 - Developer Guidelines
- [ ] Code style guide
- [ ] Component pattern guidelines
- [ ] Testing guidelines
- [ ] Git workflow documentation
- **Files**: `docs/CONTRIBUTING.md`
- **Dependencies**: None
- **Estimated**: 1 hour

---

## Summary by Priority

### Must Have (Blocking)
- 1.1, 1.2, 1.3 - Authentication
- 2.1, 2.3, 2.4 - Core state management
- 3.1, 3.2, 3.4, 3.5 - API integration
- 4.2, 4.5, 4.6 - Core team screens
- 5.1, 5.3, 5.4 - UI components
- 6.1, 6.2 - Testing

### Should Have (Phase 2 completion)
- 1.4 - Mode selection
- 2.2 - Club store
- 3.3 - Club endpoints
- 4.1, 4.3, 4.9 - Club screens
- 4.4 - Roster
- 7.2 - Cloudflare deploy
- 8.1, 8.2 - Documentation

### Nice to Have (Phase 3+)
- 4.7 - Create event (can use inline form first)
- 6.3, 6.4 - Advanced testing
- 7.3 - Early API deployment
- 8.3 - Developer guidelines

---

## Success Criteria

- ✅ 10 core screens implemented & working
- ✅ Authentication complete (Firebase)
- ✅ Zustand stores with full CRUD
- ✅ API endpoints implemented
- ✅ 80%+ test coverage
- ✅ Web app deployed to Cloudflare
- ✅ All GitHub Actions passing
- ✅ Documentation comprehensive
- ✅ No critical bugs
- ✅ Responsive design (desktop/tablet)

---

## Notes

- Phase 2 can be parallelized: Domains 1-5 can proceed in parallel
- Database migrations from Phase 1 must be applied before API tests
- Firebase project must be created before Task 1.1
- Cloudflare account required for Task 7.2

**Total Estimated Hours**: 65-75 hours
**Team Capacity**: 2-3 devs × 10-15 hours/week = 20-45 hours/week
**Expected Duration**: 2-3 weeks (accounting for review/QA)

---

**Created**: 2024-12-16
**Phase**: 2 - Web MVP
**Status**: 🔴 Ready to Start
