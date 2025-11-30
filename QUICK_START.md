# 🚀 Mindloom Quick Start Guide

Get Mindloom running on your laptop in 5 minutes!

## Prerequisites

- Node.js 18+ installed ([Download](https://nodejs.org/))
- A Supabase account ([Sign up free](https://supabase.com))
- A Hugging Face account ([Sign up free](https://huggingface.co))

## Step 1: Get Your API Keys

### Supabase Keys
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project (or use existing)
3. Go to **Project Settings** > **API**
4. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

### Hugging Face Key
1. Go to [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Create a new token with **Read** permissions
3. Copy the token

## Step 2: Set Up Database

1. In Supabase dashboard, go to **SQL Editor**
2. Open `supabase/schema.sql` from this project
3. Copy and paste the entire SQL script
4. Click **Run** to create tables and policies

## Step 3: Configure Environment

1. Copy `.env.local` (or create it if it doesn't exist)
2. Add your keys:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
HF_API_KEY=your-huggingface-api-key-here
```

## Step 4: Start the App

### Option A: Using Startup Script (Recommended)

**macOS/Linux:**
```bash
chmod +x start.sh
./start.sh
```

**Windows:**
```cmd
start.bat
```

### Option 5: Manual Start

```bash
# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

## Step 5: Access the App

Open your browser and go to:
**http://localhost:3000**

## Step 6: Test the App

1. **Sign Up**: Create a new account at `/signup`
2. **Dashboard**: View your usage limits at `/dashboard`
3. **Test Features**: Try summarizing text or generating flashcards
4. **Check Usage**: Verify usage increments in your profile

## Troubleshooting

### "Supabase URL/Key missing" warning
- Make sure `.env.local` exists in the project root
- Verify keys are correct (no extra spaces)
- Restart the dev server after changing `.env.local`

### "User not found" errors
- Make sure you ran the SQL schema in Supabase
- Check that the database trigger `handle_new_user()` exists
- Verify RLS policies are enabled

### "Free tier limit reached" immediately
- Check the `users` table in Supabase - verify `ispaid = false`
- Verify usage is being tracked in the `usage` table

### Port 3000 already in use
```bash
# Kill process on port 3000 (macOS/Linux)
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

## Development Tips

- **Hot Reload**: Changes to code automatically refresh the browser
- **Environment Variables**: Changes to `.env.local` require server restart
- **Database Changes**: Use Supabase dashboard to view/modify data
- **Logs**: Check browser console and terminal for errors

## Next Steps

- Read `SUPABASE_SETUP.md` for detailed Supabase configuration
- Read `SETUP.md` for deployment instructions
- Customize features in the `app/` directory
- Add payment integration (see `README.md`)

## Support

If you encounter issues:
1. Check browser console for errors
2. Check terminal output for server errors
3. Verify all API keys are correct
4. Ensure database schema is set up correctly

Happy coding! 🎉

