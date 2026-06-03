"use client";

import Link from "next/link";
import { FolderKanban, Pencil, Trash2 } from "lucide-react";

import type { Goal } from "@/types";
import { PriorityBadge, ProjectStatusBadge } from "@/components/dashboard/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDueLabel } from "@/lib/dates";

export interface GoalCardData {
  goal: Goal;
  progress: number;
  projectCount: number;
}

interface GoalCardProps extends GoalCardData {
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

export function GoalCard({ goal, progress, projectCount, onEdit, onDelete }: GoalCardProps) {
  return (
    <Card className="transition-colors hover:ring-foreground/20">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/goals/${goal.id}`}
            className="min-w-0 truncate text-sm font-medium text-foreground hover:underline"
          >
            {goal.title}
          </Link>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon-sm" aria-label="Edit goal" onClick={() => onEdit(goal)}>
              <Pencil aria-hidden />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Delete goal" onClick={() => onDelete(goal)}>
              <Trash2 aria-hidden />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={goal.priority} />
          <ProjectStatusBadge status={goal.status} />
        </div>

        <div className="flex items-center gap-3">
          <Progress value={progress} className="h-1.5" />
          <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">{progress}%</span>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <FolderKanban className="size-3" aria-hidden />
            {projectCount} {projectCount === 1 ? "project" : "projects"}
          </span>
          {goal.deadline ? <span>Due {formatDueLabel(goal.deadline)}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
