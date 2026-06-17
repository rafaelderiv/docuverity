# 🔍 DocuVerity
### Forensic Document Analysis System v2.1

Analyze financial records and identity documents for forgery, arithmetic errors, and KYC violations using AI-powered forensic auditing.

---

## ⚡ Quick Deploy (5 minutes)

### 1️⃣ Get API Key
- Go to https://console.anthropic.com/
- Create API key (free tier available)
- Copy your key

### 2️⃣ Deploy to Vercel (Free)

**Option A: GitHub + Vercel (Recommended)**
```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial"
git push

# 2. Connect to Vercel
# Go to vercel.com → Import → Connect GitHub repo
# Add env var: ANTHROPIC_API_KEY = sk-ant-...
# Deploy
```

**Option B: Vercel CLI**
```bash
npm i -g vercel
vercel login
vercel
# Add API key when prompted
```

---

## 📂 Project Structure

```
docuverity/
├── api/analyze.js          # Backend (processes documents)
├── app.jsx                 # Frontend (React)
├── package.json            # Dependencies
├── vercel.json             # Deployment config
├── .env.local              # Your API key (local only)
└── DEPLOYMENT.md           # Full setup guide
```

---

## 🎯 Features

✅ Single & multi-document analysis  
✅ Visual forensics detection  
✅ Mathematical integrity verification  
✅ Linguistic consistency checks  
✅ Cross-document pattern matching  
✅ Risk scoring & severity levels  
✅ JSON report export  

---

## 💡 How It Works

1. **Upload** → Documents sent to your server
2. **Process** → Backend calls Claude API (API key hidden)
3. **Analyze** → Forensic audit performed
4. **Report** → Results displayed & downloadable

**API key never exposed to users** ✨

---

## 📖 Documentation

- **[Full Deployment Guide](./DEPLOYMENT.md)** - Step-by-step setup
- **Prompts**: Edit in `api/analyze.js` (lines 3-80)
- **Frontend**: Customize in `app.jsx`

---

## 🚀 Deploy Now

1. Copy files to new folder
2. Add `api/analyze.js`, `app.jsx`, `package.json`, `vercel.json`
3. Create `.env.local` with API key
4. Push to GitHub
5. Deploy on Vercel
6. Done! ✅

**Your app URL will be:** `yourapp.vercel.app`

---

## ⚙️ Environment Variables

Required for Vercel:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get one free at: https://console.anthropic.com/

---

## 📊 Pricing

| Item | Cost |
|------|------|
| Vercel Hosting | FREE |
| Claude API | ~$0.003/document |
| Monthly estimate | $0-$10 |

---

## 📞 Need Help?

1. Check [DEPLOYMENT.md](./DEPLOYMENT.md)
2. Verify API key at console.anthropic.com
3. Check Vercel logs: `vercel logs`
4. Review browser console (F12)

---

**Built with Claude + Vercel** 🚀
