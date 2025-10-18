#!/bin/bash

# ====================================================================
# Qualia - Vercel Environment Variables Setup Script
# ====================================================================
# This script helps set up all required environment variables for
# OAuth authentication in production.
#
# Prerequisites:
# - Vercel CLI installed (npm i -g vercel)
# - Logged in to Vercel (vercel login)
# - Project linked (vercel link)
#
# Usage:
#   bash scripts/setup-env.sh
# ====================================================================

set -e

echo "======================================================================"
echo "🚀 Qualia - Vercel Environment Variables Setup"
echo "======================================================================"
echo ""
echo "Project: qualia"
echo "Team: qualia2"
echo "Production URL: https://app.qualia-learning.org"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ====================================================================
# Step 0: Check Prerequisites
# ====================================================================

echo "======================================================================"
echo "📋 Step 0: Checking Prerequisites"
echo "======================================================================"

if ! command -v vercel &> /dev/null; then
    echo -e "${RED}❌ Vercel CLI not found${NC}"
    echo "Install with: npm i -g vercel"
    exit 1
fi

echo -e "${GREEN}✅ Vercel CLI installed${NC}"

# Check if logged in
if ! vercel whoami &> /dev/null; then
    echo -e "${RED}❌ Not logged in to Vercel${NC}"
    echo "Login with: vercel login"
    exit 1
fi

echo -e "${GREEN}✅ Logged in to Vercel${NC}"

# ====================================================================
# Step 1: Base Environment Variables
# ====================================================================

echo ""
echo "======================================================================"
echo "🔐 Step 1: Base Environment Variables (Required)"
echo "======================================================================"
echo ""

