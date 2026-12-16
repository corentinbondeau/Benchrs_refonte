# ⚙️ MANUAL SETUP REQUIRED - BENCHRS v2.0

## 🎯 Overview

This document lists EXACTLY what you need to do manually to get Benchrs from code to production. Everything else has been automated.

---

## 📋 PHASE 2 - WEB MVP (60% Complete)

### CRITICAL: Firebase Setup (3-4 hours)

#### Step 1: Create Firebase Project
```
1. Open: https://console.firebase.google.com
2. Click: "+ Add Project"
3. Name: "benchrs-v2"
4. Region: Europe (Frankfurt) or closest to you
5. Click: "Create Project" button
6. Wait: ~2-3 minutes for project creation
```

#### Step 2: Get Firebase Credentials
```
1. Go to: Project Settings (gear icon) → Project Settings
2. Click: "Web" icon to register a web app
3. App nickname: "Benchrs Web"
4. Register app
5. Copy the config object (looks like below)
```
Save this config - you'll need it in Step 4.

#### Step 3: Enable Email/Password Authentication
```
1. Left menu: "Build" → "Authentication"
2. Click: "Get Started"
3. Select: "Email/Password"
4. Toggle: "Enable"
5. Click: "Save"
```

#### Step 4: Create .env File
```bash
# In project root: ../workspace/Benchrs_refonte/.env

# Copy from Firebase config in Step 2:
REACT_APP_FIREBASE_API_KEY=YOUR_API_KEY_HERE
REACT_APP_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
REACT_APP_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
REACT_APP_FIREBASE_MESSAGING_ID=YOUR_MESSAGING_ID
REACT_APP_FIREBASE_APP_ID=YOUR_APP_ID

# Generate new secret:
JWT_SECRET=YOUR_32_CHARACTER_SECRET_HERE

# Database (see PostgreSQL setup below)
DATABASE_URL=postgresql://benchrs_user:dev_password_local@localhost:5432/benchrs
```

#### Step 5: Test Login
```bash
cd ../workspace/Benchrs_refonte
pnpm install
pnpm dev

# Navigate to: http://localhost:5173
# Try registering with:
#   Email: test@example.com
#   Password: TestPassword123!
# Should create user in Firebase
```

**✅ Firebase Setup Complete** - Users can now register and login

---

### CRITICAL: PostgreSQL Database (2-3 hours)

#### Step 1: Install PostgreSQL
```bash
# Option A: Using Docker (RECOMMENDED)
docker run -d \
  --name benchrs_db \
  -e POSTGRES_DB=benchrs \
  -e POSTGRES_USER=benchrs_user \
  -e POSTGRES_PASSWORD=dev_password_local \
  -p 5432:5432 \
  -v benchrs_pgdata:/var/lib/postgresql/data \
  postgres:15

# Option B: Native installation
# macOS: brew install postgresql
# Ubuntu: sudo apt install postgresql-15
# Windows: https://www.postgresql.org/download/windows/
```

#### Step 2: Create Tables
```bash
# If using Docker:
docker exec -it benchrs_db psql -U benchrs_user -d benchrs

# If native:
psql -h localhost -U benchrs_user -d benchrs
```

