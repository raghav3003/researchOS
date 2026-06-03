import { NotebookPen } from "lucide-react";

import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";

/**
 * Placeholder for the future daily reflection. Intentionally static — saving
 * reflections (check-ins) is deferred post-MVP, so there is no interactivity.
 */
export function DailyReflectionCard() {
  return (
    <SectionCard
      title="Daily reflection"
      icon={NotebookPen}
      action={<Badge variant="outline">Coming soon</Badge>}
    >
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          A quiet space to note what went well and what to adjust tomorrow.
        </p>
        <div
          className="rounded-lg border border-dashed border-border bg-muted/20 px-3 py-3 text-sm text-muted-foreground/70 select-none"
          aria-hidden
        >
          What moved the needle today?
        </div>
        <p className="text-xs text-muted-foreground">
          Reflections will be saved here once check-ins land.
        </p>
      </div>
    </SectionCard>
  );
}
