/**
 * Public Supabase connection values, read once so the client/server/proxy
 * helpers stay consistent. Supports both key naming conventions:
 *   - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (new `sb_publishable_...` format)
 *   - NEXT_PUBLIC_SUPABASE_ANON_KEY (legacy JWT format)
 *
 * These must be referenced as literal `process.env.NEXT_PUBLIC_*` so Next.js can
 * inline them into the client bundle. Never read the service role key here.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

export const SUPABASE_PUBLISHABLE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;
