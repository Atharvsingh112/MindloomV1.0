# 🔐 Authentication System Documentation

Complete guide to the Mindloom signup and signin system using Supabase Auth.

## Overview

The authentication system uses:
- **Supabase Auth** for user authentication (email/password)
- **Supabase Database** `users` table for profile data (ispaid flag, etc.)
- **Next.js API Routes** for backend authentication
- **Client-side helpers** for session management

## Architecture

### Flow Diagram

```
Signup:
User → Frontend Form → /api/auth/signup → Supabase Auth (create user)
                                    ↓
                            users table (insert row with id = auth user id)
                                    ↓
                            Return session + user data

Signin:
User → Frontend Form → /api/auth/signin → Supabase Auth (authenticate)
                                    ↓
                            users table (get user profile)
                                    ↓
                            Return session + user data
```

## API Routes

### POST `/api/auth/signup`

**Purpose**: Create new user account

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    ispaid: false
  },
  "session": {
    "access_token": "token-here",
    "refresh_token": "refresh-token-here"
  },
  "message": "Account created successfully!"
}
```

**Error Response** (400/500):
```json
{
  "success": false,
  "error": "Error message here"
}
```

**Process**:
1. Validates email and password
2. Creates user in Supabase Auth
3. If Auth succeeds, inserts row in `users` table
4. Returns user data and session token

**Error Handling**:
- If Auth creation fails → returns error (no users table insert)
- If users table insert fails → logs error but still returns success (Auth user exists)

### POST `/api/auth/signin`

**Purpose**: Authenticate existing user

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    ispaid: false
  },
  "session": {
    "access_token": "token-here",
    "refresh_token": "refresh-token-here"
  },
  "message": "Signed in successfully!"
}
```

**Error Response** (401):
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

**Process**:
1. Validates email and password
2. Authenticates via Supabase Auth
3. Gets user profile from `users` table
4. If profile missing, creates it automatically
5. Returns user data and session token

### GET/POST `/api/auth/signout`

**Purpose**: Sign out current user

**Success Response** (200):
```json
{
  "success": true,
  "message": "Signed out successfully"
}
```

## Frontend Pages

### `/signup`

**Features**:
- Email and password input fields
- Password confirmation field
- Client-side validation (email format, password strength)
- Real-time error display
- Success message with auto-redirect
- Session token storage

**Validation Rules**:
- Email must be valid format
- Password must be at least 8 characters
- Password must contain uppercase, lowercase, and number
- Passwords must match

### `/signin`

**Features**:
- Email and password input fields
- Session check on page load (redirects if already logged in)
- Error display for invalid credentials
- Redirect support (`?redirect=/path`)
- Session token storage

**Auto-redirect**:
- If user is already authenticated → redirects to dashboard
- After successful signin → redirects to dashboard or specified redirect URL

### `/dashboard`

**Features**:
- Authentication check on load
- Displays user email and plan status
- Shows usage meters for free tier users
- Shows "Pro Plan Active" for paid users
- Quick access to all features
- Redirects to signin if not authenticated

## Client-Side Helpers

### `lib/auth-helpers.ts`

**Functions**:

- `getCurrentSession()` - Get current Supabase session
- `getCurrentUser()` - Get authenticated user with profile data
- `storeSessionToken(token)` - Store token in localStorage
- `getSessionToken()` - Get stored token
- `clearSessionToken()` - Clear stored token
- `isValidEmail(email)` - Validate email format
- `validatePassword(password)` - Validate password strength

## Database Schema

### `users` Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  ispaid BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Key Points**:
- `id` matches Supabase Auth user ID
- `ispaid` flag for subscription status
- Automatic creation via database trigger (see `supabase/schema.sql`)

## Environment Variables

Required in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Note**: Only anon key is needed (no service role key required)

## Error Messages

### Signup Errors

- "Email and password are required"
- "Please enter a valid email address"
- "Password must be at least 8 characters long"
- "An account with this email already exists. Please sign in instead."
- "Failed to create account. Please try again."

### Signin Errors

- "Email and password are required"
- "Please enter a valid email address"
- "Invalid email or password. Please check your credentials and try again."
- "Please verify your email address before signing in."
- "Failed to sign in. Please try again."

## Security Features

1. **Password Validation**: Enforces strong passwords
2. **Email Validation**: Validates email format
3. **Session Management**: Secure token storage
4. **RLS Policies**: Row Level Security in Supabase
5. **Error Messages**: Don't reveal if email exists (security best practice)
6. **Auto-redirect**: Prevents access to protected routes without auth

## Testing Checklist

- [ ] Sign up with valid email/password
- [ ] Sign up with invalid email (should show error)
- [ ] Sign up with weak password (should show error)
- [ ] Sign up with existing email (should show error)
- [ ] Sign in with correct credentials
- [ ] Sign in with wrong password (should show error)
- [ ] Sign in with non-existent email (should show error)
- [ ] Sign out clears session
- [ ] Dashboard requires authentication
- [ ] User profile shows correct ispaid status
- [ ] Usage data loads correctly

## Troubleshooting

### "User profile not found" after signup
- Check database trigger `handle_new_user()` exists
- Verify RLS policies allow inserts
- Check Supabase logs for errors

### Signin fails with "User profile not found"
- System automatically creates profile if missing
- Check Supabase dashboard for user record
- Verify user ID matches between auth.users and users table

### Session not persisting
- Check localStorage for `sb-access-token`
- Verify token is stored after signin
- Check browser console for errors

### "Invalid token" errors
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Check token hasn't expired
- Ensure token is sent in Authorization header

## Next Steps

- Add email verification flow
- Add password reset functionality
- Add social login (Google, GitHub)
- Add two-factor authentication
- Add session refresh mechanism

