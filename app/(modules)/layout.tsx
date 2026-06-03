import { AppShell } from "@/components/layout/app-shell";
import { StoreProvider } from "@/lib/local-store/store-context";

/**
 * Shared chrome for the local CRUD modules (tasks, resources, projects, goals).
 * The StoreProvider owns the localStorage-backed dataset for Phase 4.
 */
export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <StoreProvider>
        <div className="mx-auto max-w-6xl p-4 duration-500 animate-in fade-in sm:p-6 lg:p-8">
          {children}
        </div>
      </StoreProvider>
    </AppShell>
  );
}
