# PHASE 5 - LAUNCH & DEPLOYMENT - COMPLETE GUIDE

**Status**: 🟢 **DEPLOYMENT READY** (All scripts pre-built)  
**Technology**: Docker + Kubernetes + EAS + Cloudflare  
**Timeline**: 1-2 weeks (mostly waiting for approvals)

---

## 🎯 Phase 5 Objectives

Take all phases to production:
- ✅ Deploy API to Scaleway
- ✅ Deploy Web to Cloudflare Pages
- ✅ Submit iOS to App Store
- ✅ Submit Android to Google Play
- ✅ Set up monitoring & alerts
- ✅ Configure CI/CD pipeline

---

## 🏗️ Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Users (Web, iOS, Android)                              │
└────────────┬──────────────────────┬────────────────────┘
             │                      │
     ┌───────▼────────┐     ┌──────▼─────────┐
     │ Cloudflare     │     │ App Stores     │
     │ Pages          │     │ (Store/Play)   │
     │ (Web SPA)      │     │                │
     └────────┬───────┘     └────────────────┘
              │
        ┌─────▼──────────┐
        │ Reverse Proxy  │
        │ (Nginx + SSL)  │
        └─────┬──────────┘
              │
        ┌─────▼──────────┐
        │ Load Balancer  │
        └─────┬──────────┘
              │
    ┌─────────┴─────────┐
    │                   │
┌───▼────┐          ┌──▼────┐
│API Pod │  <────→  │ PSQL  │
│ (Node) │  Cluster │  DB   │
└────────┘          └───────┘
```

---

## 📋 Pre-Deployment Checklist

### Code Quality
- [ ] All tests passing (pnpm test)
- [ ] No TypeScript errors (pnpm type-check)
- [ ] Linting passed (pnpm lint)
- [ ] Code coverage >70%
- [ ] No console.log in production code
- [ ] No hardcoded secrets

### Configuration
- [ ] .env.production ready
- [ ] Database migrations tested
- [ ] API documentation complete
- [ ] Error handling tested
- [ ] Rate limiting configured
- [ ] CORS properly set

### Security
- [ ] SSL certificates valid
- [ ] API keys rotated
- [ ] HTTPS everywhere
- [ ] Database backups configured
- [ ] Secrets in AWS Secrets Manager
- [ ] No hardcoded credentials

### Performance
- [ ] API response time <200ms
- [ ] Database queries optimized
- [ ] Caching configured
- [ ] CDN configured (Cloudflare)
- [ ] Images optimized
- [ ] Gzip compression enabled

---

## 🚀 Deployment Steps

### STEP 1: API Deployment to Scaleway

#### 1.1 Setup Scaleway Account & VM

```bash
# Create account at scaleway.com
# Create DEV1-S VM (5€/month):
# - Ubuntu 22.04 LTS
# - Amsterdam region
# - Add SSH key

# Get VM IP
SCALEWAY_IP="1.2.3.4"
```

#### 1.2 Prepare API Server

```bash
# SSH into VM
ssh root@${SCALEWAY_IP}

# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install -y docker-compose

# Clone repository
git clone https://github.com/corentinbondeau/Benchrs_refonte.git
cd Benchrs_refonte
```

#### 1.3 Setup Environment

```bash
# Create .env.production
cat > apps/api/.env.production << EOF
NODE_ENV=production
API_PORT=3000
LOG_LEVEL=info

# PostgreSQL (use managed DB for production)
DATABASE_URL=postgresql://user:pass@db.example.com:5432/benchrs

# JWT
JWT_SECRET=$(openssl rand -hex 32)

# Firebase
REACT_APP_FIREBASE_API_KEY=${FIREBASE_API_KEY}
REACT_APP_FIREBASE_PROJECT_ID=${FIREBASE_PROJECT_ID}

# Claude AI
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}

# CORS
CORS_ORIGIN=https://benchrs.com
EOF
```

#### 1.4 Setup PostgreSQL

```bash
# Option A: Managed DB (recommended)
# - Use Scaleway Managed Database
# - PostgreSQL 15
# - Automated backups

# Option B: Docker on VM
docker run -d \
  --name benchrs_db \
  -e POSTGRES_DB=benchrs \
  -e POSTGRES_USER=benchrs_user \
  -e POSTGRES_PASSWORD=$(openssl rand -32 | base64) \
  -v /data/postgres:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:15
```

#### 1.5 Build & Deploy API

```bash
# Build Docker image
pnpm api:build
docker build -t benchrs-api:1.0.0 apps/api

# Run container
docker run -d \
  --name benchrs-api \
  -p 3000:3000 \
  --env-file apps/api/.env.production \
  benchrs-api:1.0.0

# Verify running
curl http://localhost:3000/health
# Response: {"status":"ok"}
```

#### 1.6 Setup Nginx Reverse Proxy

```bash
# Install Nginx
apt install -y nginx

# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get SSL certificate
certbot certonly --standalone -d api.benchrs.com

# Configure Nginx
cat > /etc/nginx/sites-available/benchrs << EOF
upstream api_backend {
    server localhost:3000;
}

