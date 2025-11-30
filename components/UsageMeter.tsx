'use client';

import { Progress } from './ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { AlertCircle, Zap } from 'lucide-react';
import Link from 'next/link';
import { Button } from './ui/button';

interface UsageMeterProps {
  feature: 'summaries' | 'youtube' | 'flashcards' | 'mindmaps' | 'diagrams';
  used: number;
  limit: number;
  plan: 'free' | 'paid';
}

const featureLabels: Record<string, string> = {
  summaries: 'Document/Text Summaries',
  youtube: 'YouTube Summaries',
  flashcards: 'Flashcards',
  mindmaps: 'Mind Maps',
  diagrams: 'Diagrams',
};

export function UsageMeter({ feature, used, limit, plan }: UsageMeterProps) {
  const percentage = plan === 'paid' ? 0 : (used / limit) * 100;
  const remaining = Math.max(0, limit - used);
  const isNearLimit = percentage >= 80;
  const isAtLimit = used >= limit;

  if (plan === 'paid') {
    return (
      <Card className="border-[#00E6A8]/30">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">{featureLabels[feature]}</CardTitle>
            <Zap className="w-4 h-4 text-[#00E6A8]" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[#A9B0B8]">Unlimited usage on Pro plan</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={isAtLimit ? "border-red-500/50" : isNearLimit ? "border-yellow-500/50" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{featureLabels[feature]}</CardTitle>
          {isAtLimit && <AlertCircle className="w-4 h-4 text-red-500" />}
        </div>
        <CardDescription className="text-xs">
          {used} / {limit} used this month
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Progress value={percentage} max={100} />
        {isAtLimit ? (
          <div className="space-y-2">
            <p className="text-sm text-red-400">Limit reached. Upgrade to continue.</p>
            <Link href="/profile">
              <Button size="sm" className="w-full">Upgrade to Pro</Button>
            </Link>
          </div>
        ) : isNearLimit ? (
          <p className="text-sm text-yellow-400">
            {remaining} remaining. Consider upgrading for unlimited access.
          </p>
        ) : (
          <p className="text-sm text-[#A9B0B8]">{remaining} remaining</p>
        )}
      </CardContent>
    </Card>
  );
}

