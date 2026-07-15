---
name: verify
description: Build, launch, and drive ResearchOS to verify a change end-to-end.
---

# Verifying ResearchOS changes

## Launch

- `npm run dev` (Turbopack, ready in <1s). Next 16 refuses two dev servers in
  one directory — kill the other one first (it prints the PID).
- Static checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Backend

The app is Supabase-backed; `proxy.ts` calls `getUser()` server-side, so with
no reachable backend every protected route redirects to `/login`. The real
project is on a free tier that pauses with inactivity (DNS NXDOMAIN when
paused) — if unreachable, ask the user to unpause it. Test credentials live in
the `e2e-test-credentials` auto-memory.

Workaround: a ~150-line GoTrue+PostgREST stub is enough (all queries are flat
`select("*")`; needs password/refresh grants, `GET /auth/v1/user`, CRUD with
`id=eq.` filters, CORS incl. OPTIONS, and `Accept: vnd.pgrst.object` → bare
object). Run it on :54321, then:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=stub-key npm run dev -- -p 3100
```

Env vars override `.env.local`. Any email/password signs in against the stub.

## Drive

Playwright (`@playwright/test` is installed; ESM scripts must live inside the
repo for module resolution — `node .tmp-script.mjs`, delete after). Selector
conventions match `tests/e2e/`: `getByLabel("Email"/"Password")`,
`getByRole("button", { name: "Sign in" })`, hydration = wait for
`[aria-busy="true"]` to detach, delete buttons are `window.confirm`-guarded
(auto-accept dialogs).

Gotchas:
- Tasks board: drag needs `mouse.move` with `steps` (6px activation distance);
  column scopes are `section[aria-label="<Status> column"]`; cards are
  `[data-task-card]`; the view toggle persists in localStorage
  (`researchos.tasks-view`).
- Close any open Radix Select/Dialog (Escape) before the next click — their
  overlays intercept pointer events page-wide.
