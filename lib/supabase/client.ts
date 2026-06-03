import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

/**
 * Browser-side Supabase client for use in Client Components. Reads the public
 * URL + anon key (never the service role key — that must stay server-only).
 *
 * `createBrowserClient` memoizes per (url, key) internally, so calling this on
 * each use is cheap and returns the same instance.
 */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
