import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit, incrementUsage } from '@/lib/supabase-db';
import { summarizeText, transcribeAudio } from '@/lib/huggingface';
import { extractYoutubeAudio } from '@/utils/extractYoutubeAudio';
import fs from 'fs';

/**
 * Summarize YouTube video using Hugging Face API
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
    const usageCheck = await checkUsageLimit(authUser.id, 'youtube_summary');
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

    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'YouTube URL is required' },
        { status: 400 }
      );
    }

    // Extract audio from YouTube
    const audioPath = await extractYoutubeAudio(url);

    try {
      // Read audio file
      const audioBuffer = fs.readFileSync(audioPath);
      const arrayBuffer = audioBuffer.buffer.slice(
        audioBuffer.byteOffset,
        audioBuffer.byteOffset + audioBuffer.byteLength
      );

      // Transcribe audio using Whisper
      const transcript = await transcribeAudio(arrayBuffer);

      // Summarize transcript
      const maxLength = 5000;
      const truncatedTranscript = transcript.substring(0, maxLength);
      const summary = await summarizeText(truncatedTranscript);

      // Increment usage after successful API call
      await incrementUsage(authUser.id, 'youtube_summary');

      // Clean up audio file
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }

      return NextResponse.json({
        success: true,
        summary,
        transcript: transcript.substring(0, 1000) + '...', // Return first 1000 chars of transcript
        usage: {
          remaining: usageCheck.remaining - 1,
          limit: usageCheck.limit,
        },
      });
    } catch (error) {
      // Clean up audio file on error
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
      throw error;
    }
  } catch (error: any) {
    console.error('Summarize YouTube error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to summarize YouTube video' },
      { status: 500 }
    );
  }
}
