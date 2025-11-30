# Supabase Setup Guide for Mindloom

## Prerequisites

1. Create a Supabase account at [supabase.com](https://supabase.com)
2. Create a new project in Supabase
3. Note your project URL and anon key from Project Settings > API

## Step 1: Set Up Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Add your Supabase credentials to `.env`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Step 2: Create Database Tables

1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `supabase/schema.sql`
4. Run the SQL script

This will create:
- `users` table (extends Supabase Auth users)
- `usage` table (tracks feature usage per user)
- Row Level Security (RLS) policies
- Database triggers for automatic user creation

## Step 3: Configure Row Level Security

The SQL script automatically sets up RLS policies, but verify they're enabled:

1. Go to Authentication > Policies in Supabase dashboard
2. Ensure RLS is enabled for both `users` and `usage` tables
3. Policies should allow:
   - Users to read/update their own data
   - Users to insert/update their own usage records

## Step 4: Test Authentication

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/signup` and create a test account
3. Check Supabase dashboard > Authentication > Users to verify user was created
4. Check Supabase dashboard > Table Editor > users to verify user record was created

## Step 5: Verify Usage Tracking

1. Sign in to your app
2. Use any feature (e.g., summarize text)
3. Check Supabase dashboard > Table Editor > usage to verify usage was recorded

## Database Schema

### users table
- `id` (UUID, primary key, references auth.users)
- `email` (text, unique)
- `ispaid` (boolean, default false)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### usage table
- `id` (UUID, primary key)
- `user_id` (UUID, foreign key to users.id)
- `feature` (text: 'document_summary', 'youtube_summary', 'flashcards', 'mindmaps', 'diagrams')
- `count` (integer, default 0)
- `last_updated` (timestamp)
- Unique constraint on (user_id, feature)

## Free Tier Limits

- Document/Text Summaries: 5/month
- YouTube Summaries: 3/month
- Flashcards: 10/month
- Mind Maps: 5/month
- Diagrams: 5/month

## Paid Tier

Set `ispaid = true` in the `users` table to grant unlimited access. This will be automated when payment integration is added.

## Monthly Usage Reset

Usage is tracked per month. To reset usage monthly:

1. Set up a cron job or scheduled function
2. Call the `resetMonthlyUsage()` function on the first day of each month
3. Or use Supabase Edge Functions to schedule this automatically

## Troubleshooting

### "Invalid token" errors
- Check that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set correctly
- Verify the token is being sent in the Authorization header
- Check Supabase dashboard for authentication errors

### "User not found" errors
- Verify the database trigger `handle_new_user()` is created
- Check that RLS policies allow users to read their own data
- Verify the user exists in both `auth.users` and `public.users`

### Usage not incrementing
- Check RLS policies allow users to insert/update usage
- Verify the feature name matches exactly: 'document_summary', 'youtube_summary', etc.
- Check Supabase logs for database errors

### "Free tier limit reached" when user is paid
- Verify `ispaid = true` in the `users` table
- Check that the user ID matches between auth and users table

