// ──────────────────────────────────────────
// Supabase Client Configuration
// ──────────────────────────────────────────
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️  Supabase URL or Anon Key is missing. Copy .env.example to .env and add your credentials.'
  );
  console.warn('Current Supabase URL:', supabaseUrl ? 'present' : 'MISSING');
  console.warn('Current Anon Key:', supabaseAnonKey ? 'present' : 'MISSING');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: {
    headers: {
      'X-Client-Info': 'vaccination-remainder-app',
    },
  },
});

/**
 * Quick connectivity check — resolves with the result object.
 * Call this on app startup (e.g., in AppNavigator) to surface config issues early.
 */
export async function testSupabaseConnection(): Promise<{
  ok: boolean;
  latencyMs: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    // A lightweight read that works without any auth
    const { error } = await supabase.from('users').select('id').limit(1);
    const latencyMs = Date.now() - start;
    if (error && error.code !== 'PGRST116') {
      // PGRST116 = "no rows" which is fine; anything else is a real error
      return { ok: false, latencyMs, error: error.message };
    }
    return { ok: true, latencyMs };
  } catch (e: any) {
    return { ok: false, latencyMs: Date.now() - start, error: e?.message ?? 'Unknown error' };
  }
}
