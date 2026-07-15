import { CalendarClock, FolderKanban, TrendingDown } from "lucide-react";

import type { ProjectAnalytics } from "@/lib/analytics";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PROJECT_STATUS_LABELS } from "@/lib/labels";
import { formatDueLabel } from "@/lib/dates";

/** Active-project progress, slipping count, status mix, and soonest deadlines. */
export function ProjectProgressAnalytics({ analytics }: { analytics: ProjectAnalytics }) {
  const { activeProjects, slippingCount, statusDistribution, topUrgent } = analytics;
  const hasProjects = statusDistribution.some((datum) => datum.count > 0);

  return (
    <SectionCard title="Project progress" icon={FolderKanban}>
      {!hasProjects ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create projects to track their progress here."
          className="py-10"
        />
      ) : (
        <div className="space-y-5">
          {slippingCount > 0 ? (
            <div className="flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning ring-1 ring-warning/20">
              <TrendingDown className="size-4 shrink-0" aria-hidden />
              <span>
                {slippingCount} {slippingCount === 1 ? "project is" : "projects are"} behind pace.
              </span>
            </div>
          ) : null}

          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground">Active projects</p>
            {activeProjects.length === 0 ? (
              <p className="text-xs text-muted-foreground">No active projects right now.</p>
            ) : (
              activeProjects.map(({ project, progress, slipping }) => (
                <div key={project.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-foreground">{project.title}</span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      {slipping ? (
                        <Badge variant="outline" className="text-warning">
                          Slipping
                        </Badge>
                      ) : null}
                      {progress}%
                    </span>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                </div>
              ))
            )}
          </div>

          {topUrgent.length > 0 ? (
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-medium text-muted-foreground">Soonest deadlines</p>
              {topUrgent.map(({ project, daysUntil }) => (
                <div key={project.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate text-foreground">{project.title}</span>
                  <span
                    className={`flex shrink-0 items-center gap-1 text-xs ${
                      daysUntil < 0 ? "text-danger" : "text-muted-foreground"
                    }`}
                  >
                    <CalendarClock className="size-3.5" aria-hidden />
                    {formatDueLabel(project.deadline ?? "")}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-1.5 border-t border-border pt-4">
            {statusDistribution
              .filter((datum) => datum.count > 0)
              .map((datum) => (
                <Badge key={datum.key} variant="secondary" className="font-normal">
                  {PROJECT_STATUS_LABELS[datum.key]} · {datum.count}
                </Badge>
              ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
