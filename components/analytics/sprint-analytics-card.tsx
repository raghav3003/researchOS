import { CalendarRange, NotebookPen } from "lucide-react";

import type { SprintAnalytics, SprintProgressDatum } from "@/lib/analytics";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

function SprintRow({ datum }: { datum: SprintProgressDatum }) {
  const { sprint, progress, doneCount, totalCount, hasRetrospective, isCurrent } = datum;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-foreground">{sprint.title}</span>
          {isCurrent ? (
            <Badge variant="secondary" className="shrink-0">
              Current
            </Badge>
          ) : null}
          {hasRetrospective ? (
            <NotebookPen
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-label="Has retrospective"
            />
          ) : null}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">
          {doneCount}/{totalCount} · {progress}%
        </span>
      </div>
      <Progress value={progress} className="h-1.5" />
    </div>
  );
}

/** Current sprint completion plus a list of recent sprints with progress bars. */
export function SprintAnalyticsCard({ analytics }: { analytics: SprintAnalytics }) {
  const { current, recent } = analytics;

  return (
    <SectionCard title="Sprint progress" icon={CalendarRange}>
      {recent.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="No sprints yet"
          description="Plan a weekly sprint to track completion here."
          className="py-10"
        />
      ) : (
        <div className="space-y-5">
          {current ? (
            <div className="rounded-lg bg-muted/40 p-3 ring-1 ring-foreground/5">
              <p className="text-xs font-medium text-muted-foreground">Current sprint</p>
              <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                {current.sprint.title}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <Progress value={current.progress} className="h-1.5 flex-1" />
                <span className="shrink-0 text-xs text-muted-foreground">
                  {current.doneCount}/{current.totalCount} · {current.progress}%
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No active sprint this week.</p>
          )}

          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground">Recent sprints</p>
            {recent.map((datum) => (
              <SprintRow key={datum.sprint.id} datum={datum} />
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
