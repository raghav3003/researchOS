import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16 renamed Middleware to Proxy. This refreshes the Supabase session
// and redirects based on auth state (see lib/supabase/proxy.ts).
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Run on all paths except static assets and image optimization files, so
     * auth cookies stay fresh and protected routes are gated. Excludes:
     *   _next/static, _next/image, favicon.ico, and common static file types.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
