# PHASE 3 - REACT NATIVE MOBILE - IMPLEMENTATION GUIDE

**Status**: 🟡 **READY FOR BUILD** (Ready from code perspective)  
**Technology**: React Native + Expo + Realm + EAS  
**Timeline**: 2 weeks implementation

---

## 🎯 Phase 3 Objectives

Build production-ready iOS & Android apps that:
- ✅ Share 80% code with web app (via Zustand stores)
- ✅ Work offline with Realm local database
- ✅ Sync seamlessly with API
- ✅ Distribute via App Store & Google Play
- ✅ Support both Club and Team modes

---

## 📱 App Architecture

```
┌─────────────────────────────────────┐
│  React Native Screens (11 screens)   │
│  (Reuse logic from web app)         │
└─────────────┬───────────────────────┘
              │
        ┌─────▼─────┐
        │  Zustand  │
        │  Stores   │
        └─────┬─────┘
              │
    ┌─────────┼─────────┐
    │         │         │
 Realm ─── API Client ─ Authentication
 (Offline)  (Sync)     (Firebase)
```

---

## 📂 Project Structure

```
apps/mobile/
├── src/
│   ├── App.full.tsx           # Main app with Realm + Sync
│   ├── screens/               # 11 UI screens
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── CalendarScreen.tsx
│   │   ├── RosterScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   ├── EventDetailScreen.tsx
│   │   ├── CreateEventScreen.tsx
│   │   ├── MembersScreen.tsx
│   │   └── TeamsListScreen.tsx
│   ├── components/            # Reusable components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   └── Badge.tsx
│   ├── db/
│   │   └── realm.ts           # Realm schema
│   ├── hooks/                 # Custom hooks
│   │   ├── useSyncEngine.ts
│   │   ├── useTeams.ts
│   │   └── useEvents.ts
│   └── utils/                 # Helpers
│       ├── dateFormatting.ts
│       └── validators.ts
├── app.json                   # Expo config
├── app.config.js              # EAS config
├── eas.json                   # EAS build config
├── package.json
└── tsconfig.json
```

---

## 🔧 Core Features Implementation

### 1. Offline-First with Realm

**Realm Schema** (Pre-created):
```typescript
// User data
User {
  id: string;
  uid: string;
  email: string;
  name: string;
  token: string;
  accountType: 'club' | 'team';
}

// Teams
Team {
  id: string;
  name: string;
  colorPrimary: string;
  colorSecondary: string;
  isDirty: boolean; // For sync
}

// Events
Event {
  id: string;
  teamId: string;
  type: 'match' | 'training';
  title: string;
  eventDate: Date;
  location: string;
  opponent?: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  isDirty: boolean;
}

// Team Members
TeamMember {
  id: string;
  teamId: string;
  userId: string;
  position: string;
  shirtNumber: number;
}

// Availability
Availability {
  id: string;
  eventId: string;
  userId: string;
  status: 'dispo' | 'pas_dispo' | 'incertain';
}
```

### 2. Sync Engine

The `SyncEngine` class (pre-created) provides:

```typescript
// Automatic sync every 5 minutes
syncEngine.startPeriodicSync(apiClient);

// Force immediate sync
await syncEngine.forceSyncNow(apiClient);

// Bi-directional:
// - Pull from API: Teams, Events, Members
// - Push local changes: New events, Availability updates
```

### 3. Navigation Structure

```
App Root
├── Auth Stack
│   ├── LoginScreen
│   └── RegisterScreen
│
└── App Stack (Tabs)
    ├── Dashboard Tab
    │   ├── DashboardScreen
    │   └── TeamDetailScreen
    │
    ├── Calendar Tab
    │   └── CalendarScreen
    │
    ├── Roster Tab
    │   └── RosterScreen
    │
    ├── Profile Tab
    │   └── ProfileScreen
    │
    └── Settings Tab
        └── SettingsScreen
```

---

## 🚀 Setup & Installation

### Step 1: Install Dependencies

```bash
cd apps/mobile
pnpm install
```

### Step 2: Create Expo Account

```bash
npm install -g eas-cli
eas login
# Follow prompts with Expo credentials
```

### Step 3: Configure EAS

```bash
eas build:configure
# Select platform: iOS and Android
```

### Step 4: Build Locally

```bash
# iOS (simulator)
pnpm ios

# Android (emulator)
pnpm android

# Or production builds with EAS
pnpm mobile:build:ios
pnpm mobile:build:android
```

---

## 📱 Available Commands

```bash
# Development
pnpm dev              # Start Expo dev server
pnpm ios              # iOS simulator
pnpm android          # Android emulator

# Testing
pnpm test             # Run tests

# Building
pnpm mobile:build:ios       # Production iOS
pnpm mobile:build:android   # Production Android

# Submission
pnpm mobile:submit    # Submit to App Store & Play Store
```

---

## 🎨 UI/UX Implementation

### Screens to Implement

#### 1. **LoginScreen**
- Email/password input
- Firebase authentication
- Error display
- "Register" link

#### 2. **RegisterScreen**
- Full name, email, password
- Account type selection (Club/Team)
- Form validation
- Firebase account creation

#### 3. **DashboardScreen**
- Welcome message
- Teams list
- Upcoming events summary
- Quick action buttons
- Pull-to-refresh

