'use client';

import { useState, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, Network } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph').then(mod => mod.ForceGraph2D), { ssr: false });

interface Node {
  id: string;
  label: string;
}

interface Link {
  source: string;
  target: string;
}

export default function DiagramPage() {
  const { user } = useStore();
  const [text, setText] = useState('');
  const [diagramType, setDiagramType] = useState('flowchart');
  const [diagram, setDiagram] = useState<{ nodes: Node[]; links: Link[]; type: string } | null>(null);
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
    setDiagram(null);

    try {
      const response = await fetch('/api/create-diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, diagramType }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create diagram');
      }

      setDiagram(data.diagram);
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
        <h1 className="text-3xl font-heading font-bold mb-2">Diagram Generator</h1>
        <p className="text-[#A9B0B8]">
          Create visual diagrams from your text content.
        </p>
      </div>

      {user && (
        <UsageMeter
          feature="diagrams"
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
              Enter the text you want to convert into a diagram
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Diagram Type</label>
              <select
                value={diagramType}
                onChange={(e) => setDiagramType(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#4F5D75] bg-[#0A0B10] px-3 text-sm text-[#E6EEF3]"
              >
                <option value="flowchart">Flowchart</option>
                <option value="network">Network Diagram</option>
                <option value="hierarchy">Hierarchy</option>
                <option value="process">Process Flow</option>
              </select>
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
                  <Network className="w-4 h-4 mr-2" />
                  Generate Diagram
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
            <CardTitle>Diagram Visualization</CardTitle>
            <CardDescription>
              Interactive diagram visualization
            </CardDescription>
          </CardHeader>
          <CardContent>
            {diagram && diagram.nodes.length > 0 ? (
              <div className="h-[500px] rounded-lg overflow-hidden bg-[#0A0B10]">
                <ForceGraph2D
                  ref={graphRef}
                  graphData={diagram}
                  nodeLabel={(node: any) => node.label}
                  nodeColor={() => '#00E6A8'}
                  linkColor={() => '#4F5D75'}
                  nodeVal={10}
                  linkWidth={2}
                  backgroundColor="#0A0B10"
                  textColor="#E6EEF3"
                  nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D) => {
                    const label = node.label;
                    const fontSize = 12;
                    ctx.font = `${fontSize}px Inter`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = '#E6EEF3';
                    ctx.fillText(label, node.x, node.y);
                  }}
                />
              </div>
            ) : (
              <div className="text-center py-12 text-[#A9B0B8] h-[500px] flex items-center justify-center">
                Enter text and generate diagram to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

