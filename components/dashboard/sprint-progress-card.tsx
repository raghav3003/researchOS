import Link from "next/link";
import { ArrowRight, CalendarRange } from "lucide-react";

import type { SprintSummary } from "@/lib/dashboard";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Progress } from "@/components/ui/progress";

/** Incomplete tasks shown inline as the sprint's "up next". */
const UP_NEXT_LIMIT = 3;

/** Current weekly sprint: completion-count progress, context, and what's next. */
export function SprintProgressCard({ sprint }: { sprint: SprintSummary | null }) {
  const upNext = sprint
    ? sprint.tasks
        .filter((task) => task.status !== "done" && task.status !== "skipped")
        .slice(0, UP_NEXT_LIMIT)
    : [];

  return (
    <SectionCard title="Weekly sprint" icon={CalendarRange}>
      {!sprint ? (
        <EmptyState
          icon={CalendarRange}
          title="No active sprint"
          description="Plan a weekly sprint to focus your week."
        >
          <Link
            href="/sprints"
            className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Plan a sprint
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </EmptyState>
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

          {upNext.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Up next</p>
              <ul className="space-y-1">
                {upNext.map((task) => (
                  <li key={task.id} className="truncate text-sm text-foreground">
                    {task.title}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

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
