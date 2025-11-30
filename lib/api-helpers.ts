'use client';

import { createClientSupabase } from './supabase';

/**
 * Get authentication token from Supabase session
 * Use this helper to make authenticated API calls
 */
export async function getAuthToken(): Promise<string | null> {
  const supabase = createClientSupabase();
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

/**
 * Make an authenticated API request
 */
export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await getAuthToken();
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
}

