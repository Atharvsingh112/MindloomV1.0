'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, Brain } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph').then(mod => mod.ForceGraph2D), { ssr: false });

interface Node {
  id: string;
  label: string;
  level: number;
}

interface Link {
  source: string;
  target: string;
}

export default function MindMapPage() {
  const { user } = useStore();
  const [text, setText] = useState('');
  const [topic, setTopic] = useState('');
  const [mindMap, setMindMap] = useState<{ nodes: Node[]; links: Link[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState({ used: 0, limit: 5 });
  const graphRef = useRef<any>();

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter some text');
      return;
    }

    setLoading(true);
    setError('');
    setMindMap(null);

    try {
      const response = await fetch('/api/create-mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, topic: topic || undefined }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create mind map');
      }

      setMindMap(data.mindMap);
      setUsage({ used: data.usage.remaining, limit: data.usage.limit });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Mind Map Generator</h1>
        <p className="text-[#A9B0B8]">
          Create visual mind maps from your text content.
        </p>
      </div>

      {user && (
        <UsageMeter
          feature="mindmaps"
          used={usage.used}
          limit={usage.limit}
          plan={user.plan}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Input Text</CardTitle>
            <CardDescription>
              Enter the text you want to convert into a mind map
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Main Topic (optional)
              </label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter main topic..."
              />
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your text here..."
              className="min-h-[300px]"
            />
            <Button
              onClick={handleGenerate}
              disabled={!text.trim() || loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Generate Mind Map
                </>
              )}
            </Button>
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-sm text-red-400">
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mind Map Visualization</CardTitle>
            <CardDescription>
              Interactive mind map visualization
            </CardDescription>
          </CardHeader>
          <CardContent>
            {mindMap && mindMap.nodes.length > 0 ? (
              <div className="h-[500px] rounded-lg overflow-hidden bg-[#0A0B10]">
                <ForceGraph2D
                  ref={graphRef}
                  graphData={mindMap}
                  nodeLabel={(node: any) => node.label}
                  nodeColor={(node: any) => {
                    if (node.level === 0) return '#00E6A8';
                    if (node.level === 1) return '#4F5D75';
                    return '#A9B0B8';
                  }}
                  linkColor={() => '#4F5D75'}
                  nodeVal={(node: any) => {
                    if (node.level === 0) return 15;
                    if (node.level === 1) return 10;
                    return 5;
                  }}
                  linkWidth={2}
                  backgroundColor="#0A0B10"
                  textColor="#E6EEF3"
                  nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D) => {
                const label = node.label;
                const fontSize = node.level === 0 ? 14 : node.level === 1 ? 12 : 10;
                ctx.font = `${fontSize}px Inter`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = node.level === 0 ? '#00E6A8' : node.level === 1 ? '#E6EEF3' : '#A9B0B8';
                ctx.fillText(label, node.x, node.y);
              }}
                />
              </div>
            ) : (
              <div className="text-center py-12 text-[#A9B0B8] h-[500px] flex items-center justify-center">
                Enter text and generate mind map to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

