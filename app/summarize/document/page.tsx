'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, FileText } from 'lucide-react';

export default function DocumentSummarizerPage() {
  const { user } = useStore();
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState({ used: 0, limit: 5 });

  const handleSummarize = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');

    try {
      const { getAuthToken } = await import('@/lib/api-helpers');
      const token = await getAuthToken();
      
      if (!token) {
        setError('Please sign in to use this feature');
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/summarize-document', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to summarize document');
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
        <h1 className="text-3xl font-heading font-bold mb-2">Document Summarizer</h1>
        <p className="text-[#A9B0B8]">
          Upload a document and get an AI-powered summary instantly.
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
            <CardTitle>Upload Document</CardTitle>
            <CardDescription>
              Supported formats: PDF, TXT, DOC, DOCX (Max 10MB)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUpload
              onFileSelect={setFile}
              accept=".pdf,.txt,.doc,.docx"
              maxSize={10 * 1024 * 1024}
            />
            <Button
              onClick={handleSummarize}
              disabled={!file || loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Summarizing...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Summarize Document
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
            <CardDescription>AI-generated summary of your document</CardDescription>
          </CardHeader>
          <CardContent>
            {summary ? (
              <div className="prose prose-invert max-w-none">
                <p className="text-[#E6EEF3] whitespace-pre-wrap">{summary}</p>
              </div>
            ) : (
              <div className="text-center py-12 text-[#A9B0B8]">
                Upload a document and click "Summarize Document" to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

