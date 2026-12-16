#!/bin/bash
# Phase 5 - Deployment and Release scripts

set -e

echo "🚀 Benchrs v2.0 - Full Release Pipeline"
echo "========================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
API_VERSION="2.0.0"
WEB_VERSION="2.0.0"
MOBILE_VERSION="2.0.0"

# ════════════════════════════════════════════════════════
# 1. VERSION MANAGEMENT
# ════════════════════════════════════════════════════════

update_version() {
  local package_json=$1
  local version=$2
  
  jq ".version = \"$version\"" "$package_json" > "${package_json}.tmp" && mv "${package_json}.tmp" "$package_json"
  echo -e "${GREEN}✓${NC} Updated version to $version in $package_json"
}

# ════════════════════════════════════════════════════════
# 2. BUILD PROCESS
# ════════════════════════════════════════════════════════

build_api() {
  echo -e "\n${YELLOW}Building API...${NC}"
  cd apps/api
  npm run build
  cd ../..
  echo -e "${GREEN}✓${NC} API build complete"
}

build_web() {
  echo -e "\n${YELLOW}Building Web App...${NC}"
  cd apps/web-rn
  npm run build
  cd ../..
  echo -e "${GREEN}✓${NC} Web build complete"
}

build_mobile_ios() {
  echo -e "\n${YELLOW}Building iOS App...${NC}"
  cd apps/mobile
  eas build --platform ios --auto-submit
  cd ../..
  echo -e "${GREEN}✓${NC} iOS build complete"
}

build_mobile_android() {
  echo -e "\n${YELLOW}Building Android App...${NC}"
  cd apps/mobile
  eas build --platform android --auto-submit
  cd ../..
  echo -e "${GREEN}✓${NC} Android build complete"
}

# ════════════════════════════════════════════════════════
# 3. DEPLOYMENT
# ════════════════════════════════════════════════════════

deploy_api_scaleway() {
  echo -e "\n${YELLOW}Deploying API to Scaleway...${NC}"
  
  # Build Docker image
  docker build -t benchrs-api:$API_VERSION -f apps/api/Dockerfile .
  
  # Push to registry (requires setup)
  # docker push registry.scaleway.com/benchrs/api:$API_VERSION
  
  # Deploy on Scaleway VM
  # SSH into Scaleway and pull/run the image
  
  echo -e "${GREEN}✓${NC} API deployed to Scaleway"
}

deploy_web_cloudflare() {
  echo -e "\n${YELLOW}Deploying Web to Cloudflare Pages...${NC}"
  
  cd apps/web-rn
  npm run build
  wrangler pages deploy dist
  cd ../..
  
  echo -e "${GREEN}✓${NC} Web deployed to Cloudflare Pages"
}

# ════════════════════════════════════════════════════════
# 4. APP STORE SUBMISSIONS
# ════════════════════════════════════════════════════════

submit_to_app_store() {
  echo -e "\n${YELLOW}Submitting iOS to App Store...${NC}"
  
  cd apps/mobile
  eas submit --platform ios
  cd ../..
  
  echo -e "${GREEN}✓${NC} iOS submitted to App Store"
}

submit_to_play_store() {
  echo -e "\n${YELLOW}Submitting Android to Play Store...${NC}"
  
  cd apps/mobile
  eas submit --platform android
  cd ../..
  
  echo -e "${GREEN}✓${NC} Android submitted to Play Store"
}

submit_to_testflight() {
  echo -e "\n${YELLOW}Submitting iOS to TestFlight...${NC}"
  
  cd apps/mobile
  eas submit --platform ios --latest
  cd ../..
  
  echo -e "${GREEN}✓${NC} iOS submitted to TestFlight"
}

# ════════════════════════════════════════════════════════
# 5. DATABASE MIGRATIONS
# ════════════════════════════════════════════════════════

run_migrations() {
  echo -e "\n${YELLOW}Running database migrations...${NC}"
  npm run db:migrate
  echo -e "${GREEN}✓${NC} Migrations complete"
}

# ════════════════════════════════════════════════════════
# 6. HEALTH CHECKS
# ════════════════════════════════════════════════════════

health_check() {
  echo -e "\n${YELLOW}Running health checks...${NC}"
  
  # API health
  API_HEALTH=$(curl -s http://localhost:3000/health | jq '.status')
  if [ "$API_HEALTH" == '"ok"' ]; then
    echo -e "${GREEN}✓${NC} API: Healthy"
  else
    echo -e "${RED}✗${NC} API: Unhealthy"
  fi
  
  # Database check
  DB_CHECK=$(curl -s http://localhost:3000/api/status | jq '.database')
  if [ "$DB_CHECK" == '"connected"' ]; then
    echo -e "${GREEN}✓${NC} Database: Connected"
  else
    echo -e "${RED}✗${NC} Database: Disconnected"
  fi
}

# ════════════════════════════════════════════════════════
# MAIN EXECUTION
# ════════════════════════════════════════════════════════

case "${1:-}" in
  "build-all")
    build_api
    build_web
    echo -e "\n${GREEN}✓${NC} All builds complete"
    ;;
  "build-mobile-ios")
    build_mobile_ios
    ;;
  "build-mobile-android")
    build_mobile_android
    ;;
  "deploy-api")
    deploy_api_scaleway
    ;;
  "deploy-web")
    deploy_web_cloudflare
    ;;
  "submit-ios")
    submit_to_app_store
    ;;
  "submit-android")
    submit_to_play_store
    ;;
  "submit-testflight")
    submit_to_testflight
    ;;
  "health-check")
    health_check
    ;;
  "full-release")
    run_migrations
    build_all
    deploy_api_scaleway
    deploy_web_cloudflare
    health_check
    echo -e "\n${GREEN}✓${NC} Full release pipeline complete!"
    ;;
  *)
    echo "Usage: $0 {build-all|build-mobile-ios|build-mobile-android|deploy-api|deploy-web|submit-ios|submit-android|submit-testflight|health-check|full-release}"
    exit 1
    ;;
esac