Then run these SQL commands:
```sql
-- Users table
CREATE TABLE users (
  uid VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  account_type VARCHAR(50), -- 'club' or 'team'
  role VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Clubs table (Club mode only)
CREATE TABLE clubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  website VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  owner_id VARCHAR(255) REFERENCES users(uid),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  color_primary VARCHAR(7),
  color_secondary VARCHAR(7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Team Members
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id VARCHAR(255) NOT NULL REFERENCES users(uid),
  role VARCHAR(50),
  shirt_number INT,
  position VARCHAR(50),
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Club Members
CREATE TABLE club_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  user_id VARCHAR(255) NOT NULL REFERENCES users(uid),
  role VARCHAR(50),
  affiliated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id),
  type VARCHAR(50), -- 'match' or 'training'
  title VARCHAR(255),
  event_date TIMESTAMP,
  location VARCHAR(255),
  opponent VARCHAR(255),
  status VARCHAR(50) DEFAULT 'upcoming', -- 'upcoming', 'completed', 'cancelled'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Match Availability
CREATE TABLE match_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id),
  user_id VARCHAR(255) NOT NULL REFERENCES users(uid),
  availability VARCHAR(50), -- 'dispo', 'pas_dispo', 'incertain'
  absence_reason TEXT,
  responded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(event_id, user_id)
);

-- Match Stats
CREATE TABLE match_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id),
  player_id VARCHAR(255) NOT NULL REFERENCES users(uid),
  goals INT DEFAULT 0,
  assists INT DEFAULT 0,
  yellow_cards INT DEFAULT 0,
  rating DECIMAL(3,1),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Licenses (Club mode)
CREATE TABLE licences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id UUID NOT NULL REFERENCES clubs(id),
  player_id VARCHAR(255) NOT NULL REFERENCES users(uid),
  licence_number VARCHAR(255),
  category VARCHAR(50),
  expires_at DATE,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Financial Transactions (Club mode)
CREATE TABLE financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id UUID NOT NULL REFERENCES clubs(id),
  type VARCHAR(50), -- 'subscription', 'fee', 'donation'
  amount DECIMAL(10,2),
  description TEXT,
  due_date DATE,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Step 3: Verify Connection
```bash
# Test from project:
cd ../workspace/Benchrs_refonte
curl http://localhost:3000/api/status

# Should return:
# {"status":"ok","database":"connected","timestamp":"..."}
```

**✅ Database Setup Complete** - API can now read/write to PostgreSQL

---

### OPTIONAL: Cloudflare Deployment (2-3 hours)

#### Step 1: Create Cloudflare Account
```
1. Go to: https://dash.cloudflare.com/sign-up
2. Enter: Your email
3. Create password
4. Verify email
5. Complete account setup
```

#### Step 2: Add Your Domain
```
1. Dashboard → "Add site"
2. Enter: Your domain (e.g., benchrs.com)
3. Click: "Add site"
4. Choose: "Free" plan
5. Update your domain DNS nameservers to Cloudflare's
```

#### Step 3: Deploy Web App
```bash
# Build web app
cd ../workspace/Benchrs_refonte/apps/web-rn
npm run build

# Deploy to Cloudflare Pages
# Option A: Using Wrangler CLI
npm install -g @cloudflare/wrangler
wrangler pages deploy dist

# Option B: Using GitHub Integration
# 1. Push code to GitHub
# 2. In Cloudflare Pages → Connect to GitHub
# 3. Select repository
# 4. Build command: npm run web:build
# 5. Build output: apps/web-rn/dist
```

#### Step 4: Set Custom Domain
```
1. Cloudflare Dashboard → Pages → Select project
2. Settings → Custom domains
3. Enter: benchrs.com (or your domain)
4. Verify DNS settings
5. Wait for SSL certificate (~1 minute)
```

**✅ Web Deployment Complete** - Accessible at benchrs.com

---

## 📲 PHASE 3 - REACT NATIVE MOBILE (1-2 weeks)

### Setup Expo & EAS

#### Step 1: Create Expo Account
```
1. Go to: https://expo.dev
2. Click: "Sign up"
3. Create account with email
4. Verify email
```

#### Step 2: Setup EAS CLI
```bash
npm install -g eas-cli
cd ../workspace/Benchrs_refonte/apps/mobile
eas login
# Follow prompts to authenticate
```

#### Step 3: Configure EAS Project
```bash
eas build:configure
# Select platform: "iOS and Android"
# Generate new credentials when prompted
```

#### Step 4: Setup Credentials
```bash
# Generate iOS credentials
eas credentials -p ios
# Follow setup wizard, create Apple Developer account if needed

# Generate Android credentials
eas credentials -p android
# Follow setup wizard
```

#### Step 5: Build for Testing
```bash
# Build for iOS (simulator or device)
eas build -p ios --local

# Build for Android (emulator or device)
eas build -p android --local

