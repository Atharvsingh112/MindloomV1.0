import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getUser, bootstrapUsageRows } from '@/lib/supabase-db';

/**
 * Sign in user using Supabase Auth
 * 
 * Flow:
 * 1. Authenticate user via Supabase Auth signInWithPassword
 * 2. Get user profile from users table
 * 3. Return session token and user info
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

    // Step 1: Authenticate user via Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // Handle authentication errors
    if (authError) {
      console.error('Supabase Auth signin error:', {
        message: authError.message,
        status: authError.status,
        name: authError.name,
      });
      
      // Provide user-friendly error messages
      const errorMessage = authError.message || '';
      
      if (errorMessage.includes('Invalid login credentials') || 
          errorMessage.includes('invalid_credentials') ||
          errorMessage.includes('Invalid email or password')) {
        return NextResponse.json(
          { 
            success: false,
            error: 'Invalid email or password. Please check your credentials and try again.' 
          },
          { status: 401 }
        );
      }
      
      if (errorMessage.includes('Email not confirmed') || 
          errorMessage.includes('email_not_confirmed')) {
        return NextResponse.json(
          { 
            success: false,
            error: 'Please verify your email address before signing in. Check your inbox for a confirmation email.' 
          },
          { status: 401 }
        );
      }
      
      // Return the actual error message for debugging
      return NextResponse.json(
        { 
          success: false,
          error: errorMessage || 'Failed to sign in. Please try again.',
          debug: process.env.NODE_ENV === 'development' ? {
            status: authError.status,
            name: authError.name,
          } : undefined,
        },
        { status: 401 }
      );
    }

    // Verify user was authenticated
    if (!authData.user) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Authentication failed. Please try again.' 
        },
        { status: 500 }
      );
    }

    // Step 2: Get user profile from public.users table
    const user = await getUser(authData.user.id, authData.session?.access_token);

    // If user profile doesn't exist, log error but do not attempt to create
    if (!user) {
      console.warn('User profile not found after signin. Check DB trigger and RLS policies.');
      return NextResponse.json(
        { 
          success: false,
          error: 'User profile not found. Please contact support.' 
        },
        { status: 500 }
      );
    }

    // Ensure usage rows exist for existing user
    await bootstrapUsageRows(user.id, authData.session?.access_token);

    // Return success response with user data and session
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        ispaid: user.ispaid,
      },
      session: authData.session,
      message: 'Signed in successfully!',
    });
  } catch (error: any) {
    console.error('Sign in error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'An unexpected error occurred. Please try again.' 
      },
      { status: 500 }
    );
  }
}
