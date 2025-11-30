'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, CreditCard, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Flashcard {
  front: string;
  back: string;
}

export default function FlashcardsPage() {
  const { user } = useStore();
  const [text, setText] = useState('');
  const [count, setCount] = useState(5);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState({ used: 0, limit: 10 });

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter some text');
      return;
    }

    setLoading(true);
    setError('');
    setFlashcards([]);
    setCurrentIndex(0);
    setIsFlipped(false);

    try {
      const { authenticatedFetch } = await import('@/lib/api-helpers');
      const response = await authenticatedFetch('/api/generate-flashcards', {
        method: 'POST',
        body: JSON.stringify({ text, count }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate flashcards');
      }

      setFlashcards(data.flashcards || []);
      setUsage({ used: data.usage.remaining, limit: data.usage.limit });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Flashcard Generator</h1>
        <p className="text-[#A9B0B8]">
          Generate interactive flashcards from your text content.
        </p>
      </div>

      {user && (
        <UsageMeter
          feature="flashcards"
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
              Enter the text you want to convert into flashcards
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your text here..."
              className="min-h-[200px]"
            />
            <div>
              <label className="text-sm font-medium mb-2 block">
                Number of flashcards: {count}
              </label>
              <Input
                type="number"
                min="1"
                max="20"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 5)}
              />
            </div>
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
                  <CreditCard className="w-4 h-4 mr-2" />
                  Generate Flashcards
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
            <CardTitle>Flashcards</CardTitle>
            <CardDescription>
              {flashcards.length > 0
                ? `Card ${currentIndex + 1} of ${flashcards.length}`
                : 'Generated flashcards will appear here'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {flashcards.length > 0 ? (
              <div className="space-y-4">
                <div className="relative h-[300px] perspective-1000">
                  <motion.div
                    className="absolute inset-0 preserve-3d"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.6 }}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div
                      className="absolute inset-0 backface-hidden rounded-lg border-2 border-[#4F5D75] bg-[#0A0B10] p-6 flex items-center justify-center cursor-pointer"
                      onClick={() => setIsFlipped(!isFlipped)}
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <p className="text-lg text-center text-[#E6EEF3]">
                        {flashcards[currentIndex].front}
                      </p>
                    </div>
                    <div
                      className="absolute inset-0 backface-hidden rounded-lg border-2 border-[#00E6A8] bg-[#00E6A8]/10 p-6 flex items-center justify-center cursor-pointer rotate-y-180"
                      onClick={() => setIsFlipped(!isFlipped)}
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      <p className="text-lg text-center text-[#E6EEF3]">
                        {flashcards[currentIndex].back}
                      </p>
                    </div>
                  </motion.div>
                </div>
                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={prevCard}>
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>
                  <Button variant="outline" onClick={() => setIsFlipped(!isFlipped)}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Flip
                  </Button>
                  <Button variant="outline" onClick={nextCard}>
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-[#A9B0B8]">
                Enter text and generate flashcards to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

