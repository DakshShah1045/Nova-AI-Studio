# Vercel Deployment Guide - Nova Studio

## Prerequisites
- GitHub account (to push code)
- Vercel account (free at vercel.com)
- Google Gemini API Key (already have it)

## Step 1: Initialize Git Repository

```bash
cd c:\Users\Daksh\OneDrive\Desktop\Programming\AI-Custom
git init
git add .
git commit -m "Initial commit: Nova Studio AI Chatbot SaaS"
```

## Step 2: Push to GitHub

1. Create a new repository on GitHub (e.g., `nova-studio`)
2. Run these commands:

```bash
git remote add origin https://github.com/YOUR_USERNAME/nova-studio.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy on Vercel

### Option A: Using Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy from project root
vercel
```

### Option B: Using Vercel Dashboard

1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select your GitHub repo `nova-studio`
4. Configure Project:
   - **Framework**: Other (Node.js)
   - **Root Directory**: ./
   - **Build Command**: `npm install --prefix backend`
   - **Output Directory**: `frontend`
   - **Install Command**: `npm install --prefix backend`

## Step 4: Set Environment Variables

In Vercel Dashboard → Project Settings → Environment Variables, add:

```
GEMINI_API_KEY = your_api_key_here
ADMIN_KEY = daksh@2011
CHAT_MODEL = gemini-2.5-flash
EMBEDDING_MODEL = gemini-embedding-001
TOP_K = 5
MAX_CONTEXT_CHARS = 5000
MIN_SIMILARITY = 0.2
NODE_ENV = production
```

## Step 5: Configure Backend Routes

Your backend API will be available at:
- `https://your-project.vercel.app/api/*`

Update frontend files if needed to use correct API URLs (currently using `""` which works automatically).

## Step 6: Update .env File

**IMPORTANT:** 
1. Keep `.env` in `.gitignore` (already added)
2. Add your actual GEMINI_API_KEY to it locally:

```bash
# Local only - DO NOT COMMIT
GEMINI_API_KEY=your_actual_key_here
```

## Step 7: Deploy

After setting environment variables in Vercel Dashboard:

```bash
git push origin main
```

Vercel will automatically deploy on every push!

## Verify Deployment

Check these URLs:
- Main app: `https://your-project.vercel.app`
- Health check: `https://your-project.vercel.app/health`
- API: `https://your-project.vercel.app/api/auth/...`

## Troubleshooting

### Builds Fail
- Check build logs in Vercel Dashboard
- Ensure all dependencies are in `backend/package.json`
- Verify `vercel.json` configuration

### API Errors
- Check environment variables are set in Vercel Dashboard
- Verify GEMINI_API_KEY is correct
- Review function logs in Vercel Dashboard

### File Not Found
- Ensure frontend files are in `frontend/` directory
- Check that `vercel.json` paths are correct

## Production Notes

- Data is stored in memory (JSON). Consider adding database for production
- Rate limiting not implemented. Add for production
- CORS is enabled for all origins. Restrict in production
- Admin key stored in env. Consider OAuth for production

## Next Steps

After deployment:
1. Test registration/login flow
2. Upload sample data
3. Test chatbot functionality
4. Monitor logs in Vercel Dashboard
5. Set up custom domain (vercel.com/docs)

Good luck! 🚀
