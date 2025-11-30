'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  FileText, 
  Type, 
  Video, 
  CreditCard, 
  HelpCircle, 
  Brain,
  Network,
  Timer,
  Search,
  ArrowRight,
  Zap,
  User,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UsageMeter } from '@/components/UsageMeter';
import { useStore } from '@/store/useStore';
import { getCurrentUser } from '@/lib/auth-helpers';

interface Usage {
  document_summary: number;
  youtube_summary: number;
  flashcards: number;
  mindmaps: number;
  diagrams: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser, confirmationSuccess, setConfirmationSuccess } = useStore();
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showBanner, setShowBanner] = useState(false);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check if user is in store (from signup/signin)
        if (user) {
          setCheckingAuth(false);
          await fetchUsage();
          return;
        }

        // If not in store, check Supabase session
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          // Not authenticated, redirect to sign in
          router.push('/signin?redirect=/dashboard');
          return;
        }
        
        // Update store with current user
        setUser(currentUser);
        setCheckingAuth(false);
        
        // Fetch usage data
        await fetchUsage();
      } catch (error) {
        console.error('Auth check error:', error);
        // If user exists in store, continue anyway
        if (user) {
          setCheckingAuth(false);
          await fetchUsage();
        } else {
          router.push('/signin?redirect=/dashboard');
        }
      }
    };

    checkAuth();
  }, [router, setUser, user]);

  // Handle confirmation success banner lifecycle
  useEffect(() => {
    if (confirmationSuccess) {
      setShowBanner(true);
      const t = setTimeout(() => {
        setShowBanner(false);
        setConfirmationSuccess(false);
      }, 4000);
      return () => clearTimeout(t);
    }
  }, [confirmationSuccess, setConfirmationSuccess]);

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

  const tools = [
    { href: '/summarize/document', icon: FileText, label: 'Document Summary', color: 'text-blue-400' },
    { href: '/summarize/text', icon: Type, label: 'Text Summary', color: 'text-green-400' },
    { href: '/summarize/youtube', icon: Video, label: 'YouTube Summary', color: 'text-red-400' },
    { href: '/flashcards', icon: CreditCard, label: 'Flashcards', color: 'text-purple-400' },
    { href: '/quiz', icon: HelpCircle, label: 'Quiz Generator', color: 'text-yellow-400' },
    { href: '/mindmap', icon: Brain, label: 'Mind Maps', color: 'text-pink-400' },
    { href: '/diagram', icon: Network, label: 'Diagrams', color: 'text-cyan-400' },
    { href: '/pomodoro', icon: Timer, label: 'Pomodoro Timer', color: 'text-orange-400' },
    { href: '/search', icon: Search, label: 'Knowledge Search', color: 'text-indigo-400' },
  ];

  // Show loading state while checking authentication
  if (checkingAuth || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#00E6A8] mx-auto mb-4" />
          <p className="text-[#A9B0B8]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // If no user, show nothing (redirect will happen)
  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8">
      {showBanner && (
        <div className="rounded-md bg-[#22C55E] text-white p-3 animate-fade-in">
          <p>Your email is confirmed. Welcome! Redirected to dashboard.</p>
        </div>
      )}
      {/* Welcome Section with User Info */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
            Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}!
          </h1>
          <p className="text-[#A9B0B8]">
            Choose a tool below to get started with your studies.
          </p>
        </div>
        
        {/* User Info Card */}
        <Card className="border-[#4F5D75]/30">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#00E6A8]/20 flex items-center justify-center">
                <User className="w-5 h-5 text-[#00E6A8]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#E6EEF3]">{user.email}</p>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-[#A9B0B8] capitalize">
                    {user.ispaid ? 'Pro Plan' : 'Free Plan'}
                  </p>
                  {user.ispaid && <Zap className="w-3 h-3 text-[#00E6A8]" />}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Meters */}
      {!user.ispaid && usage && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Usage This Month</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <UsageMeter
              feature="summaries"
              used={usage.document_summary}
              limit={5}
              plan="free"
            />
            <UsageMeter
              feature="youtube"
              used={usage.youtube_summary}
              limit={3}
              plan="free"
            />
            <UsageMeter
              feature="flashcards"
              used={usage.flashcards}
              limit={10}
              plan="free"
            />
          </div>
        </div>
      )}

      {user.ispaid && (
        <Card className="border-[#00E6A8]/30 bg-gradient-to-br from-[#00E6A8]/10 to-transparent">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-[#00E6A8]" />
              <div>
                <h3 className="font-semibold">Pro Plan Active</h3>
                <p className="text-sm text-[#A9B0B8]">Unlimited access to all features</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tools Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.href} href={tool.href}>
                <Card className="card-hover cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Icon className={`w-8 h-8 ${tool.color}`} />
                      <ArrowRight className="w-5 h-5 text-[#A9B0B8]" />
                    </div>
                    <CardTitle className="mt-4">{tool.label}</CardTitle>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Upgrade CTA for Free Users */}
      {!user.ispaid && (
        <Card className="border-[#00E6A8]/50 bg-gradient-to-r from-[#00E6A8]/10 to-transparent">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">Upgrade to Pro</h3>
                <p className="text-[#A9B0B8]">
                  Get unlimited access to all features for just $9.99/month
                </p>
              </div>
              <Link href="/profile">
                <Button>Upgrade Now</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
