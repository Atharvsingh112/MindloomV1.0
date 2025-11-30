# 🚨 URGENT FIX: RLS Policy Error

## The Problem

You're seeing this error:
```
new row violates row-level security policy for table "users"
```

This happens because the Row Level Security (RLS) policy is blocking inserts into the `users` table.

## Quick Fix (2 minutes)

### Step 1: Open Supabase Dashboard
1. Go to https://app.supabase.com
2. Select your project
3. Click **SQL Editor** in the left sidebar

### Step 2: Run This SQL

Copy and paste this entire SQL script into the SQL Editor:

```sql
-- Fix RLS Policies for users table
-- This allows users to insert their own profile during signup

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;

-- Recreate policies with INSERT permission
CREATE POLICY "Users can view own profile"
  ON public.users
  FOR SELECT
  USING (auth.uid() = id);

-- IMPORTANT: Allow users to insert their own profile during signup
CREATE POLICY "Users can insert own profile"
  ON public.users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
```

### Step 3: Click "Run"

Click the **Run** button (or press Cmd/Ctrl + Enter)

### Step 4: Verify

You should see: "Success. No rows returned"

## Test It

1. Go back to your app: http://localhost:3000
2. Try signing up again
3. It should work now!

## What This Does

- **SELECT policy**: Users can only read their own profile
- **INSERT policy**: Users can create their own profile (NEW - this was missing!)
- **UPDATE policy**: Users can update their own profile

## Alternative: Use the Fix File

You can also run the SQL from `supabase/fix-rls.sql` file in your project.

---

**After running this fix, signup and signin should work perfectly!** ✅

