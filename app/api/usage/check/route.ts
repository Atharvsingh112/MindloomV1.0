import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit } from '@/lib/supabase-db';

/**
 * Check usage limit for a specific feature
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

    // Check usage limit
    const usageCheck = await checkUsageLimit(authUser.id, feature, token);

    return NextResponse.json({
      allowed: usageCheck.allowed,
      remaining: usageCheck.remaining,
      limit: usageCheck.limit,
    });
  } catch (error: any) {
    console.error('Check usage error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to check usage' },
      { status: 500 }
    );
  }
}

