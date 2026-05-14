@echo off
REM Railway Deployment Script for Nova Studio

echo.
echo ========================================
echo Railway Deployment - Nova Studio
echo ========================================
echo.

REM Check if git is initialized
if not exist ".git\" (
    echo Step 1: Initializing Git repository...
    git init
    git add .
    git commit -m "Nova Studio - Initial commit"
    echo ✓ Git repository initialized
    echo.
) else (
    echo ✓ Git repository already exists
    echo.
)

echo ========================================
echo Deployment Options:
echo ========================================
echo.
echo Option A: Deploy with GitHub (Push then use Railway Dashboard)
echo   1. Create GitHub repo at https://github.com/new
echo   2. Run:
echo      git remote add origin https://github.com/YOUR_USERNAME/nova-studio.git
echo      git branch -M main
echo      git push -u origin main
echo   3. Go to https://railway.app and click "Deploy from GitHub"
echo.
echo Option B: Deploy with Railway CLI
echo   1. Install: npm install -g @railway/cli
echo   2. Run: railway login
echo   3. Run: railway init
echo   4. Run: railway up
echo   5. Set variables: railway variables set GEMINI_API_KEY your_key
echo.
echo For complete guide, see RAILWAY.md
echo.
