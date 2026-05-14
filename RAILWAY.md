# Railway Deployment Guide - Nova Studio

## Prerequisites
- GitHub account (for easy deploy) OR just Railway account
- Google Gemini API Key (you already have it)

---

## **Option A: Deploy with GitHub (Recommended - 5 min)**

### Step 1: Push Code to GitHub
```powershell
cd "c:\Users\Daksh\OneDrive\Desktop\Programming\AI-Custom"
git init
git add .
git commit -m "Nova Studio - Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/nova-studio.git
git branch -M main
git push -u origin main
```
*(Replace YOUR_USERNAME with your GitHub username)*

### Step 2: Deploy on Railway
1. Go to https://railway.app
2. Sign up with GitHub (recommended)
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. Select `nova-studio` repository
6. Click **"Deploy"**

### Step 3: Add Environment Variables
In Railway Dashboard:
1. Go to **Variables** tab
2. Click **"Add Variable"** and add:

```
GEMINI_API_KEY = your_api_key_here
ADMIN_KEY = daksh@2011
CHAT_MODEL = gemini-2.5-flash
EMBEDDING_MODEL = gemini-embedding-001
TOP_K = 5
MAX_CONTEXT_CHARS = 5000
MIN_SIMILARITY = 0.2
NODE_ENV = production
PORT = 3000
```

3. Click **"Deploy"**

### Step 4: Get Your Live URL
After deployment, Railway shows your URL:
- `https://nova-studio-production.up.railway.app`

**✅ Done!**

---

## **Option B: Deploy with Railway CLI (Alternative)**

### Step 1: Install Railway CLI
```powershell
npm install -g @railway/cli
```

### Step 2: Login
```powershell
railway login
```
Browser will open - authorize Railway

### Step 3: Initialize & Deploy
```powershell
cd "c:\Users\Daksh\OneDrive\Desktop\Programming\AI-Custom"
railway init
railway up
```

### Step 4: Add Environment Variables
```powershell
railway variables set GEMINI_API_KEY your_key_here
railway variables set ADMIN_KEY daksh@2011
railway variables set CHAT_MODEL gemini-2.5-flash
railway variables set EMBEDDING_MODEL gemini-embedding-001
```

### Step 5: Deploy Again
```powershell
railway up
```

---

## **Testing Your Deployment**

Once deployed, test these URLs:

```
https://your-project.up.railway.app/health
https://your-project.up.railway.app/
https://your-project.up.railway.app/api/auth/me (after login)
```

---

## **Troubleshooting**

### App shows error
- Check **Logs** in Railway Dashboard
- Verify GEMINI_API_KEY matches exactly
- Ensure PORT is set to 3000

### File upload not working
- Railway stores files in memory (temporary)
- For production, use MongoDB (see below)

### Need database for production?
- Railway supports PostgreSQL, MongoDB
- Or use GitHub for backup storage

---

## **Next: Connect Custom Domain**

After it works:
1. Railway Dashboard → **Settings**
2. Click **"Generate domain"** or add your own
3. Get free HTTPS automatically

---

## **Production Checklist**

- ✅ GEMINI_API_KEY set safely
- ✅ ADMIN_KEY changed from default
- ✅ Health check working
- ✅ File uploads tested
- ✅ Chat functionality verified
- ⚠️ Consider adding MongoDB for persistent storage

---

**You're about to go live! 🚀**

Questions? Let me know which option you pick!
