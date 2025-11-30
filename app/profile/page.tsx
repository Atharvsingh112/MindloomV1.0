'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { Zap, CreditCard, User } from 'lucide-react';
import Link from 'next/link';

interface Usage {
  summaries: number;
  youtube: number;
  flashcards: number;
  mindmaps: number;
  diagrams: number;
}

export default function ProfilePage() {
  const { user, setUser } = useStore();
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsage();
  }, []);

  const fetchUsage = async () => {
    try {
      const { authenticatedFetch } = await import('@/lib/api-helpers');
      const response = await authenticatedFetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setUsage({
          document_summary: data.usage.document_summary || 0,
          youtube_summary: data.usage.youtube_summary || 0,
          flashcards: data.usage.flashcards || 0,
          mindmaps: data.usage.mindmaps || 0,
          diagrams: data.usage.diagrams || 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch usage:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async () => {
    // TODO: Integrate with Stripe checkout
    // For now, this is a placeholder
    alert('Stripe integration coming soon! In production, this would redirect to Stripe checkout.');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-[#A9B0B8]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Profile & Settings</h1>
        <p className="text-[#A9B0B8]">
          Manage your account, subscription, and usage.
        </p>
      </div>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <User className="w-6 h-6 text-[#00E6A8]" />
            <CardTitle>Account Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <p className="text-sm text-[#A9B0B8]">Email</p>
            <p className="text-[#E6EEF3]">{user?.email || 'Not logged in'}</p>
          </div>
          <div>
            <p className="text-sm text-[#A9B0B8]">Plan</p>
            <div className="flex items-center gap-2">
              <p className="text-[#E6EEF3] capitalize">{user?.plan || 'free'}</p>
              {user?.plan === 'paid' && (
                <Zap className="w-4 h-4 text-[#00E6A8]" />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-[#00E6A8]" />
            <CardTitle>Subscription</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {user?.plan === 'paid' ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#00E6A8]/10 border border-[#00E6A8]/30 rounded-lg">
                <p className="font-semibold text-[#E6EEF3] mb-1">Pro Plan Active</p>
                <p className="text-sm text-[#A9B0B8]">
                  You have unlimited access to all features.
                </p>
              </div>
              <Button variant="outline" className="w-full">
                Manage Subscription
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-[#11141A] border border-[#4F5D75]/30 rounded-lg">
                <p className="font-semibold text-[#E6EEF3] mb-1">Free Plan</p>
                <p className="text-sm text-[#A9B0B8] mb-4">
                  Upgrade to Pro for unlimited access to all features.
                </p>
                <ul className="space-y-2 text-sm text-[#A9B0B8] mb-4">
                  <li>✓ Unlimited summaries</li>
                  <li>✓ Unlimited YouTube summaries</li>
                  <li>✓ Unlimited flashcards</li>
                  <li>✓ All premium features</li>
                </ul>
                <p className="text-2xl font-bold text-[#E6EEF3] mb-4">
                  $9.99<span className="text-sm text-[#A9B0B8]">/month</span>
                </p>
              </div>
              <Button onClick={handleUpgrade} className="w-full">
                <Zap className="w-4 h-4 mr-2" />
                Upgrade to Pro
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage Statistics */}
      {usage && (
        <Card>
          <CardHeader>
            <CardTitle>Usage Statistics</CardTitle>
            <CardDescription>
              Your usage for the current month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <UsageMeter
                feature="summaries"
                used={usage.document_summary}
                limit={5}
                plan={user?ispaid ? 'paid' : 'free'}
              />
              <UsageMeter
                feature="youtube"
                used={usage.youtube_summary}
                limit={3}
                plan={user?ispaid ? 'paid' : 'free'}
              />
              <UsageMeter
                feature="flashcards"
                used={usage.flashcards}
                limit={10}
                plan={user?ispaid ? 'paid' : 'free'}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

