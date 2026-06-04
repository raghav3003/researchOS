"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Plus, Target } from "lucide-react";

import type { Goal } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { LoadingList } from "@/components/shared/loading-list";
import { GoalCard, type GoalCardData } from "@/components/goals/goal-card";
import { GoalFormDialog } from "@/components/goals/goal-form-dialog";
import { PRIORITY_RANK } from "@/lib/labels";
import { calculateGoalProgress, getProjectsForGoal } from "@/lib/progress";
import { useGoals } from "@/lib/store/hooks";

export function GoalList() {
  const { goals, projects, tasks, hydrated, error, deleteGoal } = useGoals();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | undefined>(undefined);

  const cards = useMemo<GoalCardData[]>(
    () =>
      goals
        .slice()
        .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
        .map((goal) => ({
          goal,
          progress: calculateGoalProgress(goal, projects, tasks),
          projectCount: getProjectsForGoal(goal, projects).length,
        })),
    [goals, projects, tasks],
  );

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }

  function openEdit(goal: Goal) {
    setEditing(goal);
    setDialogOpen(true);
  }

  function handleDelete(goal: Goal) {
    if (window.confirm(`Delete "${goal.title}"? Linked projects will become unassigned.`)) {
      deleteGoal(goal.id);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Goals"
        description="Long-term goals with progress derived from linked projects."
        action={
          <Button onClick={openAdd}>
            <Plus aria-hidden />
            New goal
          </Button>
        }
      />

      {!hydrated ? (
        <LoadingList />
      ) : goals.length === 0 ? (
        error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load goals"
            description={error}
          />
        ) : (
          <EmptyState
            icon={Target}
            title="No goals yet"
            description="Set a goal to give your projects direction."
          />
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <GoalCard key={card.goal.id} {...card} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <GoalFormDialog open={dialogOpen} onOpenChange={setDialogOpen} goal={editing} />
    </div>
  );
}
