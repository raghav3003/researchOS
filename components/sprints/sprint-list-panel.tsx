"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";

import type { Sprint, SprintTask, Task } from "@/types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { calculateSprintProgress, getSprintTasks } from "@/lib/progress";
import { daysUntil, formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface SprintListPanelProps {
  sprints: Sprint[];
  sprintTasks: SprintTask[];
  tasks: Task[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}

type Bucket = "current" | "upcoming" | "past";

function bucketFor(sprint: Sprint): Bucket {
  if (daysUntil(sprint.startDate) > 0) return "upcoming";
  if (daysUntil(sprint.endDate) < 0) return "past";
  return "current";
}

/** Left panel: New Sprint button + sprints grouped into current/upcoming/past. */
export function SprintListPanel({
  sprints,
  sprintTasks,
  tasks,
  selectedId,
  onSelect,
  onNew,
}: SprintListPanelProps) {
  const groups = useMemo(() => {
    const current: Sprint[] = [];
    const upcoming: Sprint[] = [];
    const past: Sprint[] = [];
    for (const sprint of sprints) {
      const bucket = bucketFor(sprint);
      if (bucket === "current") current.push(sprint);
      else if (bucket === "upcoming") upcoming.push(sprint);
      else past.push(sprint);
    }
    // Upcoming: soonest first. Past: most recent first. (Input is start_date desc.)
    upcoming.sort((a, b) => daysUntil(a.startDate) - daysUntil(b.startDate));
    return { current, upcoming, past };
  }, [sprints]);

  function progressFor(sprint: Sprint): number {
    return calculateSprintProgress(sprint, getSprintTasks(sprint, sprintTasks, tasks));
  }

  return (
    <div className="space-y-5">
      <Button onClick={onNew} className="w-full">
        <Plus aria-hidden />
        New sprint
      </Button>

      {groups.current.length > 0 ? (
        <Section title="Current">
          {groups.current.map((sprint) => (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              progress={progressFor(sprint)}
              selected={sprint.id === selectedId}
              badge="Current"
              onSelect={onSelect}
            />
          ))}
        </Section>
      ) : null}

      {groups.upcoming.length > 0 ? (
        <Section title="Upcoming">
          {groups.upcoming.map((sprint) => (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              progress={progressFor(sprint)}
              selected={sprint.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </Section>
      ) : null}

      {groups.past.length > 0 ? (
        <Section title="Past">
          {groups.past.map((sprint) => (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              progress={progressFor(sprint)}
              selected={sprint.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </Section>
      ) : null}
    </div>
  );
}

/** A titled group of sprint cards. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

interface SprintCardProps {
  sprint: Sprint;
  progress: number;
  selected: boolean;
  badge?: string;
  onSelect: (id: string) => void;
}

function SprintCard({ sprint, progress, selected, badge, onSelect }: SprintCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(sprint.id)}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "w-full space-y-2 rounded-xl bg-card p-3 text-left ring-1 transition-colors",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected
          ? "ring-primary/60"
          : "ring-foreground/10 hover:ring-foreground/20",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-medium text-foreground">{sprint.title}</p>
        {badge ? (
          <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
            {badge}
          </span>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">
        {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}
      </p>
      <div className="flex items-center gap-2">
        <Progress value={progress} className="h-1.5" />
        <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">{progress}%</span>
      </div>
    </button>
  );
}
