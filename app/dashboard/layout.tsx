import { AppShell } from "@/components/layout/app-shell";
import { StoreProvider } from "@/lib/store/store-context";

/**
 * Dashboard chrome. Like the CRUD modules, the dashboard reads the live
 * Supabase-backed dataset through the StoreProvider; Supabase is the source of
 * truth (Phase 5.6). Access is gated to authenticated users by the auth proxy.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <StoreProvider>{children}</StoreProvider>
    </AppShell>
  );
}
