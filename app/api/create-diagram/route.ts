import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkUsageLimit, incrementUsage } from '@/lib/supabase-db';
import { generateWithLlama } from '@/lib/huggingface';

/**
 * Create diagram using Hugging Face API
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
    const usageCheck = await checkUsageLimit(authUser.id, 'diagrams');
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

    const { text, diagramType = 'flowchart' } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const prompt = `Create a ${diagramType} diagram structure from the following text. Format as nodes and connections:
Node 1: [name] -> Node 2: [name]
Node 2 -> Node 3: [name]
etc.

Text: ${text.substring(0, 3000)}`;

    const response = await generateWithLlama(prompt);

    // Parse diagram structure
    const diagram = parseDiagram(response, diagramType);

    // Increment usage after successful API call
    await incrementUsage(authUser.id, 'diagrams');

    return NextResponse.json({
      success: true,
      diagram,
      usage: {
        remaining: usageCheck.remaining - 1,
        limit: usageCheck.limit,
      },
    });
  } catch (error: any) {
    console.error('Create diagram error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create diagram' },
      { status: 500 }
    );
  }
}

function parseDiagram(text: string, diagramType: string): any {
  const nodes: Array<{ id: string; label: string }> = [];
  const links: Array<{ source: string; target: string }> = [];
  
  const nodeMap = new Map<string, string>();
  let nodeCounter = 0;
  
  const lines = text.split('\n');
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Parse connections like "Node 1 -> Node 2" or "A: [name] -> B: [name]"
    const connectionMatch = trimmed.match(/(\w+)(?::\s*([^->]+))?\s*->\s*(\w+)(?::\s*([^->]+))?/);
    if (connectionMatch) {
      const [, sourceId, sourceLabel, targetId, targetLabel] = connectionMatch;
      
      if (!nodeMap.has(sourceId)) {
        const nodeId = nodeCounter.toString();
        nodeCounter++;
        nodeMap.set(sourceId, nodeId);
        nodes.push({ id: nodeId, label: sourceLabel || sourceId });
      }
      
      if (!nodeMap.has(targetId)) {
        const nodeId = nodeCounter.toString();
        nodeCounter++;
        nodeMap.set(targetId, nodeId);
        nodes.push({ id: nodeId, label: targetLabel || targetId });
      }
      
      links.push({
        source: nodeMap.get(sourceId)!,
        target: nodeMap.get(targetId)!,
      });
    } else {
      // Try to parse as "Node: [name]"
      const nodeMatch = trimmed.match(/(\w+):\s*(.+)/);
      if (nodeMatch) {
        const [, nodeId, label] = nodeMatch;
        if (!nodeMap.has(nodeId)) {
          const id = nodeCounter.toString();
          nodeCounter++;
          nodeMap.set(nodeId, id);
          nodes.push({ id, label });
        }
      }
    }
  }
  
  // If no nodes found, create simple structure
  if (nodes.length === 0) {
    const words = text.split(/\s+/).filter(w => w.length > 3).slice(0, 10);
    words.forEach((word, idx) => {
      nodes.push({ id: idx.toString(), label: word });
      if (idx > 0) {
        links.push({ source: (idx - 1).toString(), target: idx.toString() });
      }
    });
  }
  
  return { nodes, links, type: diagramType };
}
