import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { incrementUsage } from '@/lib/supabase-db';

/**
 * Increment usage counter for a feature after successful AI API call
 * 
 * Required environment variables:
 * - NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY
 */
export async function POST(request: NextRequest) {
  try {
    // Get authorization header
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    // Verify token and get user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !authUser) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { feature } = await request.json();

    if (!feature) {
      return NextResponse.json(
        { error: 'Feature is required' },
        { status: 400 }
      );
    }

    const validFeatures = ['document_summary', 'youtube_summary', 'flashcards', 'mindmaps', 'diagrams'];
    if (!validFeatures.includes(feature)) {
      return NextResponse.json(
        { error: 'Invalid feature' },
        { status: 400 }
      );
    }

    // Increment usage
    const success = await incrementUsage(authUser.id, feature as any, token);

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to increment usage' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Usage incremented successfully',
    });
  } catch (error: any) {
    console.error('Increment usage error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to increment usage' },
      { status: 500 }
    );
  }
}

