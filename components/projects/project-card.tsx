"use client";

import Link from "next/link";
import { BookOpen, ListChecks, Pencil, Target, Trash2, TrendingDown } from "lucide-react";

import type { Project } from "@/types";
import { ProjectStatusBadge } from "@/components/dashboard/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDueLabel } from "@/lib/dates";

export interface ProjectCardData {
  project: Project;
  progress: number;
  slipping: boolean;
  taskCount: number;
  resourceCount: number;
  goalTitle?: string;
}

interface ProjectCardProps extends ProjectCardData {
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectCard({
  project,
  progress,
  slipping,
  taskCount,
  resourceCount,
  goalTitle,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  return (
    <Card className="transition-colors hover:ring-foreground/20">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <Link
              href={`/projects/${project.id}`}
              className="block truncate text-sm font-medium text-foreground hover:underline"
            >
              {project.title}
            </Link>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Target className="size-3" aria-hidden />
              {goalTitle ?? "No goal"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon-sm" aria-label="Edit project" onClick={() => onEdit(project)}>
              <Pencil aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Delete project"
              onClick={() => onDelete(project)}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <ProjectStatusBadge status={project.status} />
          {slipping ? (
            <Badge variant="secondary" className="border-transparent bg-warning/15 text-warning">
              <TrendingDown className="size-3" aria-hidden />
              Slipping
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <Progress value={progress} className="h-1.5" />
          <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">{progress}%</span>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ListChecks className="size-3" aria-hidden />
              {taskCount} {taskCount === 1 ? "task" : "tasks"}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="size-3" aria-hidden />
              {resourceCount} {resourceCount === 1 ? "resource" : "resources"}
            </span>
          </span>
          {project.deadline ? <span>Due {formatDueLabel(project.deadline)}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
