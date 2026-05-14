@echo off
REM Deployment Script for Nova Studio

echo.
echo ========================================
echo Nova Studio - Vercel Deployment Setup
echo ========================================
echo.

REM Check if git is initialized
if not exist ".git\" (
    echo Initializing Git repository...
    git init
    git add .
    git commit -m "Initial commit: Nova Studio AI Chatbot SaaS"
    echo ✓ Git repository initialized
) else (
    echo ✓ Git repository already exists
)

echo.
echo ========================================
echo Next Steps:
echo ========================================
echo.
echo 1. Create a GitHub repository at https://github.com/new
echo.
echo 2. Push your code to GitHub:
echo    git remote add origin https://github.com/YOUR_USERNAME/nova-studio.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 3. Go to https://vercel.com and sign up/login
echo.
echo 4. Click "New Project" and import your GitHub repo
echo.
echo 5. In Project Settings, add Environment Variables:
echo    - GEMINI_API_KEY (from your .env)
echo    - ADMIN_KEY (from your .env)
echo    - Other variables (see DEPLOYMENT.md)
echo.
echo 6. Click Deploy!
echo.
echo ✓ For detailed instructions, see DEPLOYMENT.md
echo.
