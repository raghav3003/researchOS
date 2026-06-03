import { Sidebar } from "@/components/layout/sidebar";

/** App chrome: persistent sidebar (desktop) / top bar (mobile) + scrollable main. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
