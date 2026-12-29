import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Safe Supabase client setup.
 *
 * Vite only exposes environment variables prefixed with `VITE_` to browser code.
 * Only the public `anon` key should ever live here — never a `service_role` key.
 * When env variables are missing (Local Workspace Mode), `supabase` is `null`
 * and the app automatically uses `localAdapter`.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('your-project-id'),
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
