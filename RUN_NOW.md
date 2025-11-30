# ⚡ RUN NOW - Immediate Start Guide

## You're Ready! Just Run:

```bash
npm run dev
```

That's it! The app will:
1. ✅ Check your environment variables
2. ✅ Start the development server
3. ✅ Open at http://localhost:3000

## First Time? Do This First:

### 1. Install Dependencies (if not done)
```bash
npm install
```

### 2. Create `.env.local` File

Create a file named `.env.local` in the project root with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
HF_API_KEY=your-huggingface-api-key-here
```

**Get your keys:**
- **Supabase**: https://app.supabase.com → Project → Settings → API
- **Hugging Face**: https://huggingface.co/settings/tokens

### 3. Set Up Database

1. Go to Supabase dashboard → SQL Editor
2. Copy contents of `supabase/schema.sql`
3. Paste and click **Run**

### 4. Start the App

```bash
npm run dev
```

## What You'll See

1. **Environment Check**: Verifies your API keys are set
2. **Server Starting**: Next.js compiles the app
3. **Ready**: "Ready in X seconds" message
4. **Access**: Open http://localhost:3000 in your browser

## Quick Test

1. Sign up at http://localhost:3000/signup
2. Go to dashboard - see usage meters
3. Try "Text Summary" feature
4. Check usage increments

## Troubleshooting

**"Environment variables missing"**
→ Create `.env.local` with your keys

**"Port 3000 in use"**
→ Kill the process or use: `PORT=3001 npm run dev`

**"Module not found"**
→ Run: `npm install`

**"Supabase connection error"**
→ Check your keys in `.env.local` are correct

## Need More Help?

- See `START_HERE.md` for overview
- See `QUICK_START.md` for detailed steps
- See `LOCAL_SETUP.md` for complete guide

---

**Ready? Run `npm run dev` now!** 🚀

