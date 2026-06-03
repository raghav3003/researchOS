import { FolderKanban, TrendingDown } from "lucide-react";

import type { ProjectProgress } from "@/lib/dashboard";
import { ProjectStatusBadge } from "@/components/dashboard/badges";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDueLabel } from "@/lib/dates";

/** In-flight projects with derived progress and slipping flags. */
export function ActiveProjectsCard({ projects }: { projects: ProjectProgress[] }) {
  return (
    <SectionCard title="Active projects" icon={FolderKanban} count={projects.length}>
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No active projects"
          description="Start a project to organize your work."
        />
      ) : (
        <div className="space-y-4">
          {projects.map(({ project, progress, slipping }) => (
            <div key={project.id} className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 truncate text-sm font-medium text-foreground">
                  {project.title}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  {slipping ? (
                    <Badge variant="secondary" className="border-transparent bg-warning/15 text-warning">
                      <TrendingDown className="size-3" aria-hidden />
                      Slipping
                    </Badge>
                  ) : null}
                  <ProjectStatusBadge status={project.status} />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Progress value={progress} className="h-1.5" />
                <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">
                  {progress}%
                </span>
              </div>
              {project.deadline ? (
                <p className="text-xs text-muted-foreground">Due {formatDueLabel(project.deadline)}</p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