#### 4. **CalendarScreen**
- Monthly calendar view
- Event indicators
- Event details on tap
- Filter by team

#### 5. **RosterScreen**
- Team members list
- Shirt numbers
- Positions
- Performance stats

#### 6. **ProfileScreen**
- User information
- Teams list
- Personal stats
- Preferences

#### 7. **SettingsScreen**
- Logout button
- Notifications toggle
- Offline mode info
- App version
- About

#### 8. **EventDetailScreen**
- Event information
- Availability voting
- Attendance list
- Match stats (if completed)
- Edit/delete options

#### 9. **CreateEventScreen**
- Event type (match/training)
- Date/time picker
- Location
- Opponent (for matches)
- Save event

#### 10. **MembersScreen**
- Add members
- Assign roles
- Remove members
- Invite via link

#### 11. **TeamsListScreen**
- Create new team
- Select team to manage
- Delete team
- Team settings

---

## 🔄 Offline Sync Flow

### Download Sync (API → Realm)
```
1. User opens app
2. Check if connected to internet
3. If connected:
   a. Fetch latest teams from API
   b. Fetch latest events from API
   c. Write to Realm database
   d. Update lastSync timestamp
4. If disconnected:
   a. Display "Offline" badge
   b. Work with Realm data
```

### Upload Sync (Realm → API)
```
1. User creates/updates event locally
2. Mark as isDirty = true
3. When connected:
   a. Find all dirty records
   b. POST/PUT to API
   c. Update with server ID
   d. Mark as isDirty = false
4. Conflict resolution: Server wins
```

---

## 🧪 Testing

### Unit Tests
```typescript
// Test sync engine
describe('SyncEngine', () => {
  it('should sync teams from API', async () => { ... });
  it('should sync events from API', async () => { ... });
  it('should handle conflicts', async () => { ... });
});
```

### Integration Tests
```typescript
// Test screens with Realm
describe('DashboardScreen', () => {
  it('should display teams from Realm', async () => { ... });
  it('should refresh on pull-down', async () => { ... });
});
```

### E2E Tests
```typescript
// Full user flow
describe('App Flow', () => {
  it('should complete registration to dashboard', async () => { ... });
  it('should create event and sync to API', async () => { ... });
});
```

---

## 📦 Build & Distribution

### Build Configuration (eas.json)

```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" },
      "ios": { "simulator": true }
    },
    "production": {
      "android": { "buildType": "aab" },
      "ios": { "distribution": "store" }
    }
  },
  "submit": {
    "production": {
      "ios": { "submitProfile": "app-store" },
      "android": { "submitProfile": "play-store" }
    }
  }
}
```

### App Store Submission
```bash
# Build for production
pnpm mobile:build:ios

# Submit to App Store
eas submit --platform ios

# TestFlight
eas submit --platform ios --testflight
```

### Play Store Submission
```bash
# Build for production
pnpm mobile:build:android

# Submit to Play Store
eas submit --platform android
```

---

## 🔐 Security Considerations

- ✅ Firebase authentication tokens stored in Realm
- ✅ Sensitive data encrypted in local storage
- ✅ API calls over HTTPS only
- ✅ No passwords stored locally
- ✅ Automatic logout after 7 days (token expiry)
- ✅ Biometric authentication ready (Phase 4)

---

## 🎯 Performance Optimizations

- ✅ Lazy loading of screens
- ✅ Image caching
- ✅ Realm query optimization
- ✅ Pagination for large lists
- ✅ Debounced sync requests
- ✅ Connection status awareness

---

## 📊 Metrics to Track

```
- Sync duration (target: <2s)
- Offline mode usage (%)
- App crash rate (target: <0.1%)
- Average screen load time (target: <500ms)
- Storage size (target: <50MB)
- Battery usage (target: <1% per hour)
```

---

## 🐛 Troubleshooting

### Realm Connection Issues
```bash
# Clear Realm data
rm ~/Library/Application\ Support/benchrs_mobile/default.realm

# Restart app
pnpm ios
```

### Sync Not Working
```bash
# Check API connectivity
curl https://api.benchrs.com/health

# Check Firebase auth
npm run test -- auth.test.ts

# View sync logs
adb logcat | grep "SyncEngine"
```

### Build Failures
```bash
# Clear EAS cache
eas build:cache --platform ios remove all

# Reconfigure
eas build:configure

# Rebuild
pnpm mobile:build:ios
```

---

## 🚀 Deployment Timeline

| Week | Focus | Deliverables |
| --- | --- | --- |
| **1** | Screens & Navigation | 11 screens + tab nav |
| **2** | Realm & Sync | Offline sync working |
| **3** | Testing & Build | 90%+ test coverage |
| **4** | Submission | App Store + Play Store |

---

## 📞 Resources

- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [Expo Docs](https://docs.expo.dev/)
- [Realm Docs](https://www.mongodb.com/docs/realm/sdk/react-native/)
- [EAS Docs](https://docs.expo.dev/eas/)

---

## ✨ Next: Phase 4 - Advanced Features

After Phase 3 is complete:
- Real-time WebSocket notifications
- File uploads (photos, videos)
- Push notifications
- Advanced AI features
- Analytics dashboard

---

**Last Updated**: December 16, 2024  
**Status**: Ready for implementation  
**Estimated Duration**: 2 weeks  
**Next Phase**: Phase 4 - Advanced Features
