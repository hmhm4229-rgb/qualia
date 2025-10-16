# ====================================================================
# Qualia - Vercel Environment Variables Setup Script (PowerShell)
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
#   powershell -ExecutionPolicy Bypass -File scripts\setup-env.ps1
# ====================================================================

$ErrorActionPreference = "Stop"

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🚀 Qualia - Vercel Environment Variables Setup" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Project: qualia"
Write-Host "Team: qualia2"
Write-Host "Production URL: https://app.qualia-learning.org"
Write-Host ""

# ====================================================================
# Step 0: Check Prerequisites
# ====================================================================

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "📋 Step 0: Checking Prerequisites" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

try {
    $null = vercel --version
    Write-Host "✅ Vercel CLI installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Vercel CLI not found" -ForegroundColor Red
    Write-Host "Install with: npm i -g vercel"
    exit 1
}

try {
    $null = vercel whoami
    Write-Host "✅ Logged in to Vercel" -ForegroundColor Green
} catch {
    Write-Host "❌ Not logged in to Vercel" -ForegroundColor Red
    Write-Host "Login with: vercel login"
    exit 1
}

# ====================================================================
# Step 1: Base Environment Variables
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🔐 Step 1: Base Environment Variables (Required)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

# AUTH_SECRET
Write-Host "Setting AUTH_SECRET..." -ForegroundColor Blue
Write-Host "Generating random 32-byte secret..."
$randomBytes = New-Object byte[] 32
[Security.Cryptography.RNGCryptoServiceProvider]::Create().GetBytes($randomBytes)
$AUTH_SECRET = [Convert]::ToBase64String($randomBytes)
$AUTH_SECRET | vercel env add AUTH_SECRET production --force
Write-Host "✅ AUTH_SECRET set" -ForegroundColor Green
Write-Host ""

# AUTH_URL
Write-Host "Setting AUTH_URL..." -ForegroundColor Blue
"https://app.qualia-learning.org" | vercel env add AUTH_URL production --force
Write-Host "✅ AUTH_URL set to https://app.qualia-learning.org" -ForegroundColor Green
Write-Host ""

# AUTH_TRUST_HOST
Write-Host "Setting AUTH_TRUST_HOST..." -ForegroundColor Blue
"true" | vercel env add AUTH_TRUST_HOST production --force
Write-Host "✅ AUTH_TRUST_HOST set to true" -ForegroundColor Green
Write-Host ""

# ====================================================================
# Step 2: Database URL
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🗄️  Step 2: Database URL (Required)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "You need a PostgreSQL database for production."
Write-Host "Options:"
Write-Host "  - Vercel Postgres (https://vercel.com/storage)"
Write-Host "  - Supabase (https://supabase.com/)"
Write-Host "  - Neon (https://neon.tech/)"
Write-Host "  - Railway (https://railway.app/)"
Write-Host ""

$has_db = Read-Host "Do you have a PostgreSQL connection string? (y/n)"

