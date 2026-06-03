import { AppShell } from "@/components/layout/app-shell";
import { StoreErrorBanner } from "@/components/layout/store-error-banner";
import { StoreProvider } from "@/lib/store/store-context";

/**
 * Shared chrome for the core CRUD modules (tasks, resources, projects, goals).
 * The StoreProvider owns the Supabase-backed dataset and exposes CRUD actions;
 * Supabase is the source of truth (Phase 5).
 */
export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <StoreProvider>
        <div className="mx-auto max-w-6xl p-4 duration-500 animate-in fade-in sm:p-6 lg:p-8">
          <StoreErrorBanner />
          {children}
        </div>
      </StoreProvider>
    </AppShell>
  );
}
