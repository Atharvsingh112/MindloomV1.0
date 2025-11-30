import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getUser, bootstrapUsageRows } from '@/lib/supabase-db';

/**
 * Sign up a new user using Supabase Auth
 * 
 * Flow:
 * 1. Create user in Supabase Auth (email/password)
 * 2. On success, insert row into users table with id = auth user id
 * 3. Return user data and session
 * 
 * Required environment variables:
 * - NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY
 * 
 * Add these to your .env.local file
 */
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Email and password are required' 
        },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Please enter a valid email address' 
        },
        { status: 400 }
      );
    }

    // Password validation
    if (password.length < 8) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Password must be at least 8 characters long' 
        },
        { status: 400 }
      );
    }

    // Step 1: Create user in Supabase Auth
    // Note: If email confirmation is disabled, session will be returned immediately
    // If email confirmation is enabled, session will be null and user needs to confirm email first
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${request.nextUrl.origin}/dashboard`,
        data: {
          email, // Store email in user metadata
        },
      },
    });

    // If Auth creation fails, return error (don't create users table row)
    if (authError) {
      console.error('Supabase Auth signup error:', authError);
      
      // Handle specific error cases
      if (authError.message.includes('already registered')) {
        return NextResponse.json(
          { 
            success: false,
            error: 'An account with this email already exists. Please sign in instead.' 
          },
          { status: 400 }
        );
      }
      
      return NextResponse.json(
        { 
          success: false,
          error: authError.message || 'Failed to create account. Please try again.' 
        },
        { status: 400 }
      );
    }

    // Verify user was created
    if (!authData.user) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Failed to create user account' 
        },
        { status: 500 }
      );
    }

    // Wait for DB trigger to create user row
    await new Promise(resolve => setTimeout(resolve, 500));
    // Read user profile (do not create or upsert)
    const user = await getUser(authData.user.id, authData.session?.access_token);

    // If user row is missing, log error but do not attempt to create
    if (!user) {
      console.error('User row missing after signup. Check DB trigger and RLS policies.');
    }

    // Ensure usage rows exist if session is present
    try {
      await bootstrapUsageRows(authData.user.id, authData.session?.access_token);
    } catch (e) {
      console.warn('bootstrapUsageRows on signup warning:', e);
    }

    // Return success response with user data and session
    return NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: email,
        ispaid: user?.ispaid || false,
      },
      session: authData.session,
      message: 'Account created successfully!',
    });
  } catch (error: any) {
    console.error('Sign up error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'An unexpected error occurred. Please try again.' 
      },
      { status: 500 }
    );
  }
}
