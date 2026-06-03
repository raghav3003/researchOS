"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FolderKanban, Pencil, Target } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { PriorityBadge, ProjectStatusBadge } from "@/components/dashboard/badges";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LoadingList } from "@/components/shared/loading-list";
import { GoalFormDialog } from "@/components/goals/goal-form-dialog";
import {
  calculateGoalProgress,
  calculateProjectProgress,
  getProjectsForGoal,
} from "@/lib/progress";
import { formatDueLabel } from "@/lib/dates";
import { useResearchStore } from "@/lib/local-store/hooks";

export function GoalDetail({ goalId }: { goalId: string }) {
  const { goals, projects, tasks, hydrated } = useResearchStore();
  const [editOpen, setEditOpen] = useState(false);

  const goal = goals.find((g) => g.id === goalId);

  const linkedProjects = useMemo(
    () => (goal ? getProjectsForGoal(goal, projects) : []),
    [goal, projects],
  );

  if (!hydrated) {
    return <LoadingList />;
  }

  if (!goal) {
    return (
      <div className="space-y-4">
        <BackLink />
        <EmptyState icon={Target} title="Goal not found" description="It may have been deleted." />
      </div>
    );
  }

  const progress = calculateGoalProgress(goal, projects, tasks);

  return (
    <div className="space-y-6">
      <BackLink />

      <PageHeader
        title={goal.title}
        description={goal.description}
        action={
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil aria-hidden />
            Edit
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={goal.priority} />
        <ProjectStatusBadge status={goal.status} />
      </div>

      <div className="space-y-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Progress</span>
          <span className="text-muted-foreground">{progress}%</span>
        </div>
        <Progress value={progress} className="h-1.5" />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {goal.deadline ? <span>Due {formatDueLabel(goal.deadline)}</span> : null}
        </div>
        {goal.successMetric ? (
          <p className="pt-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Success metric: </span>
            {goal.successMetric}
          </p>
        ) : null}
      </div>

      <section className="space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <FolderKanban className="size-4 text-muted-foreground" aria-hidden />
          Projects
          <span className="text-xs text-muted-foreground">{linkedProjects.length}</span>
        </h2>
        {linkedProjects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects linked yet"
            description="Link a project to this goal to track progress."
          />
        ) : (
          <div className="space-y-2">
            {linkedProjects.map((project) => {
              const projectProgress = calculateProjectProgress(project, tasks);
              return (
                <div
                  key={project.id}
                  className="space-y-2 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/projects/${project.id}`}
                      className="min-w-0 truncate text-sm font-medium text-foreground hover:underline"
                    >
                      {project.title}
                    </Link>
                    <ProjectStatusBadge status={project.status} />
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={projectProgress} className="h-1.5" />
                    <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">
                      {projectProgress}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <GoalFormDialog open={editOpen} onOpenChange={setEditOpen} goal={goal} />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/goals"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Back to goals
    </Link>
  );
}
