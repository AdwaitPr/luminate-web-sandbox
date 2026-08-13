// ─────────────────────────────────────────────────────────────
// Luminate — Supabase Client (Client-Side Singleton)
// ─────────────────────────────────────────────────────────────

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/**
 * Returns the Supabase client singleton, or null if env vars are missing
 * or still set to placeholder defaults. This allows the app to gracefully
 * degrade into demo mode without Supabase credentials.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  // Don't attempt connection with placeholder values
  if (
    supabaseUrl.includes('your-project') ||
    supabaseAnonKey.includes('your-anon-key')
  ) {
    return null;
  }

  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }

  return client;
}
