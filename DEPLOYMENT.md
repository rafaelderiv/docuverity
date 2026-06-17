# DocuVerity - Forensic Document Analysis System
## Full-Stack Deployment Guide

### ✅ What You're Getting

A production-ready full-stack application:
- **Backend**: Node.js + Anthropic Claude API (serverless on Vercel)
- **Frontend**: React (next.js compatible)
- **Security**: API key hidden on server, never exposed to users
- **Deployment**: Free on Vercel (unlimited usage)

---

## 🚀 Quick Start (5 minutes)

### Step 1: Create GitHub Repository

```bash
# Create a new folder
mkdir docuverity
cd docuverity

# Initialize git
git init
```

**Copy these files into your folder:**
- `api-analyze.js` → rename to `api/analyze.js`
- `docuverity-frontend.jsx` → rename to `app.jsx` 
- `package.json`
- `vercel.json`

**Structure should look like:**
```
docuverity/
├── api/
│   └── analyze.js
├── app.jsx
├── package.json
├── vercel.json
└── .env.local (create this in next step)
```

### Step 2: Get Your Anthropic API Key

1. Go to https://console.anthropic.com/
2. Click "API Keys" → "Create Key"
3. Copy the key (starts with `sk-ant-`)
4. Create `.env.local` file in your project root:

```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
```

### Step 3: Deploy to Vercel (FREE)

#### Option A: Command Line (Fastest)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

#### Option B: Vercel Website

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR-USERNAME/docuverity
   git push -u origin main
   ```

2. Go to https://vercel.com
3. Click "New Project" 
4. Import your GitHub repo
5. Add environment variable:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-your-key-here`
6. Click "Deploy"

---

## 📋 File Structure Explained

### `api/analyze.js` (Backend)
- Receives documents from frontend
- Calls Claude API with your forensic prompts
- Returns JSON analysis
- **API key is NEVER sent to browser**

### `app.jsx` (Frontend)
- Upload interface (drag & drop)
- Calls `/api/analyze` on your server
- Displays results
- Downloads reports
- **No API keys needed**

---

## 🔧 Local Development (Optional)

### Setup

```bash
# Install dependencies
npm install

# Create .env.local with your API key
echo "ANTHROPIC_API_KEY=sk-ant-your-key" > .env.local

# Start development server
npm run dev
```

Server runs at `http://localhost:3000`

---

## 📱 Using Your App

1. **Go to your Vercel URL** (e.g., `docuverity.vercel.app`)
2. **Upload documents** (PDF, JPEG, PNG)
3. **Click "Analyze"**
4. **Wait 20-30 seconds** for results
5. **Download report** as JSON

---

## 🔐 Security Features

✅ **API key hidden** - Never sent to browser  
✅ **Server-side validation** - Documents processed securely  
✅ **CORS enabled** - Works from any domain  
✅ **No data storage** - Analyzed documents not saved  
✅ **Vercel encryption** - Environment variables encrypted at rest  

---

## 💰 Costs

| Component | Cost |
|-----------|------|
| Vercel hosting | **FREE** (up to 1M function invocations/month) |
| Anthropic API | ~$0.003 per document (Sonnet 4.6) |
| Bandwidth | Included in Vercel free tier |

**Realistic cost**: ~$0.50-$1 per 100 documents analyzed

---

## 🐛 Troubleshooting

### "API Key not configured"
- Check `.env.local` file exists
- Restart `npm run dev`
- In Vercel dashboard: Settings → Environment Variables → verify key is set

### "Request timed out"
- Documents too large (>50MB)
- Try smaller files
- Increase timeout in `docuverity-frontend.jsx` line 73: `setTimeout(..., 120000)` for 2 minutes

### "No JSON found in response"
- Claude API returned unexpected format
- Check browser console for error
- Try a different document

### "CORS error"
- Vercel function might not be deployed yet
- Wait 2-3 minutes and refresh
- Check Vercel dashboard for deployment status

---

## 📞 Support

1. Check API key is valid at https://console.anthropic.com/
2. Verify Vercel deployment succeeded
3. Test with the example report PDF
4. Check browser console (F12) for detailed errors

---

## 🎯 Next Steps

- **Customize analysis**: Edit system prompts in `api/analyze.js`
- **Add PDF export**: Integrate a PDF library
- **Store results**: Add a database
- **Authentication**: Add user login
- **Multi-language**: Translate UI

---

## 📄 Project Files

- `api/analyze.js` - Backend API
- `app.jsx` - React frontend
- `package.json` - Dependencies
- `vercel.json` - Deployment config
- `.env.local` - Local secrets (don't commit)

Deploy with confidence! 🚀
