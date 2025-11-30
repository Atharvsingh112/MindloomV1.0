import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit, incrementUsage } from '@/lib/supabase-db';
import { generateWithMistral } from '@/lib/huggingface';

/**
 * Generate flashcards using Hugging Face API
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
    const usageCheck = await checkUsageLimit(authUser.id, 'flashcards');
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

    const { text, count = 5 } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const prompt = `Generate ${count} flashcards from the following text. Format each flashcard as:
Front: [question or term]
Back: [answer or definition]

Text: ${text.substring(0, 3000)}`;

    const response = await generateWithMistral(prompt);

    // Parse flashcards from response
    const flashcards = parseFlashcards(response);

    // Increment usage after successful API call
    await incrementUsage(authUser.id, 'flashcards');

    return NextResponse.json({
      success: true,
      flashcards,
      usage: {
        remaining: usageCheck.remaining - 1,
        limit: usageCheck.limit,
      },
    });
  } catch (error: any) {
    console.error('Generate flashcards error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate flashcards' },
      { status: 500 }
    );
  }
}

function parseFlashcards(text: string): Array<{ front: string; back: string }> {
  const flashcards: Array<{ front: string; back: string }> = [];
  const lines = text.split('\n');
  
  let currentFront = '';
  let currentBack = '';
  
  for (const line of lines) {
    if (line.toLowerCase().includes('front:') || line.toLowerCase().startsWith('q:')) {
      if (currentFront && currentBack) {
        flashcards.push({ front: currentFront.trim(), back: currentBack.trim() });
      }
      currentFront = line.replace(/^(front:|q:)\s*/i, '').trim();
      currentBack = '';
    } else if (line.toLowerCase().includes('back:') || line.toLowerCase().startsWith('a:')) {
      currentBack = line.replace(/^(back:|a:)\s*/i, '').trim();
    } else if (currentFront && !currentBack) {
      currentFront += ' ' + line.trim();
    } else if (currentBack) {
      currentBack += ' ' + line.trim();
    }
  }
  
  if (currentFront && currentBack) {
    flashcards.push({ front: currentFront.trim(), back: currentBack.trim() });
  }
  
  // If parsing failed, create simple flashcards
  if (flashcards.length === 0) {
    const sections = text.split(/\n\n+/);
    for (let i = 0; i < Math.min(sections.length, 5); i++) {
      const section = sections[i].trim();
      if (section.length > 20) {
        const parts = section.split(/[:?]/);
        if (parts.length >= 2) {
          flashcards.push({
            front: parts[0].trim(),
            back: parts.slice(1).join(':').trim(),
          });
        } else {
          flashcards.push({
            front: `Question ${i + 1}`,
            back: section,
          });
        }
      }
    }
  }
  
  return flashcards;
}
