import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit, incrementUsage } from '@/lib/supabase-db';
import { summarizeText } from '@/lib/huggingface';

/**
 * Summarize document using Hugging Face API
 * Checks usage limits before processing
 * 
 * Required environment variables:
 * - NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY
 * - HF_API_KEY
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

    // Check usage limit
    const usageCheck = await checkUsageLimit(authUser.id, 'document_summary');
    if (!usageCheck.allowed) {
      return NextResponse.json(
        { 
          error: 'Free tier limit reached. Upgrade to paid plan for unlimited access.',
          limitReached: true,
          remaining: usageCheck.remaining,
          limit: usageCheck.limit,
        },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Read file content
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const text = buffer.toString('utf-8');

    // Limit text length for API
    const maxLength = 5000;
    const truncatedText = text.substring(0, maxLength);

    // Call Hugging Face API
    const summary = await summarizeText(truncatedText);

    // Increment usage after successful API call
    await incrementUsage(authUser.id, 'document_summary');

    return NextResponse.json({
      success: true,
      summary,
      usage: {
        remaining: usageCheck.remaining - 1,
        limit: usageCheck.limit,
      },
    });
  } catch (error: any) {
    console.error('Summarize document error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to summarize document' },
      { status: 500 }
    );
  }
}