# AUTH_SECRET
echo -e "${BLUE}Setting AUTH_SECRET...${NC}"
echo "Generating random 32-byte secret..."
AUTH_SECRET=$(openssl rand -base64 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
echo "$AUTH_SECRET" | vercel env add AUTH_SECRET production --force
echo -e "${GREEN}✅ AUTH_SECRET set${NC}"
echo ""

# AUTH_URL
echo -e "${BLUE}Setting AUTH_URL...${NC}"
echo "https://app.qualia-learning.org" | vercel env add AUTH_URL production --force
echo -e "${GREEN}✅ AUTH_URL set to https://app.qualia-learning.org${NC}"
echo ""

# AUTH_TRUST_HOST
echo -e "${BLUE}Setting AUTH_TRUST_HOST...${NC}"
echo "true" | vercel env add AUTH_TRUST_HOST production --force
echo -e "${GREEN}✅ AUTH_TRUST_HOST set to true${NC}"
echo ""

# ====================================================================
# Step 2: Database URL
# ====================================================================

echo ""
echo "======================================================================"
echo "🗄️  Step 2: Database URL (Required)"
echo "======================================================================"
echo ""
echo "You need a PostgreSQL database for production."
echo "Options:"
echo "  - Vercel Postgres (https://vercel.com/storage)"
echo "  - Supabase (https://supabase.com/)"
echo "  - Neon (https://neon.tech/)"
echo "  - Railway (https://railway.app/)"
echo ""

read -p "Do you have a PostgreSQL connection string? (y/n): " has_db

if [[ "$has_db" == "y" ]]; then
    echo ""
    read -p "Enter your DATABASE_URL: " db_url
    echo "$db_url" | vercel env add DATABASE_URL production --force
    echo -e "${GREEN}✅ DATABASE_URL set${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping DATABASE_URL (you'll need to set this later)${NC}"
fi

echo ""

# ====================================================================
# Step 3: GitHub OAuth (Optional)
# ====================================================================

echo ""
echo "======================================================================"
echo "🐙 Step 3: GitHub OAuth (Optional)"
echo "======================================================================"
echo ""
echo "To enable GitHub OAuth:"
echo "1. Go to https://github.com/settings/developers"
echo "2. Create New OAuth App"
echo "3. Homepage URL: https://app.qualia-learning.org"
echo "4. Callback URL: https://app.qualia-learning.org/api/auth/callback/github"
echo ""

read -p "Do you want to configure GitHub OAuth? (y/n): " setup_github

if [[ "$setup_github" == "y" ]]; then
    read -p "Enter GITHUB_CLIENT_ID: " github_id
    read -p "Enter GITHUB_CLIENT_SECRET: " github_secret

    echo "$github_id" | vercel env add GITHUB_CLIENT_ID production --force
    echo "$github_secret" | vercel env add GITHUB_CLIENT_SECRET production --force

    echo -e "${GREEN}✅ GitHub OAuth configured${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping GitHub OAuth${NC}"
fi

echo ""

# ====================================================================
# Step 4: Google OAuth (Optional)
# ====================================================================

echo ""
echo "======================================================================"
echo "🔵 Step 4: Google OAuth (Optional)"
echo "======================================================================"
echo ""
echo "To enable Google OAuth:"
echo "1. Go to https://console.cloud.google.com/"
echo "2. Create OAuth 2.0 Client ID (Web application)"
echo "3. Redirect URI: https://app.qualia-learning.org/api/auth/callback/google"
echo ""

read -p "Do you want to configure Google OAuth? (y/n): " setup_google

if [[ "$setup_google" == "y" ]]; then
    read -p "Enter GOOGLE_CLIENT_ID: " google_id
    read -p "Enter GOOGLE_CLIENT_SECRET: " google_secret

    echo "$google_id" | vercel env add GOOGLE_CLIENT_ID production --force
    echo "$google_secret" | vercel env add GOOGLE_CLIENT_SECRET production --force

    echo -e "${GREEN}✅ Google OAuth configured${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping Google OAuth${NC}"
fi

echo ""

# ====================================================================
# Step 5: Apple (Optional)
# ====================================================================

echo ""
echo "======================================================================"
echo "🍎 Step 5: Apple Sign In (Optional)"
echo "======================================================================"
echo ""
echo "To enable Apple Sign In:"
echo "1. Go to https://developer.apple.com/"
echo "2. Create Services ID"
echo "3. Return URL: https://app.qualia-learning.org/api/auth/callback/apple"
echo "4. Create Sign In with Apple Key (.p8 file)"
echo ""

read -p "Do you want to configure Apple Sign In? (y/n): " setup_apple

if [[ "$setup_apple" == "y" ]]; then
    read -p "Enter APPLE_CLIENT_ID (Services ID): " apple_id
    read -p "Enter APPLE_TEAM_ID: " apple_team
    read -p "Enter APPLE_KEY_ID: " apple_key_id

    echo "Enter APPLE_PRIVATE_KEY (paste .p8 file content, press Ctrl+D when done):"
    apple_private_key=$(cat)

    echo "$apple_id" | vercel env add APPLE_CLIENT_ID production --force
    echo "$apple_team" | vercel env add APPLE_TEAM_ID production --force
    echo "$apple_key_id" | vercel env add APPLE_KEY_ID production --force
    echo "$apple_private_key" | vercel env add APPLE_PRIVATE_KEY production --force

    echo -e "${GREEN}✅ Apple Sign In configured${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping Apple Sign In${NC}"
fi

echo ""

# ====================================================================
# Step 6: Twitter/X (Optional)
# ====================================================================

echo ""
echo "======================================================================"
echo "🐦 Step 6: Twitter/X OAuth 2.0 (Optional)"
echo "======================================================================"
echo ""
echo "To enable Twitter/X OAuth:"
echo "1. Go to https://developer.twitter.com/"
echo "2. Create App → User authentication settings"
echo "3. OAuth 2.0 Type: Web App"
echo "4. Callback URL: https://app.qualia-learning.org/api/auth/callback/twitter"
echo ""

read -p "Do you want to configure Twitter/X OAuth? (y/n): " setup_twitter

if [[ "$setup_twitter" == "y" ]]; then
    read -p "Enter TWITTER_CLIENT_ID: " twitter_id
    read -p "Enter TWITTER_CLIENT_SECRET: " twitter_secret

    echo "$twitter_id" | vercel env add TWITTER_CLIENT_ID production --force
    echo "$twitter_secret" | vercel env add TWITTER_CLIENT_SECRET production --force

    echo -e "${GREEN}✅ Twitter/X OAuth configured${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping Twitter/X OAuth${NC}"
fi

echo ""

# ====================================================================
# Step 7: LINE (Optional)
# ====================================================================

echo ""
echo "======================================================================"
echo "💬 Step 7: LINE Login (Optional)"
echo "======================================================================"
echo ""
echo "To enable LINE Login:"
echo "1. Go to https://developers.line.biz/"
echo "2. Create LINE Login channel"
echo "3. Callback URL: https://app.qualia-learning.org/api/auth/callback/line"
echo ""

read -p "Do you want to configure LINE Login? (y/n): " setup_line

if [[ "$setup_line" == "y" ]]; then
    read -p "Enter LINE_CLIENT_ID (Channel ID): " line_id
    read -p "Enter LINE_CLIENT_SECRET (Channel Secret): " line_secret

    echo "$line_id" | vercel env add LINE_CLIENT_ID production --force
    echo "$line_secret" | vercel env add LINE_CLIENT_SECRET production --force

    echo -e "${GREEN}✅ LINE Login configured${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping LINE Login${NC}"
fi

echo ""

# ====================================================================
# Step 8: Discord (Optional)
# ====================================================================

echo ""
echo "======================================================================"
echo "🎮 Step 8: Discord OAuth (Optional)"
echo "======================================================================"
echo ""
echo "To enable Discord OAuth:"
echo "1. Go to https://discord.com/developers/applications"
echo "2. Create Application"
echo "3. OAuth2 → Redirects: https://app.qualia-learning.org/api/auth/callback/discord"
echo ""

read -p "Do you want to configure Discord OAuth? (y/n): " setup_discord

if [[ "$setup_discord" == "y" ]]; then
    read -p "Enter DISCORD_CLIENT_ID: " discord_id
    read -p "Enter DISCORD_CLIENT_SECRET: " discord_secret

    echo "$discord_id" | vercel env add DISCORD_CLIENT_ID production --force
    echo "$discord_secret" | vercel env add DISCORD_CLIENT_SECRET production --force

    echo -e "${GREEN}✅ Discord OAuth configured${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping Discord OAuth${NC}"
fi

echo ""

# ====================================================================
# Step 9: Verify and Deploy
# ====================================================================

echo ""
echo "======================================================================"
echo "🎯 Step 9: Verification and Deployment"
echo "======================================================================"
echo ""

echo "Checking configured environment variables..."
vercel env ls

echo ""
echo "======================================================================"
echo "🚀 Ready to Deploy!"
echo "======================================================================"
echo ""
echo "To deploy with the new environment variables:"
echo ""
echo "  vercel --prod"
echo ""
echo "After deployment, test at:"
echo "  https://app.qualia-learning.org/signin"
echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
