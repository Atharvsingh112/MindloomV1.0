'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, Video, Youtube } from 'lucide-react';

export default function YouTubeSummarizerPage() {
  const { user } = useStore();
  const [url, setUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState({ used: 0, limit: 3 });

  const handleSummarize = async () => {
    if (!url.trim()) {
      setError('Please enter a YouTube URL');
      return;
    }

    // Basic URL validation
    if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
      setError('Please enter a valid YouTube URL');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');
    setTranscript('');

    try {
      const { authenticatedFetch } = await import('@/lib/api-helpers');
      const response = await authenticatedFetch('/api/summarize-youtube', {
        method: 'POST',
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to summarize YouTube video');
      }

      setSummary(data.summary);
      setTranscript(data.transcript || '');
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
        <h1 className="text-3xl font-heading font-bold mb-2">YouTube Summarizer</h1>
        <p className="text-[#A9B0B8]">
          Enter a YouTube video URL to get an AI-powered summary of the content.
        </p>
      </div>

      {user && (
        <UsageMeter
          feature="youtube"
          used={usage.used}
          limit={usage.limit}
          plan={user.plan}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>YouTube Video URL</CardTitle>
          <CardDescription>
            Paste the YouTube video URL you want to summarize
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full"
              />
            </div>
            <Button
              onClick={handleSummarize}
              disabled={!url.trim() || loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Youtube className="w-4 h-4 mr-2" />
                  Summarize
                </>
              )}
            </Button>
          </div>
          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-sm text-red-400">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
              <CardDescription>AI-generated summary of the video</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none">
                <p className="text-[#E6EEF3] whitespace-pre-wrap">{summary}</p>
              </div>
            </CardContent>
          </Card>

          {transcript && (
            <Card>
              <CardHeader>
                <CardTitle>Transcript Preview</CardTitle>
                <CardDescription>First 1000 characters of the transcript</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="prose prose-invert max-w-none">
                  <p className="text-[#A9B0B8] text-sm whitespace-pre-wrap">{transcript}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

