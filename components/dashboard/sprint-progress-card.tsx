import { CalendarRange } from "lucide-react";

import type { SprintSummary } from "@/lib/dashboard";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Progress } from "@/components/ui/progress";

/** Current weekly sprint: completion-count progress + context. */
export function SprintProgressCard({ sprint }: { sprint: SprintSummary | null }) {
  return (
    <SectionCard title="Weekly sprint" icon={CalendarRange}>
      {!sprint ? (
        <EmptyState
          icon={CalendarRange}
          title="No active sprint"
          description="Plan a weekly sprint to focus your week."
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">{sprint.sprint.title}</p>
            {sprint.sprint.objective ? (
              <p className="text-xs text-muted-foreground">{sprint.sprint.objective}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-end justify-between">
              <span className="text-2xl font-semibold tracking-tight">{sprint.progress}%</span>
              <span className="text-xs text-muted-foreground">
                {sprint.doneCount} of {sprint.totalCount} done
              </span>
            </div>
            <Progress value={sprint.progress} className="h-2" />
          </div>

          <p className="text-xs text-muted-foreground">
            {sprint.daysRemaining <= 0
              ? "Sprint has ended — time to review."
              : `${sprint.daysRemaining} ${sprint.daysRemaining === 1 ? "day" : "days"} remaining`}
          </p>
        </div>
      )}
    </SectionCard>
  );
}
