'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, Type } from 'lucide-react';

export default function TextSummarizerPage() {
  const { user } = useStore();
  const [text, setText] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState({ used: 0, limit: 5 });

  const handleSummarize = async () => {
    if (!text.trim()) {
      setError('Please enter some text to summarize');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');

    try {
      const { authenticatedFetch } = await import('@/lib/api-helpers');
      const response = await authenticatedFetch('/api/summarize-text', {
        method: 'POST',
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to summarize text');
      }

      setSummary(data.summary);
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
        <h1 className="text-3xl font-heading font-bold mb-2">Text Summarizer</h1>
        <p className="text-[#A9B0B8]">
          Paste your text and get an AI-powered summary instantly.
        </p>
      </div>

      {user && (
        <UsageMeter
          feature="summaries"
          used={usage.used}
          limit={usage.limit}
          plan={user.plan}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Enter Text</CardTitle>
            <CardDescription>
              Paste or type the text you want to summarize
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your text here..."
              className="min-h-[300px]"
            />
            <Button
              onClick={handleSummarize}
              disabled={!text.trim() || loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Summarizing...
                </>
              ) : (
                <>
                  <Type className="w-4 h-4 mr-2" />
                  Summarize Text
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
            <CardTitle>Summary</CardTitle>
            <CardDescription>AI-generated summary of your text</CardDescription>
          </CardHeader>
          <CardContent>
            {summary ? (
              <div className="prose prose-invert max-w-none">
                <p className="text-[#E6EEF3] whitespace-pre-wrap">{summary}</p>
              </div>
            ) : (
              <div className="text-center py-12 text-[#A9B0B8]">
                Enter text and click "Summarize Text" to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