# Install on device:
# iOS: Use Xcode or TestFlight
# Android: Use Android Studio or adb install
```

---

## 🧠 PHASE 4 - AI FEATURES (3-4 hours)

### Setup Claude AI

#### Step 1: Create Anthropic Account
```
1. Go to: https://console.anthropic.com
2. Sign up with email
3. Create organization
4. Enter payment method
```

#### Step 2: Get API Key
```
1. Settings → API keys
2. Click: "Create new key"
3. Copy key
4. Add to .env:
   ANTHROPIC_API_KEY=your_key_here
```

#### Step 3: Test AI Features
```bash
cd ../workspace/Benchrs_refonte
pnpm dev

# Test endpoint:
curl -X POST http://localhost:3000/api/ai/analyze-game \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matchStats": {...},
    "teamStats": {...},
    "opponentStats": {...}
  }'
```

**✅ AI Features Enabled** - Game analysis available

---

## 🚀 PHASE 5 - LAUNCH (1-2 weeks)

### Deploy API to Scaleway

#### Step 1: Create Scaleway Account
```
1. Go to: https://console.scaleway.com
2. Sign up with email
3. Create organization
4. Add payment method
```

#### Step 2: Create VM
```
1. Products → Compute → Instances
2. Create Instance:
   - Image: Ubuntu 22.04 LTS
   - Type: DEV1-S (5€/month)
   - Region: fr-par (France)
   - Add SSH key (create if needed)
3. Wait for VM to be ready (~2 minutes)
```

#### Step 3: Deploy API
```bash
# SSH into VM
ssh root@YOUR_VM_IP

# Clone repository
git clone https://github.com/corentinbondeau/Benchrs_refonte.git
cd Benchrs_refonte

# Install dependencies
npm install -g pnpm
pnpm install

# Create .env on server with correct DATABASE_URL pointing to external DB
nano .env

# Build & start API
pnpm api:build
npm install -g pm2
pm2 start "pnpm api:dev" --name benchrs-api
pm2 startup
pm2 save
```

#### Step 4: Setup SSL with Let's Encrypt
```bash
# Install Nginx
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx

# Create SSL certificate
sudo certbot certonly --standalone -d api.benchrs.com

# Configure Nginx to proxy to Node.js app
sudo nano /etc/nginx/sites-available/default
```

Add this to nginx config:
```nginx
server {
    listen 443 ssl;
    server_name api.benchrs.com;

    ssl_certificate /etc/letsencrypt/live/api.benchrs.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.benchrs.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name api.benchrs.com;
    return 301 https://$server_name$request_uri;
}
```

Then restart Nginx:
```bash
sudo systemctl restart nginx
```

**✅ API Deployed** - Accessible at https://api.benchrs.com

---

### Submit to iOS App Store (1 week)

#### Step 1: Create Apple Developer Account
```
1. Go to: https://appstoreconnect.apple.com
2. Register as Developer ($99/year)
3. Agree to agreements
4. Create new app:
   - Platform: iOS
   - Name: Benchrs
   - Bundle ID: com.benchrs.app
   - SKU: benchrs-v1
```

#### Step 2: Prepare App Metadata
```
Provide:
- App name: Benchrs
- Subtitle: Cross-platform sports management
- Description: Manage teams, track events, analyze performance
- Keywords: sports, football, soccer, management, teams
- Category: Sports
- Screenshots (at least 2):
  - iPhone 6.7": main dashboard
  - iPad 12.9": full interface
- App icon: 1024x1024 PNG
- Privacy policy URL
```

#### Step 3: Submit Build
```bash
cd apps/mobile
eas build --platform ios
eas submit --platform ios

# Follow prompts:
# 1. Authenticate with Apple ID
# 2. Select build to submit
# 3. Accept agreements
# 4. Submit
```

#### Step 4: Review Process
```
Wait 1-3 business days for Apple review
- Check status in App Store Connect
- Respond to any review rejections
- Resubmit if needed
```

**✅ iOS App Live** - Available on App Store

---

### Submit to Android Google Play (1 week)

#### Step 1: Create Google Play Account
```
1. Go to: https://play.google.com/console
2. Sign up with Google account
3. Register as developer ($25 one-time)
4. Create new app:
   - Name: Benchrs
   - App type: Mobile application
   - Category: Sports
