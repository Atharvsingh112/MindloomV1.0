import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/**
 * Sign out current user
 * 
 * Required environment variables:
 * - NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY
 * 
 * Add these to your .env.local file
 */
export async function GET() {
  try {
    // Sign out from Supabase
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Sign out error:', error);
      return NextResponse.json(
        { 
          success: false,
          error: error.message || 'Failed to sign out' 
        },
        { status: 500 }
      );
    }

    // Redirect to sign in page
    return NextResponse.redirect(new URL('/signin', process.env.NEXTAUTH_URL || 'http://localhost:3000'));
  } catch (error: any) {
    console.error('Sign out error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Failed to sign out' 
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    // Sign out from Supabase
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Sign out error:', error);
      return NextResponse.json(
        { 
          success: false,
          error: error.message || 'Failed to sign out' 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true,
      message: 'Signed out successfully' 
    });
  } catch (error: any) {
    console.error('Sign out error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Failed to sign out' 
      },
      { status: 500 }
    );
  }
}
