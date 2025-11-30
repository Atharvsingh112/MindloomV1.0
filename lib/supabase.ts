import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Add your Supabase URL and anon key to .env.local file:
// NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
// NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
//
// Get these from: https://app.supabase.com > Your Project > Settings > API

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️  Supabase URL and/or Anon Key are missing!');
  console.warn('   Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local');
  console.warn('   Get your keys from: https://app.supabase.com > Project Settings > API');
}

// Create Supabase client for server-side operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false, // We'll handle sessions manually
  },
});

// Create Supabase client for client-side operations
export function createClientSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  );
}

// Database types
export interface User {
  id: string;
  email: string;
  ispaid: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Usage {
  id: string;
  user_id: string;
  feature: 'document_summary' | 'youtube_summary' | 'flashcards' | 'mindmaps' | 'diagrams';
  count: number;
  last_updated: string;
}

