'use client';

import { useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { initializeSession, exchangeEmailConfirmationCode } from '@/lib/session-manager';

/**
 * Session Provider Component
 * Initializes user session on app load and handles authentication state
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, setUser, setConfirmationSuccess } = useStore();

  useEffect(() => {
    const initSession = async () => {
      // Skip session check on auth pages
      if (pathname === '/signin' || pathname === '/signup' || pathname === '/') {
        return;
      }

      // If user is already in store, skip
      if (user) {
        return;
      }

      // If arriving from email confirmation, exchange code for session
      try {
        const hasCode = !!searchParams?.get('code') || !!searchParams?.get('token_hash') || searchParams?.get('type') === 'email' || searchParams?.get('type') === 'signup';
        if (hasCode) {
          const result = await exchangeEmailConfirmationCode();
          if (result) {
            setUser({ id: result.user.id, email: result.user.email, ispaid: result.userispaid });
            setConfirmationSuccess(true);
            // Clean the URL to remove auth params
            router.replace('/dashboard');
            return;
          }
        }
      } catch (e) {
        // If exchange fails, continue to normal session init
        console.warn('Email confirmation exchange failed:', e);
      }

      // Try to initialize session from Supabase
      const sessionData = await initializeSession();
      
      if (sessionData) {
        // Session restored, user is logged in
        setUser({
          id: sessionData.user.id,
          email: sessionData.user.email,
          ispaid: sessionData.userispaid,
        });
      } else if (pathname?.startsWith('/dashboard') || pathname?.startsWith('/profile')) {
        // Protected route but no session, redirect to signin
        router.push('/signin?redirect=' + encodeURIComponent(pathname));
      }
    };

    initSession();
  }, [pathname, user, setUser, router, searchParams, setConfirmationSuccess]);

  return <>{children}</>;
}
