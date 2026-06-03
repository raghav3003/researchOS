import { createClient } from "@/lib/supabase/client";

/**
 * Shared helpers for the database access layer. Every db function in lib/db/
 * goes through the browser Supabase client and surfaces clear errors. Supabase
 * column names and snake_case mapping stay isolated to this folder.
 */
export function getClient() {
  return createClient();
}

export type Client = ReturnType<typeof getClient>;

/** Resolve the signed-in user id, or throw a clear error when unauthenticated. */
export async function requireUserId(client: Client): Promise<string> {
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) {
    throw new Error("You must be signed in to do that.");
  }
  return user.id;
}

/** Normalize a Supabase error into a thrown Error with a readable message. */
export function throwOnError(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`Failed to ${action}: ${error.message}`);
  }
}

/** Optional date-only string: blank/undefined becomes null for the DB. */
export function dateOrNull(value: string | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

/** Optional string: undefined becomes null for the DB. */
export function textOrNull(value: string | undefined): string | null {
  return value === undefined ? null : value;
}

/** Optional number: undefined becomes null for the DB. */
export function numberOrNull(value: number | undefined): number | null {
  return value === undefined ? null : value;
}
