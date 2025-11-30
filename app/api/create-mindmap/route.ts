import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit, incrementUsage } from '@/lib/supabase-db';
import { generateWithLlama } from '@/lib/huggingface';

/**
 * Create mind map using Hugging Face API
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
    const usageCheck = await checkUsageLimit(authUser.id, 'mindmaps');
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

    const { text, topic } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const prompt = `Create a mind map structure from the following text. Format as a hierarchical tree with main topic, subtopics, and details. Use this format:
Main Topic: [topic]
  Subtopic 1:
    - Detail 1
    - Detail 2
  Subtopic 2:
    - Detail 1
    - Detail 2

Text: ${text.substring(0, 3000)}`;

    const response = await generateWithLlama(prompt);

    // Parse mind map structure
    const mindMap = parseMindMap(response, topic || 'Main Topic');

    // Increment usage after successful API call
    await incrementUsage(authUser.id, 'mindmaps');

    return NextResponse.json({
      success: true,
      mindMap,
      usage: {
        remaining: usageCheck.remaining - 1,
        limit: usageCheck.limit,
      },
    });
  } catch (error: any) {
    console.error('Create mind map error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create mind map' },
      { status: 500 }
    );
  }
}

function parseMindMap(text: string, mainTopic: string): any {
  const nodes: Array<{ id: string; label: string; level: number }> = [];
  const links: Array<{ source: string; target: string }> = [];
  
  const mainNodeId = '0';
  nodes.push({ id: mainNodeId, label: mainTopic, level: 0 });
  
  const lines = text.split('\n');
  let currentNodeId = mainNodeId;
  let nodeCounter = 1;
  let parentStack: string[] = [mainNodeId];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    const indent = line.length - trimmed.length;
    const level = Math.floor(indent / 2);
    
    // Extract label (remove markers like -, *, numbers, etc.)
    const label = trimmed.replace(/^[-*•]\s*/, '').replace(/^\d+\.\s*/, '').replace(/^[A-Za-z]+:\s*/, '').trim();
    
    if (!label) continue;
    
    // Adjust parent stack based on level
    while (parentStack.length > level + 1) {
      parentStack.pop();
    }
    
    const parentId = parentStack[parentStack.length - 1];
    const nodeId = nodeCounter.toString();
    nodeCounter++;
    
    nodes.push({ id: nodeId, label, level });
    links.push({ source: parentId, target: nodeId });
    
    parentStack.push(nodeId);
  }
  
  return { nodes, links };
}
