# 🔧 Troubleshooting Guide

## Sign In Errors

### "Invalid email or password"
**Possible causes:**
1. **Account doesn't exist** - You need to sign up first
2. **Wrong password** - Check if Caps Lock is on
3. **Email typo** - Verify the email address

**Solution:**
- Try signing up first at `/signup`
- Use "Forgot Password" if available
- Check browser console for detailed error messages

### "User profile not found"
**Possible causes:**
1. **Database trigger not set up** - The `handle_new_user()` trigger might be missing
2. **RLS policies blocking access** - Row Level Security might be too restrictive

**Solution:**
1. Go to Supabase dashboard → SQL Editor
2. Run the SQL from `supabase/schema.sql` again
3. Verify the trigger exists:
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

### "Failed to sign in" (Generic Error)
**Check:**
1. **Supabase connection** - Visit `/api/auth/test-connection` to verify
2. **Environment variables** - Ensure `.env.local` has correct keys
3. **Browser console** - Check for JavaScript errors
4. **Network tab** - Check the actual API response

### Common Issues

#### 1. Supabase Keys Not Set
**Error:** "Supabase URL and/or Anon Key are missing"

**Fix:**
- Check `.env.local` exists
- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set
- Restart the dev server after changing `.env.local`

#### 2. Database Schema Not Set Up
**Error:** "relation 'users' does not exist"

**Fix:**
- Run `supabase/schema.sql` in Supabase SQL Editor
- Verify tables exist: `users` and `usage`

#### 3. RLS Policies Too Restrictive
**Error:** "new row violates row-level security policy"

**Fix:**
- Check RLS policies in Supabase dashboard
- Ensure policies allow users to read/insert their own data
- Verify policies match the ones in `schema.sql`

#### 4. Email Confirmation Required
**Error:** "Email not confirmed"

**Fix:**
- Check Supabase Auth settings
- Disable "Confirm email" in Auth settings for development
- Or check your email for confirmation link

## Testing Sign In

### Step 1: Create Account First
1. Go to `/signup`
2. Enter email and password
3. Complete signup

### Step 2: Sign In
1. Go to `/signin`
2. Use the same email/password
3. Check browser console if it fails

### Step 3: Check Database
1. Go to Supabase dashboard
2. Check `auth.users` table - your user should be there
3. Check `public.users` table - profile should be there

## Debug Endpoints

### Test Supabase Connection
```
GET /api/auth/test-connection
```

### Check Environment Variables
```bash
npm run check-env
```

## Still Having Issues?

1. **Check browser console** - Look for JavaScript errors
2. **Check network tab** - See the actual API response
3. **Check server logs** - Look in terminal for error messages
4. **Verify Supabase dashboard** - Check if user exists in Auth

## Quick Fixes

### Clear Browser Storage
```javascript
// In browser console:
localStorage.clear();
sessionStorage.clear();
```

### Reset Database (Development Only)
```sql
-- In Supabase SQL Editor:
TRUNCATE TABLE public.users CASCADE;
TRUNCATE TABLE public.usage CASCADE;
```

### Restart Server
```bash
# Kill server
lsof -ti:3000 | xargs kill -9

# Restart
npm run dev
```

