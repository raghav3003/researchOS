import { AppShell } from "@/components/layout/app-shell";

export default function SprintsPage() {
  return (
    <AppShell>
      <div className="p-8">
        <h1 className="text-3xl font-semibold tracking-tight">Sprints</h1>
        <p className="mt-2 text-muted-foreground">
          Weekly sprint planning will appear here.
        </p>
      </div>
    </AppShell>
  );
}
