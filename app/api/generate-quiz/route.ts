import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit, incrementUsage } from '@/lib/supabase-db';
import { generateWithMistral } from '@/lib/huggingface';

/**
 * Generate quiz using Hugging Face API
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

    // Check usage limit (using flashcards limit for quiz)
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

    const { text, count = 5, type = 'multiple-choice' } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const prompt = type === 'multiple-choice'
      ? `Generate ${count} multiple-choice questions from the following text. Format each question as:
Question: [question]
A) [option A]
B) [option B]
C) [option C]
D) [option D]
Correct Answer: [A, B, C, or D]

Text: ${text.substring(0, 3000)}`
      : `Generate ${count} short-answer questions from the following text. Format each question as:
Question: [question]
Answer: [answer]

Text: ${text.substring(0, 3000)}`;

    const response = await generateWithMistral(prompt);

    // Parse quiz questions from response
    const questions = parseQuizQuestions(response, type);

    // Increment usage after successful API call
    await incrementUsage(authUser.id, 'flashcards');

    return NextResponse.json({
      success: true,
      questions,
      usage: {
        remaining: usageCheck.remaining - 1,
        limit: usageCheck.limit,
      },
    });
  } catch (error: any) {
    console.error('Generate quiz error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate quiz' },
      { status: 500 }
    );
  }
}

function parseQuizQuestions(text: string, type: string): Array<any> {
  const questions: Array<any> = [];
  
  if (type === 'multiple-choice') {
    const questionBlocks = text.split(/Question\s*\d*:/i);
    
    for (const block of questionBlocks.slice(1)) {
      const lines = block.split('\n').filter(l => l.trim());
      const questionText = lines[0]?.trim();
      
      if (!questionText) continue;
      
      const options: Record<string, string> = {};
      let correctAnswer = '';
      
      for (const line of lines.slice(1)) {
        if (/^[A-D]\)/.test(line)) {
          const match = line.match(/^([A-D])\)\s*(.+)/);
          if (match) {
            options[match[1]] = match[2].trim();
          }
        } else if (line.toLowerCase().includes('correct answer:')) {
          correctAnswer = line.replace(/correct answer:\s*/i, '').trim().toUpperCase();
        }
      }
      
      if (Object.keys(options).length >= 2) {
        questions.push({
          question: questionText,
          options,
          correctAnswer: correctAnswer || Object.keys(options)[0],
          type: 'multiple-choice',
        });
      }
    }
  } else {
    const questionBlocks = text.split(/Question\s*\d*:/i);
    
    for (const block of questionBlocks.slice(1)) {
      const lines = block.split('\n').filter(l => l.trim());
      const questionText = lines[0]?.trim();
      
      let answer = '';
      for (const line of lines.slice(1)) {
        if (line.toLowerCase().includes('answer:')) {
          answer = line.replace(/answer:\s*/i, '').trim();
          break;
        }
      }
      
      if (questionText && answer) {
        questions.push({
          question: questionText,
          answer,
          type: 'short-answer',
        });
      }
    }
  }
  
  return questions;
}
