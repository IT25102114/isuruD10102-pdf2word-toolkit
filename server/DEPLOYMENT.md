# PDF2Word Backend Deployment Guide

## Quick Deployment Options

### Option 1: Render (Recommended)
1. Go to render.com
2. Sign up/Login
3. Click "New +" → "Web Service"
4. Choose "Build and deploy from a Git repository" or upload folder
5. Configure:
   - Name: pdf2word-api
   - Root Directory: server (if using Git)
   - Environment: Node
   - Build Command: npm install
   - Start Command: npm start

### Option 2: Railway Web Interface
1. Go to railway.app
2. Login with GitHub
3. Create new project
4. Upload the server folder
5. Railway will auto-detect Node.js

### Environment Variables to Set:
```
NODE_ENV=production
PORT=3000
GEMINI_API_KEY=your_gemini_key_here
```

### After Deployment:
1. Note your deployment URL (e.g., https://your-app.onrender.com)
2. Update frontend API_BASE_URL with this URL
3. Redeploy frontend to Firebase

## Files Prepared:
- ✅ Procfile (Railway)
- ✅ render.yaml (Render config)
- ✅ Updated CORS for Firebase hosting
- ✅ Server configured for production

## Your Current Status:
- ✅ Backend code ready for deployment
- ✅ Production configuration complete
- ⏳ Choose deployment platform and deploy
- ⏳ Update frontend with live API URL