```

#### Step 2: Prepare Assets
```
Provide:
- App icon: 512x512 PNG
- Feature graphic: 1024x500 PNG
- Screenshots (minimum 2): 1080x1920 PNG
- Description: Manage teams, track events, analyze performance
- Short description: Cross-platform sports management
- Privacy policy URL
```

#### Step 3: Submit Build
```bash
cd apps/mobile
eas build --platform android
eas submit --platform android

# Follow prompts
```

#### Step 4: Review Process
```
Wait 2-4 hours for initial review
- May be rejected for policy violations
- Fix issues and resubmit
- Usually approved within 24 hours
```

**✅ Android App Live** - Available on Google Play

---

## 🔍 VERIFICATION CHECKLIST

After completing all manual setup:

### Phase 2 - Web MVP
- [ ] Firebase project created and credentials in .env
- [ ] PostgreSQL running and tables created
- [ ] Can register/login at http://localhost:5173
- [ ] Can create teams and events
- [ ] Web app deployed to Cloudflare (optional)

### Phase 3 - Mobile
- [ ] Expo account created
- [ ] EAS CLI configured
- [ ] Can build iOS locally
- [ ] Can build Android locally
- [ ] Can test on emulator/simulator

### Phase 4 - AI
- [ ] Anthropic API key in .env
- [ ] Can call /api/ai/analyze-game endpoint
- [ ] Receives AI analysis response

### Phase 5 - Launch
- [ ] API deployed to Scaleway VM
- [ ] SSL certificate working (https://api.benchrs.com)
- [ ] Database connected on Scaleway
- [ ] iOS app submitted to App Store
- [ ] Android app submitted to Google Play

---

## 🆘 TROUBLESHOOTING

### Firebase Login Not Working
```
1. Check .env has correct credentials
2. Verify Email/Password enabled in Firebase
3. Check CORS settings
4. Test: console.log in browser dev tools
```

### Database Connection Error
```
1. Verify PostgreSQL running: docker ps
2. Check .env DATABASE_URL correct
3. Test connection: psql postgresql://...
4. Check firewall allows port 5432
```

### API Returns 401 Unauthorized
```
1. Check JWT_SECRET in .env
2. Verify token not expired
3. Test with curl and Bearer token
```

### Cloudflare Domain Not Resolving
```
1. Wait for DNS propagation (up to 48 hours)
2. Check nameservers pointing to Cloudflare
3. Verify SSL certificate generated
```

### EAS Build Fails
```
1. Update Expo CLI: npm install -g eas-cli@latest
2. Reconfigure: eas build:configure
3. Clear cache: eas cache --platform ios remove
```

---

## 📞 Support Contacts

| Component | Support | Docs |
| --- | --- | --- |
| Firebase | support@firebase.google.com | firebase.google.com/docs |
| PostgreSQL | postgresql-general@postgresql.org | postgresql.org/docs |
| Cloudflare | support.cloudflare.com | developers.cloudflare.com |
| Expo | forums.expo.dev | docs.expo.dev |
| Anthropic | support@anthropic.com | console.anthropic.com/docs |
| Scaleway | support@scaleway.com | docs.scaleway.com |

---

## ✅ COMPLETION SUMMARY

Once all manual steps above are complete, you will have:

✅ **Phase 1** - Foundation infrastructure
✅ **Phase 2** - Web MVP with authentication & database
✅ **Phase 3** - Mobile apps (iOS & Android)
✅ **Phase 4** - AI-powered game analysis
✅ **Phase 5** - Live on App Store & Google Play

**Total Setup Time**: ~2-3 weeks (depending on approval times)
**Manual Effort**: ~20-30 hours
**Cost**: ~25-50€/month (Firebase free tier + Scaleway VM)

---

**Everything is now ready for you to execute. Good luck! 🚀**
