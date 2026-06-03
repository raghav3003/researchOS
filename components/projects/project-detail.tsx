"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  ListChecks,
  Pencil,
  Plus,
  Target,
  TrendingDown,
} from "lucide-react";

import type { Resource, Task } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { ProjectStatusBadge } from "@/components/dashboard/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LoadingList } from "@/components/shared/loading-list";
import { TaskListItem } from "@/components/tasks/task-list-item";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { ResourceListItem } from "@/components/resources/resource-list-item";
import { ResourceFormDialog } from "@/components/resources/resource-form-dialog";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import {
  calculateProjectProgress,
  getResourcesForProject,
  getTasksForProject,
} from "@/lib/progress";
import { isProjectSlipping } from "@/lib/reminders";
import { formatDueLabel } from "@/lib/dates";
import { useResearchStore } from "@/lib/local-store/hooks";

export function ProjectDetail({ projectId }: { projectId: string }) {
  const store = useResearchStore();
  const { projects, goals, tasks, resources, hydrated } = store;

  const project = projects.find((p) => p.id === projectId);

  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | undefined>(undefined);

  const linkedTasks = useMemo(
    () => (project ? getTasksForProject(project, tasks) : []),
    [project, tasks],
  );
  const linkedResources = useMemo(
    () => (project ? getResourcesForProject(project, resources) : []),
    [project, resources],
  );

  if (!hydrated) {
    return <LoadingList />;
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <BackLink />
        <EmptyState
          icon={ListChecks}
          title="Project not found"
          description="It may have been deleted."
        />
      </div>
    );
  }

  const progress = calculateProjectProgress(project, tasks);
  const slipping = isProjectSlipping(project, progress, linkedTasks.length);
  const goal = project.goalId ? goals.find((g) => g.id === project.goalId) : undefined;

  function openAddTask() {
    setEditingTask(undefined);
    setTaskDialogOpen(true);
  }
  function openEditTask(task: Task) {
    setEditingTask(task);
    setTaskDialogOpen(true);
  }
  function openAddResource() {
    setEditingResource(undefined);
    setResourceDialogOpen(true);
  }
  function openEditResource(resource: Resource) {
    setEditingResource(resource);
    setResourceDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <BackLink />

      <PageHeader
        title={project.title}
        description={project.description}
        action={
          <Button variant="outline" onClick={() => setEditProjectOpen(true)}>
            <Pencil aria-hidden />
            Edit
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <ProjectStatusBadge status={project.status} />
        {slipping ? (
          <Badge variant="secondary" className="border-transparent bg-warning/15 text-warning">
            <TrendingDown className="size-3" aria-hidden />
            Slipping
          </Badge>
        ) : null}
        {goal ? (
          <Link
            href={`/goals/${goal.id}`}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Target className="size-3" aria-hidden />
            {goal.title}
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Target className="size-3" aria-hidden />
            No goal
          </span>
        )}
      </div>

      <div className="space-y-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Progress</span>
          <span className="text-muted-foreground">{progress}%</span>
        </div>
        <Progress value={progress} className="h-1.5" />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {project.deadline ? <span>Due {formatDueLabel(project.deadline)}</span> : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <ExternalLink className="size-3" aria-hidden />
              GitHub
            </a>
          ) : null}
          {project.reportUrl ? (
            <a
              href={project.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <ExternalLink className="size-3" aria-hidden />
              Report
            </a>
          ) : null}
        </div>
      </div>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-medium">
            <ListChecks className="size-4 text-muted-foreground" aria-hidden />
            Tasks
            <span className="text-xs text-muted-foreground">{linkedTasks.length}</span>
          </h2>
          <Button variant="ghost" size="sm" onClick={openAddTask}>
            <Plus aria-hidden />
            Add task
          </Button>
        </div>
        {linkedTasks.length === 0 ? (
          <EmptyState icon={ListChecks} title="No tasks linked yet" />
        ) : (
          <div className="space-y-2">
            {linkedTasks.map((task) => (
              <TaskListItem key={task.id} task={task} onEdit={openEditTask} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-medium">
            <BookOpen className="size-4 text-muted-foreground" aria-hidden />
            Resources
            <span className="text-xs text-muted-foreground">{linkedResources.length}</span>
          </h2>
          <Button variant="ghost" size="sm" onClick={openAddResource}>
            <Plus aria-hidden />
            Add resource
          </Button>
        </div>
        {linkedResources.length === 0 ? (
          <EmptyState icon={BookOpen} title="No resources linked yet" />
        ) : (
          <div className="space-y-2">
            {linkedResources.map((resource) => (
              <ResourceListItem key={resource.id} resource={resource} onEdit={openEditResource} />
            ))}
          </div>
        )}
      </section>

      <ProjectFormDialog
        open={editProjectOpen}
        onOpenChange={setEditProjectOpen}
        project={project}
        goals={goals}
      />
      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        task={editingTask}
        projects={projects}
      />
      <ResourceFormDialog
        open={resourceDialogOpen}
        onOpenChange={setResourceDialogOpen}
        resource={editingResource}
        projects={projects}
      />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/projects"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Back to projects
    </Link>
  );
}
