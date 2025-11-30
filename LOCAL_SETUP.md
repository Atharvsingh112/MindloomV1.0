# 🖥️ Local Development Setup

Complete guide for running Mindloom on your laptop.

## One-Command Start

After initial setup, you can start the app with:

```bash
npm run dev
```

Or use the startup scripts:
- **macOS/Linux**: `./start.sh`
- **Windows**: `start.bat`

## Initial Setup (One Time)

### 1. Install Dependencies

```bash
npm install
```

### 2. Get API Keys

#### Supabase
1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to **Settings** > **API**
4. Copy:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

#### Hugging Face
1. Sign up at [huggingface.co](https://huggingface.co)
2. Go to **Settings** > **Access Tokens**
3. Create a new token with **Read** permission
4. Copy the token

### 3. Set Up Database

1. In Supabase dashboard, open **SQL Editor**
2. Copy contents of `supabase/schema.sql`
3. Paste and click **Run**
4. Verify tables are created:
   - `users` table
   - `usage` table

### 4. Configure Environment

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
HF_API_KEY=your-huggingface-api-key-here
```

**Important**: 
- Use `.env.local` (not `.env`)
- Never commit `.env.local` to git
- Restart server after changing environment variables

## Starting the Server

### Automatic Check

The dev server automatically checks environment variables:

```bash
npm run dev
```

If keys are missing, you'll see helpful error messages.

### Skip Environment Check

If you want to start without checking:

```bash
npm run dev:skip-check
```

### Manual Environment Check

Check your environment setup anytime:

```bash
npm run check-env
```

## Accessing the App

Once the server starts, open:

**http://localhost:3000**

You should see:
- Landing page with sign up/sign in options
- After signing in, dashboard with usage meters
- All features accessible from sidebar

## Testing the Integration

### 1. Create Account
- Go to `/signup`
- Enter email and password
- Verify account created in Supabase dashboard

### 2. Check Usage Tracking
- Go to `/dashboard`
- See usage meters showing 0/5, 0/3, etc.
- Use a feature (e.g., summarize text)
- Refresh dashboard - usage should increment

### 3. Test Free Tier Limits
- Use 5 document summaries
- Try 6th summary - should see "Free tier limit reached"
- Check Supabase `usage` table to verify counts

### 4. Test Paid Tier
- In Supabase dashboard, edit `users` table
- Set `ispaid = true` for your user
- Refresh app - should see "Pro Plan Active"
- Limits should be bypassed

## Development Workflow

### Hot Reload
- Code changes automatically refresh browser
- No need to restart server
- Exception: `.env.local` changes require restart

### Environment Variables
- Use `NEXT_PUBLIC_*` prefix for client-side variables
- Server-side variables don't need prefix
- Restart server after changing `.env.local`

### Database Changes
- View data in Supabase dashboard
- Use SQL Editor for queries
- RLS policies enforce user-only access

## Troubleshooting

### Server Won't Start

**Port 3000 in use:**
```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9  # macOS/Linux
# Or use different port
PORT=3001 npm run dev
```

**Missing dependencies:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Supabase Connection Issues

**"Invalid API key":**
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Check for extra spaces or quotes
- Ensure using anon key (not service role key)

**"User not found":**
- Verify database schema is set up
- Check `handle_new_user()` trigger exists
- Verify RLS policies are enabled

### Usage Not Tracking

**Usage not incrementing:**
- Check Supabase `usage` table
- Verify RLS policies allow inserts
- Check browser console for errors
- Verify user is authenticated

**Wrong usage counts:**
- Check `last_updated` timestamp
- Verify feature names match exactly
- Check for multiple usage records

### Hugging Face API Errors

**"HF_API_KEY is not set":**
- Verify `HF_API_KEY` in `.env.local`
- Restart server after adding key
- Check key has read permissions

**"Model not found":**
- Some models require accepting terms
- Visit model page on Hugging Face
- Accept terms if prompted

## File Structure

```
Mindloom V1.0/
├── .env.local              # Your API keys (not in git)
├── app/                    # Next.js pages and API routes
├── components/             # React components
├── lib/                    # Utilities (Supabase, helpers)
├── supabase/
│   └── schema.sql         # Database schema
├── start.sh                # macOS/Linux startup script
├── start.bat               # Windows startup script
├── check-env.js            # Environment checker
└── package.json           # Dependencies
```

## Next Steps

- Customize UI in `app/` and `components/`
- Add features in API routes
- Configure payment integration
- Deploy to production (see `SETUP.md`)

## Support

If you encounter issues:
1. Run `npm run check-env` to verify configuration
2. Check browser console for errors
3. Check terminal for server errors
4. Verify Supabase dashboard for data
5. Review `QUICK_START.md` for common issues

Happy coding! 🚀

