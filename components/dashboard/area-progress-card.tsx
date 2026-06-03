import { Activity } from "lucide-react";

import type { AreaSummary } from "@/lib/progress";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Progress } from "@/components/ui/progress";
import { AREA_LABELS } from "@/lib/labels";

/** Average progress per area, with done/total counts. */
export function AreaProgressCard({ summaries }: { summaries: AreaSummary[] }) {
  return (
    <SectionCard title="Progress by area" icon={Activity}>
      {summaries.length === 0 ? (
        <EmptyState icon={Activity} title="No tasks yet" description="Add tasks to see area progress." />
      ) : (
        <div className="space-y-3.5">
          {summaries.map((summary) => (
            <div key={summary.area} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">{AREA_LABELS[summary.area]}</span>
                <span className="text-xs text-muted-foreground">
                  {summary.completed}/{summary.total} · {summary.progress}%
                </span>
              </div>
              <Progress value={summary.progress} className="h-1.5" />
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