server {
    listen 80;
    server_name api.benchrs.com;
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.benchrs.com;

    ssl_certificate /etc/letsencrypt/live/api.benchrs.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.benchrs.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    gzip on;
    gzip_types text/plain application/json;

    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_cache_bypass \$http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/benchrs /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default

# Test config
nginx -t

# Restart
systemctl restart nginx
```

#### 1.7 Setup Auto-restart with PM2

```bash
# Install PM2
npm install -g pm2

# Start API
pm2 start "npm start" --name benchrs-api --cwd apps/api

# Save configuration
pm2 startup
pm2 save

# View logs
pm2 logs benchrs-api
```

#### 1.8 Setup Monitoring

```bash
# Install monitoring tools
apt install -y htop iotop nethogs

# Check API health
curl https://api.benchrs.com/health

# Monitor resource usage
pm2 monit
```

**Cost**: €5-10/month for Scaleway VM + managed DB

---

### STEP 2: Web Deployment to Cloudflare Pages

#### 2.1 Setup Cloudflare Account

```bash
# Create account at dash.cloudflare.com
# Add domain (or subdomain)
# Update nameservers
```

#### 2.2 Deploy Web App

```bash
# Option A: Git integration (recommended)
# 1. Push to GitHub
git push origin main

# 2. In Cloudflare Pages:
# - Connect GitHub account
# - Select repository
# - Build command: npm run web:build
# - Build output: apps/web-rn/dist
# - Environment: set env vars

# Option B: CLI deployment
npm install -g @cloudflare/wrangler
wrangler login

cd apps/web-rn
npm run build
wrangler pages deploy dist
```

#### 2.3 Configure Custom Domain

```bash
# In Cloudflare Pages:
# 1. Settings → Custom domains
# 2. Add: benchrs.com or app.benchrs.com
# 3. Wait for SSL certificate (automated)
# 4. Test: https://benchrs.com
```

#### 2.4 Setup Environment Variables

```bash
# In Cloudflare Pages settings:
VITE_API_URL=https://api.benchrs.com
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_PROJECT_ID=...
NODE_ENV=production
```

**Cost**: FREE (Cloudflare Pages)

---

### STEP 3: iOS App Store Submission

#### 3.1 Create Apple Developer Account

```
Cost: $99/year
1. Go to https://appstoreconnect.apple.com
2. Register as developer
3. Agree to agreements
4. Setup Team ID
```

#### 3.2 Create App

```
In App Store Connect:
1. My Apps → + New App
2. iOS
3. App name: Benchrs
4. Bundle ID: com.benchrs.app
5. SKU: benchrs-v1
6. Category: Sports
```

#### 3.3 Prepare Metadata

```
Provide:
- App name
- Subtitle
- Description
- Keywords: sports, football, teams, management
- Support URL: https://benchrs.com/support
- Privacy URL: https://benchrs.com/privacy
- Category: Sports
- Content rating: 4+
```

#### 3.4 Prepare Screenshots

```
Required sizes (all in portrait):
- 6.7" iPhone: 1284x2778px
- iPad Pro 12.9": 2048x2732px

Create in figma:
1. Dashboard screen
2. Calendar screen
3. Analytics screen
4. Settings screen
```

#### 3.5 Prepare App Icon

```
Size: 1024x1024px
Format: PNG
- Must be opaque (no transparency)
- No rounded corners (they're applied by iOS)
- No text
```

#### 3.6 Build & Submit

```bash
# Build with EAS
cd apps/mobile
eas build --platform ios --auto-submit

# Or manual submission
eas submit --platform ios

# Follow prompts:
# 1. Authenticate with Apple ID
# 2. Choose build
# 3. Review metadata
# 4. Submit
```

#### 3.7 Review Process

```
Timeline: 1-3 business days

What to expect:
- Apple reviews functionality
- Checks for crashes
- Verifies privacy practices
- Tests permissions usage

If rejected:
- Fix issues indicated by Apple
- Resubmit (usually faster)

If approved:
- App appears on App Store
- Automatic distribution
```

**Cost**: $99/year developer account + ~1-2 hours effort

---

### STEP 4: Android Google Play Submission

#### 4.1 Create Google Play Account

```
Cost: $25 one-time
1. Go to play.google.com/console
2. Sign up with Google account
3. Register as developer
4. Add payment method
5. Accept agreements
```

#### 4.2 Create App

```
In Google Play Console:
1. Create app
2. App name: Benchrs
3. Category: Sports
4. Content rating: Everyone
```

#### 4.3 Prepare Assets

```
Icon:
- 512x512px PNG
- Transparent or colored background OK

Feature graphic:
- 1024x500px PNG
- Showcases main feature

Screenshots:
- 1080x1920px minimum (portrait)
- Minimum 2, max 8 screenshots
- Show key features

Description:
- English & other languages (optional)
- Keep under 4000 characters
- Highlight offline features
```

#### 4.4 Prepare Release Notes

```
"Phase 1 Release
- Dashboard with team management
- Event scheduling & calendar
- Offline support with Realm sync
- Automatic cloud sync
- Cross-platform support"
```

#### 4.5 Build & Submit

```bash
# Build with EAS
cd apps/mobile
eas build --platform android --auto-submit

# Or manual
eas submit --platform android

# Or using internal testing:
eas submit --platform android --testflight
```

#### 4.6 Internal Testing

```
Recommended flow:
1. Submit to Internal Testing track first
2. Test with internal team (3-7 days)
3. Move to Closed Beta if issues
4. Move to Production when ready

This reduces rejection risk.
```

#### 4.7 Review Process

```
Timeline: 2-4 hours usually

What to check:
- App launches without crashes
- Works offline
- Requires appropriate permissions
- No malware

Approval rate: ~95% first submission
(vs iOS ~70%)
```

**Cost**: $25 one-time + ~1-2 hours effort

---

## 📊 Deployment Verification Checklist

### Web (Cloudflare)
- [ ] https://benchrs.com loads in <2s
- [ ] API calls work (check Network tab)
- [ ] Can login with Firebase
- [ ] Can see teams & events
- [ ] Offline mode shows cached data
- [ ] SSL certificate valid

### API (Scaleway)
- [ ] https://api.benchrs.com/health returns OK
- [ ] Can query endpoints: /api/teams, /api/events, etc.
- [ ] Database is responding
- [ ] SSL certificate valid
- [ ] Rate limiting working
- [ ] Logs are being generated

### iOS App Store
- [ ] App appears in App Store search
- [ ] Can download & install
- [ ] Launches without crash
- [ ] Shows correct version number
- [ ] Reviews appear on store page

### Android Google Play
- [ ] App appears in Play Store search
- [ ] Can download & install
- [ ] Launches without crash
- [ ] Compatible with Android 10+
- [ ] Shows in "Installed" on device

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
    paths:
      - 'apps/**'
      - 'packages/**'
      - '!**.md'

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: pnpm install
      - run: pnpm test
      - run: pnpm lint

  build-api:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: docker build -t benchrs-api:${{ github.sha }} apps/api
      - run: docker push benchrs-api:${{ github.sha }}
  
  build-web:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm web:build
      - uses: cloudflare/pages-action@v1

  deploy-api:
    needs: build-api
    runs-on: ubuntu-latest
    steps:
      - run: |
          ssh root@${SCALEWAY_IP} \
            docker pull benchrs-api:${{ github.sha }} && \
            docker stop benchrs-api || true && \
            docker run -d --name benchrs-api \
              benchrs-api:${{ github.sha }}
```

---

## 📈 Post-Launch Monitoring

### Metrics to Track

```
API Performance:
- Response time (target: <200ms)
- Error rate (target: <0.1%)
- Uptime (target: >99.9%)
- Database latency

User Engagement:
- DAU (Daily Active Users)
- Session length
- Feature usage
- Crash rate (target: <0.01%)

Business Metrics:
- Signups per day
- Retention rate
- Churn rate
- Feature adoption
```

### Alerting

```
Set up alerts for:
- API down (immediate)
- Error rate >1% (5 min)
- Response time >500ms (10 min)
- Database connection issues (immediate)
- Disk space low (1 hour)
- Unusual traffic (10 min)
```

---

## 🔐 Security Post-Launch

### Regular Checks
- [ ] SSL certificates renew automatically
- [ ] Database backed up daily
- [ ] API keys rotated quarterly
- [ ] Security headers present
- [ ] No sensitive data in logs
- [ ] Rate limiting enforced

### Incident Response
```
If security issue discovered:
1. Immediately disable affected feature
2. Notify users
3. Patch issue
4. Deploy fix
5. Monitor for exploitation
6. Post-mortem analysis
```

---

## 📞 Support & Maintenance

### Weekly Tasks
- Monitor performance dashboards
- Review error logs
- Check user feedback
- Apply security patches

### Monthly Tasks
- Review analytics
- Analyze user behavior
- Plan next features
- Update documentation

### Quarterly Tasks
- Security audit
- Performance optimization
- Database maintenance
- Disaster recovery test

---

## 🎉 Launch Success Metrics

✅ Deployment complete when:
- [ ] API responding normally
- [ ] Web app loading quickly
- [ ] iOS app in App Store
- [ ] Android app in Play Store
- [ ] No critical errors
- [ ] Database backed up
- [ ] Monitoring configured
- [ ] Team trained

---

## 📊 Cost Summary

| Service | Plan | Cost/Month | Annual |
| --- | --- | --- | --- |
| Scaleway VM | DEV1-S | €5 | €60 |
| PostgreSQL | Managed | €15 | €180 |
| Cloudflare Pages | Free | €0 | €0 |
| Firebase | Blaze | $0-5 | $0-60 |
| Claude AI | PAYG | $5-10 | $60-120 |
| App Store | Developer | - | $99 |
| Play Store | Developer | - | $25 |
| **TOTAL** | - | **€20-35** | **€244-544** |

---

**Last Updated**: December 16, 2024  
**Status**: Ready for execution  
**Timeline**: 1-2 weeks (mostly waiting)  
**Success Criteria**: All services operational, users accessing  
**Next**: Ongoing maintenance & feature updates