if ($has_db -eq "y") {
    Write-Host ""
    $db_url = Read-Host "Enter your DATABASE_URL"
    $db_url | vercel env add DATABASE_URL production --force
    Write-Host "✅ DATABASE_URL set" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping DATABASE_URL (you'll need to set this later)" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 3: GitHub OAuth (Optional)
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🐙 Step 3: GitHub OAuth (Optional)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To enable GitHub OAuth:"
Write-Host "1. Go to https://github.com/settings/developers"
Write-Host "2. Create New OAuth App"
Write-Host "3. Homepage URL: https://app.qualia-learning.org"
Write-Host "4. Callback URL: https://app.qualia-learning.org/api/auth/callback/github"
Write-Host ""

$setup_github = Read-Host "Do you want to configure GitHub OAuth? (y/n)"

if ($setup_github -eq "y") {
    $github_id = Read-Host "Enter GITHUB_CLIENT_ID"
    $github_secret = Read-Host "Enter GITHUB_CLIENT_SECRET"

    $github_id | vercel env add GITHUB_CLIENT_ID production --force
    $github_secret | vercel env add GITHUB_CLIENT_SECRET production --force

    Write-Host "✅ GitHub OAuth configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping GitHub OAuth" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 4: Google OAuth (Optional)
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🔵 Step 4: Google OAuth (Optional)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To enable Google OAuth:"
Write-Host "1. Go to https://console.cloud.google.com/"
Write-Host "2. Create OAuth 2.0 Client ID (Web application)"
Write-Host "3. Redirect URI: https://app.qualia-learning.org/api/auth/callback/google"
Write-Host ""

$setup_google = Read-Host "Do you want to configure Google OAuth? (y/n)"

if ($setup_google -eq "y") {
    $google_id = Read-Host "Enter GOOGLE_CLIENT_ID"
    $google_secret = Read-Host "Enter GOOGLE_CLIENT_SECRET"

    $google_id | vercel env add GOOGLE_CLIENT_ID production --force
    $google_secret | vercel env add GOOGLE_CLIENT_SECRET production --force

    Write-Host "✅ Google OAuth configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping Google OAuth" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 5: Apple (Optional)
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🍎 Step 5: Apple Sign In (Optional)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To enable Apple Sign In:"
Write-Host "1. Go to https://developer.apple.com/"
Write-Host "2. Create Services ID"
Write-Host "3. Return URL: https://app.qualia-learning.org/api/auth/callback/apple"
Write-Host "4. Create Sign In with Apple Key (.p8 file)"
Write-Host ""

$setup_apple = Read-Host "Do you want to configure Apple Sign In? (y/n)"

if ($setup_apple -eq "y") {
    $apple_id = Read-Host "Enter APPLE_CLIENT_ID (Services ID)"
    $apple_team = Read-Host "Enter APPLE_TEAM_ID"
    $apple_key_id = Read-Host "Enter APPLE_KEY_ID"
    $apple_private_key_path = Read-Host "Enter path to .p8 file (or press Enter to paste content)"

    if ($apple_private_key_path) {
        $apple_private_key = Get-Content $apple_private_key_path -Raw
    } else {
        Write-Host "Paste APPLE_PRIVATE_KEY content (press Ctrl+Z then Enter when done):"
        $apple_private_key = @(
            while ($line = Read-Host) {
                $line
            }
        ) -join "`n"
    }

    $apple_id | vercel env add APPLE_CLIENT_ID production --force
    $apple_team | vercel env add APPLE_TEAM_ID production --force
    $apple_key_id | vercel env add APPLE_KEY_ID production --force
    $apple_private_key | vercel env add APPLE_PRIVATE_KEY production --force

    Write-Host "✅ Apple Sign In configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping Apple Sign In" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 6: Twitter/X (Optional)
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🐦 Step 6: Twitter/X OAuth 2.0 (Optional)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To enable Twitter/X OAuth:"
Write-Host "1. Go to https://developer.twitter.com/"
Write-Host "2. Create App → User authentication settings"
Write-Host "3. OAuth 2.0 Type: Web App"
Write-Host "4. Callback URL: https://app.qualia-learning.org/api/auth/callback/twitter"
Write-Host ""

$setup_twitter = Read-Host "Do you want to configure Twitter/X OAuth? (y/n)"

if ($setup_twitter -eq "y") {
    $twitter_id = Read-Host "Enter TWITTER_CLIENT_ID"
    $twitter_secret = Read-Host "Enter TWITTER_CLIENT_SECRET"

    $twitter_id | vercel env add TWITTER_CLIENT_ID production --force
    $twitter_secret | vercel env add TWITTER_CLIENT_SECRET production --force

    Write-Host "✅ Twitter/X OAuth configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping Twitter/X OAuth" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 7: LINE (Optional)
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "💬 Step 7: LINE Login (Optional)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To enable LINE Login:"
Write-Host "1. Go to https://developers.line.biz/"
Write-Host "2. Create LINE Login channel"
Write-Host "3. Callback URL: https://app.qualia-learning.org/api/auth/callback/line"
Write-Host ""

$setup_line = Read-Host "Do you want to configure LINE Login? (y/n)"

if ($setup_line -eq "y") {
    $line_id = Read-Host "Enter LINE_CLIENT_ID (Channel ID)"
    $line_secret = Read-Host "Enter LINE_CLIENT_SECRET (Channel Secret)"

    $line_id | vercel env add LINE_CLIENT_ID production --force
    $line_secret | vercel env add LINE_CLIENT_SECRET production --force

    Write-Host "✅ LINE Login configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping LINE Login" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 8: Discord (Optional)
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🎮 Step 8: Discord OAuth (Optional)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To enable Discord OAuth:"
Write-Host "1. Go to https://discord.com/developers/applications"
Write-Host "2. Create Application"
Write-Host "3. OAuth2 → Redirects: https://app.qualia-learning.org/api/auth/callback/discord"
Write-Host ""

$setup_discord = Read-Host "Do you want to configure Discord OAuth? (y/n)"

if ($setup_discord -eq "y") {
    $discord_id = Read-Host "Enter DISCORD_CLIENT_ID"
    $discord_secret = Read-Host "Enter DISCORD_CLIENT_SECRET"

    $discord_id | vercel env add DISCORD_CLIENT_ID production --force
    $discord_secret | vercel env add DISCORD_CLIENT_SECRET production --force

    Write-Host "✅ Discord OAuth configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping Discord OAuth" -ForegroundColor Yellow
}

Write-Host ""

# ====================================================================
# Step 9: Verify and Deploy
# ====================================================================

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🎯 Step 9: Verification and Deployment" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Checking configured environment variables..."
vercel env ls

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "🚀 Ready to Deploy!" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To deploy with the new environment variables:"
Write-Host ""
Write-Host "  vercel --prod"
Write-Host ""
Write-Host "After deployment, test at:"
Write-Host "  https://app.qualia-learning.org/signin"
Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
