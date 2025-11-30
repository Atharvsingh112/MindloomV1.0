'use client';

import { createClientSupabase } from './supabase';

/**
 * Client-side authentication helpers
 * Manages Supabase Auth sessions and user state
 * 
 * Environment variables required:
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY
 */

export interface AuthUser {
  id: string;
  email: string;
  ispaid: boolean;
}

/**
 * Get current session from Supabase
 */
export async function getCurrentSession() {
  const supabase = createClientSupabase();
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }
  
  return session;
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabase = createClientSupabase();
  
  // Get auth user
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !authUser) {
    return null;
  }
  
  // Get user profile from users table
  try {
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id, email, ispaid')
      .eq('id', authUser.id)
      .single();
    
    if (profileError || !userProfile) {
      console.error('Error fetching user profile:', profileError);
      return null;
    }
    
    return {
      id: userProfile.id,
      email: userProfile.email,
      ispaid: userProfileispaid,
    };
  } catch (error) {
    console.error('Error in getCurrentUser:', error);
    return null;
  }
}

/**
 * Store session token in localStorage (for API calls)
 */
export function storeSessionToken(accessToken: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('sb-access-token', accessToken);
  }
}

/**
 * Get session token from localStorage
 */
export function getSessionToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('sb-access-token');
  }
  return null;
}

/**
 * Clear session token
 */
export function clearSessionToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('sb-access-token');
  }
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter' };
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter' };
  }
  
  if (!/(?=.*\d)/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number' };
  }
  
  return { valid: true };
}

