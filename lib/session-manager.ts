'use client';

import { createClientSupabase } from './supabase';
import { useStore } from '@/store/useStore';

/**
 * Session Manager
 * Handles Supabase session persistence and user state synchronization
 */

/**
 * Initialize session from Supabase
 * Call this on app load to restore user session
 */
export async function initializeSession() {
  const supabase = createClientSupabase();
  const store = useStore.getState();
  
  try {
    // Get current session
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error || !session) {
      return null;
    }

    // Get user profile
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id, email, ispaid')
      .eq('id', session.user.id)
      .single();

    if (profileError || !userProfile) {
      return null;
    }

    // Update store
    store.setUser({
      id: userProfile.id,
      email: userProfile.email,
      ispaid: userProfileispaid,
    });

    return {
      session,
      user: userProfile,
    };
  } catch (error) {
    console.error('Error initializing session:', error);
    return null;
  }
}

/**
 * Set session after signup/signin
 */
export async function setSession(accessToken: string, refreshToken: string) {
  const supabase = createClientSupabase();
  const store = useStore.getState();
  
  try {
    // Set session in Supabase client
    const { data: { session }, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error || !session) {
      throw new Error('Failed to set session');
    }

    // Get user profile
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id, email, ispaid')
      .eq('id', session.user.id)
      .single();

    if (profileError || !userProfile) {
      throw new Error('Failed to get user profile');
    }

    // Update store
    store.setUser({
      id: userProfile.id,
      email: userProfile.email,
      ispaid: userProfileispaid,
    });

    return {
      session,
      user: userProfile,
    };
  } catch (error) {
    console.error('Error setting session:', error);
    throw error;
  }
}

/**
 * Exchange email confirmation code (magic link) for a session
 * Call on pages where the user is redirected after confirming email
 */
export async function exchangeEmailConfirmationCode() {
  const supabase = createClientSupabase();
  const store = useStore.getState();

  try {
    // Attempt to exchange the current URL params for a session
    const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
    if (error || !data?.session) {
      return null;
    }

    // Fetch user profile aligned with RLS
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id, email, ispaid')
      .eq('id', data.session.user.id)
      .single();

    if (profileError || !userProfile) {
      return null;
    }

    store.setUser({
      id: userProfile.id,
      email: userProfile.email,
      ispaid: userProfileispaid,
    });

    return { session: data.session, user: userProfile };
  } catch (error) {
    console.error('Error exchanging confirmation code:', error);
    return null;
  }
}
