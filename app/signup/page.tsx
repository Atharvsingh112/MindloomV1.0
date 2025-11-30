'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/store/useStore';
import { isValidEmail, validatePassword, storeSessionToken } from '@/lib/auth-helpers';
import { Loader2, Mail, Lock, CheckCircle2 } from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const { setUser } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    // Client-side validation
    if (!email || !password || !confirmPassword) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    // Email validation
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    // Password match validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Password strength validation
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.error || 'Password does not meet requirements');
      setLoading(false);
      return;
    }

    try {
      // Call signup API route
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Sign up failed');
      }

      // Set up Supabase session on client side for automatic login
      if (data.session?.access_token && data.session?.refresh_token) {
        try {
          const { setSession } = await import('@/lib/session-manager');
          await setSession(data.session.access_token, data.session.refresh_token);
          // Session is now set, user is logged in
        } catch (sessionError) {
          console.error('Error setting session:', sessionError);
          // Fallback: Store user in store manually
          setUser({
            id: data.user.id,
            email: data.user.email,
            ispaid: data.userispaid,
          });
          // Store session token as backup
          if (data.session.access_token) {
            storeSessionToken(data.session.access_token);
          }
        }
      } else {
        // No session returned (email confirmation might be required)
        // Still store user data in Zustand (persists to localStorage)
        setUser({
          id: data.user.id,
          email: data.user.email,
          ispaid: data.userispaid,
        });
        
        // Show message about email confirmation if needed
        if (!data.session) {
          setSuccess(true); // Show success message for email confirmation
          setLoading(false);
          return;
        }
      }

      // User data is now stored in Zustand (which persists to localStorage)
      // Session is set in Supabase client
      setSuccess(true);
      
      // Only redirect to dashboard if a session is returned (i.e., email confirmation is not required or already done)
      if (data.session) {
        router.push('/dashboard');
        router.refresh(); // Refresh to ensure dashboard loads with new user
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during sign up');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B10] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-heading font-bold text-center">
            Create Account
          </CardTitle>
          <CardDescription className="text-center">
            Sign up to start using Mindloom
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-sm text-red-400 animate-fade-in">
                {error}
              </div>
            )}
            
            {success && (
              <div className="p-4 bg-[#22C55E] text-white rounded-lg animate-fade-in">
                <CheckCircle2 className="w-5 h-5 mr-2" />
                <span className="font-semibold">Account created! Check your inbox to confirm your email.</span>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                className="w-full"
              />
              <p className="text-xs text-[#A9B0B8]">
                Must be at least 8 characters with uppercase, lowercase, and number
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                className="w-full"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || success}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : success ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Account Created!
                </>
              ) : (
                'Sign Up'
              )}
            </Button>

            <p className="text-center text-sm text-[#A9B0B8]">
              Already have an account?{' '}
              <Link href="/signin" className="text-[#00E6A8] hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
