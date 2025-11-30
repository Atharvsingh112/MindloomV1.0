import { createClient } from '@supabase/supabase-js';
import { User, Usage } from './supabase';

function getSupabaseWithToken(accessToken?: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
  if (accessToken) {
    return createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}

/**
 * Get user by ID from Supabase
 */
export async function getUser(userId: string, accessToken?: string): Promise<User | null> {
  const supabase = getSupabaseWithToken(accessToken);
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as User;
}

/**
 * Get user by email from Supabase
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const supabase = getSupabaseWithToken();
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !data) {
    return null;
  }

  return data as User;
}

// Logging for where manual user creation used to happen
export function logUserCreationAttempt(userId: string, email: string) {
  console.warn(`User creation attempted for id=${userId}, email=${email}. Manual creation is disabled. Check DB trigger and RLS policies if user row is missing.`);
}

/**
 * Get usage for a specific user and feature
 * Now uses accessToken for RLS
 */
export async function getUserUsage(
  userId: string,
  feature: Usage['feature'],
  accessToken?: string
): Promise<number> {
  const supabase = getSupabaseWithToken(accessToken);

  // Get current month's usage
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('usage')
    .select('count')
    .eq('user_id', userId)
    .eq('feature', feature)
    .gte('last_updated', startOfMonth.toISOString())
    .order('last_updated', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    // No usage record found, return 0
    return 0;
  }

  return data.count || 0;
}

/**
 * Increment usage for a user and feature
 */
export async function incrementUsage(
  userId: string,
  feature: Usage['feature'],
  accessToken?: string
): Promise<boolean> {
  // Get current usage
  const currentCount = await getUserUsage(userId, feature, accessToken);
  const newCount = currentCount + 1;
  const supabase = getSupabaseWithToken(accessToken);
  const { error } = await supabase
    .from('usage')
    .upsert({
      user_id: userId,
      feature,
      count: newCount,
      last_updated: new Date().toISOString(),
    }, {
      onConflict: 'user_id,feature',
    });
  if (error) {
    console.error('Error incrementing usage:', error);
    return false;
  }
  return true;
}

/**
 * Check if user has reached free-tier limit for a feature
 */
export async function checkUsageLimit(
  userId: string,
  feature: Usage['feature'],
  accessToken?: string
): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  // Get user to check if they're on paid plan
  const user = await getUser(userId, accessToken);
  if (!user) {
    return { allowed: false, remaining: 0, limit: 0 };
  }
  // Paid users have unlimited access
  if ((user as any).ispaid) {
    return { allowed: true, remaining: Infinity, limit: Infinity };
  }
  // Free tier limits
  const limits: Record<Usage['feature'], number> = {
    document_summary: 5,
    youtube_summary: 3,
    flashcards: 10,
    mindmaps: 5,
    diagrams: 5,
  };
  const limit = limits[feature] || 0;
  const used = await getUserUsage(userId, feature, accessToken);
  const remaining = Math.max(0, limit - used);
  return {
    allowed: remaining > 0,
    remaining,
    limit,
  };
}

/**
 * Get all usage stats for a user
 */
export async function getAllUserUsage(userId: string, accessToken?: string): Promise<{
  document_summary: number;
  youtube_summary: number;
  flashcards: number;
  mindmaps: number;
  diagrams: number;
}> {
  const features: Usage['feature'][] = [
    'document_summary',
    'youtube_summary',
    'flashcards',
    'mindmaps',
    'diagrams',
  ];
  const usage: Record<string, number> = {};
  for (const feature of features) {
    usage[feature] = await getUserUsage(userId, feature, accessToken);
  }
  return {
    document_summary: usage.document_summary || 0,
    youtube_summary: usage.youtube_summary || 0,
    flashcards: usage.flashcards || 0,
    mindmaps: usage.mindmaps || 0,
    diagrams: usage.diagrams || 0,
  };
}

/**
 * Reset monthly usage (call via cron job on first day of month)
 */
export async function resetMonthlyUsage(): Promise<void> {
  const supabase = getSupabaseWithToken();

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // Delete all usage records from previous months
  const { error } = await supabase
    .from('usage')
    .delete()
    .lt('last_updated', startOfMonth.toISOString());

  if (error) {
    console.error('Error resetting monthly usage:', error);
  }
}

/**
 * Ensure usage rows exist for all features for a given user
 * Safe to call on signup/signin; respects RLS by writing only for the authenticated user
 */
export async function bootstrapUsageRows(userId: string, accessToken?: string): Promise<void> {
  const supabase = getSupabaseWithToken(accessToken);

  const features: Usage['feature'][] = [
    'document_summary',
    'youtube_summary',
    'flashcards',
    'mindmaps',
    'diagrams',
  ];

  for (const feature of features) {
    try {
      // Check if a row exists
      const { data, error } = await supabase
        .from('usage')
        .select('user_id, feature')
        .eq('user_id', userId)
        .eq('feature', feature)
        .limit(1)
        .maybeSingle();

      if (error) {
        // Non-fatal; continue
        console.warn('bootstrapUsageRows select error:', error);
      }

      if (!data) {
        // Create initial row with count = 0
        const { error: insertError } = await supabase
          .from('usage')
          .insert({
            user_id: userId,
            feature,
            count: 0,
            last_updated: new Date().toISOString(),
          });
        if (insertError) {
          console.warn('bootstrapUsageRows insert error:', insertError);
        }
      }
    } catch (e) {
      console.warn('bootstrapUsageRows error:', e);
    }
  }
}
