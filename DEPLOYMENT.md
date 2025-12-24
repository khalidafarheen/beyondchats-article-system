# Deployment Guide

## 🚀 Quick Deployment Options

### Option 1: Local Development (Recommended for Review)
```bash
git clone <your-repo-url>
cd beyondchats-article-system
./start.sh
```
- Frontend: http://localhost:3000
- API: http://localhost:8000

### Option 2: Deploy Frontend to Vercel/Netlify

#### Vercel Deployment
```bash
cd react-frontend
npm run build
# Deploy build folder to Vercel
```

#### Netlify Deployment
```bash
cd react-frontend
npm run build
# Drag build folder to Netlify
```

### Option 3: Full Stack Deployment

#### Railway/Render (API)
```bash
# Deploy api-server/ to Railway or Render
# Set environment variables if needed
```

#### Vercel (Frontend)
```bash
# Deploy react-frontend/ to Vercel
# Update API_URL in App.js to deployed API URL
```

## 🔧 Environment Configuration

### For Production Deployment
Update `react-frontend/src/App.js`:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
```

### Environment Variables
- `REACT_APP_API_URL`: Production API URL
- `GEMINI_API_KEY`: Already configured in config.js

## 📊 Live Demo Checklist

- ✅ Frontend accessible via public URL
- ✅ Shows original scraped articles
- ✅ Shows enhanced articles with references
- ✅ Filtering works (All/Original/Enhanced)
- ✅ Responsive design on mobile/desktop
- ✅ API endpoints accessible
