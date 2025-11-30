# 🎯 START HERE - Mindloom Local Setup

## Quick Start (3 Steps)

### 1. Get Your API Keys

**Supabase:**
- Go to https://app.supabase.com
- Create/select project → Settings → API
- Copy: Project URL and anon key

**Hugging Face:**
- Go to https://huggingface.co/settings/tokens
- Create token → Copy token

### 2. Set Up Database

1. In Supabase dashboard → SQL Editor
2. Open `supabase/schema.sql` from this project
3. Copy entire SQL script → Paste → Run

### 3. Start the App

**Option A: One Command (Recommended)**
```bash
npm run dev
```

**Option B: Startup Script**
- macOS/Linux: `./start.sh`
- Windows: `start.bat`

The app will be at: **http://localhost:3000**

## First Time Setup

If you haven't installed dependencies yet:

```bash
npm install
```

Then create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
HF_API_KEY=your-huggingface-api-key-here
```

## What Happens When You Run `npm run dev`

1. ✅ Checks environment variables
2. ✅ Starts Next.js dev server
3. ✅ Enables hot reload
4. ✅ Serves app on http://localhost:3000

## Testing Checklist

- [ ] Sign up a new account
- [ ] View dashboard with usage meters
- [ ] Test text summarization
- [ ] Verify usage increments
- [ ] Test free tier limit (use 5 summaries)
- [ ] Check Supabase dashboard for data

## Need Help?

- **Quick Start**: See `QUICK_START.md`
- **Detailed Setup**: See `LOCAL_SETUP.md`
- **Supabase Config**: See `SUPABASE_SETUP.md`
- **Troubleshooting**: Check terminal and browser console

## Important Files

- `.env.local` - Your API keys (create this!)
- `supabase/schema.sql` - Database setup (run in Supabase)
- `start.sh` / `start.bat` - Startup scripts
- `check-env.js` - Environment checker

---

**Ready? Run `npm run dev` and open http://localhost:3000** 🚀

