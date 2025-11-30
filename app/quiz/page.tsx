'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Loader2, HelpCircle, CheckCircle2, XCircle } from 'lucide-react';

interface Question {
  question: string;
  options?: Record<string, string>;
  correctAnswer?: string;
  answer?: string;
  type: 'multiple-choice' | 'short-answer';
}

export default function QuizPage() {
  const { user } = useStore();
  const [text, setText] = useState('');
  const [count, setCount] = useState(5);
  const [quizType, setQuizType] = useState<'multiple-choice' | 'short-answer'>('multiple-choice');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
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
    setQuestions([]);
    setAnswers({});
    setShowResults(false);

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, count, type: quizType }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate quiz');
      }

      setQuestions(data.questions || []);
      setUsage({ used: data.usage.remaining, limit: data.usage.limit });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionIndex: number, answer: string) => {
    setAnswers({ ...answers, [questionIndex]: answer });
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (q.type === 'multiple-choice' && answers[idx] === q.correctAnswer) {
        correct++;
      }
    });
    return { correct, total: questions.length };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Quiz Generator</h1>
        <p className="text-[#A9B0B8]">
          Generate quizzes from your text content to test your knowledge.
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
              Enter the text you want to convert into quiz questions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your text here..."
              className="min-h-[200px]"
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Number of questions: {count}
                </label>
                <Input
                  type="number"
                  min="1"
                  max="20"
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value) || 5)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Quiz Type</label>
                <select
                  value={quizType}
                  onChange={(e) => setQuizType(e.target.value as any)}
                  className="w-full h-10 rounded-lg border border-[#4F5D75] bg-[#0A0B10] px-3 text-sm"
                >
                  <option value="multiple-choice">Multiple Choice</option>
                  <option value="short-answer">Short Answer</option>
                </select>
              </div>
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
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Generate Quiz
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
            <CardTitle>Quiz Questions</CardTitle>
            <CardDescription>
              {questions.length > 0
                ? `${questions.length} questions generated`
                : 'Generated questions will appear here'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {questions.length > 0 ? (
              <div className="space-y-6">
                {questions.map((q, idx) => (
                  <div key={idx} className="space-y-3 p-4 bg-[#0A0B10] rounded-lg">
                    <p className="font-medium text-[#E6EEF3]">
                      {idx + 1}. {q.question}
                    </p>
                    {q.type === 'multiple-choice' && q.options ? (
                      <div className="space-y-2">
                        {Object.entries(q.options).map(([key, value]) => (
                          <label
                            key={key}
                            className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                              showResults
                                ? answers[idx] === key
                                  ? key === q.correctAnswer
                                    ? 'bg-green-500/20 border border-green-500'
                                    : 'bg-red-500/20 border border-red-500'
                                  : key === q.correctAnswer
                                  ? 'bg-green-500/20 border border-green-500'
                                  : 'bg-[#11141A] border border-[#4F5D75]'
                                : answers[idx] === key
                                ? 'bg-[#00E6A8]/20 border border-[#00E6A8]'
                                : 'bg-[#11141A] border border-[#4F5D75] hover:border-[#00E6A8]/50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${idx}`}
                              value={key}
                              checked={answers[idx] === key}
                              onChange={() => handleAnswer(idx, key)}
                              disabled={showResults}
                              className="text-[#00E6A8]"
                            />
                            <span className="text-sm text-[#E6EEF3]">
                              {key}) {value}
                            </span>
                            {showResults && key === q.correctAnswer && (
                              <CheckCircle2 className="w-4 h-4 text-green-400 ml-auto" />
                            )}
                            {showResults && answers[idx] === key && key !== q.correctAnswer && (
                              <XCircle className="w-4 h-4 text-red-400 ml-auto" />
                            )}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div>
                        <Textarea
                          value={answers[idx] || ''}
                          onChange={(e) => handleAnswer(idx, e.target.value)}
                          placeholder="Enter your answer..."
                          disabled={showResults}
                          className="min-h-[80px]"
                        />
                        {showResults && q.answer && (
                          <div className="mt-2 p-2 bg-[#00E6A8]/10 rounded text-sm">
                            <p className="text-[#A9B0B8]">Correct answer:</p>
                            <p className="text-[#E6EEF3]">{q.answer}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowResults(!showResults)}
                    className="flex-1"
                  >
                    {showResults ? 'Hide Results' : 'Show Results'}
                  </Button>
                  {showResults && (
                    <div className="px-4 py-2 bg-[#00E6A8]/20 rounded-lg">
                      <p className="text-sm font-medium">
                        Score: {calculateScore().correct} / {calculateScore().total}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-[#A9B0B8]">
                Enter text and generate quiz to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

