"use client";

import { useMemo } from "react";
import { AlertTriangle } from "lucide-react";

import type { Sprint, SprintTask } from "@/types";
import { buildDashboardViewModel } from "@/lib/dashboard";
import { useResearchStore } from "@/lib/store/hooks";
import { ActiveProjectsCard } from "@/components/dashboard/active-projects-card";
import { AreaProgressCard } from "@/components/dashboard/area-progress-card";
import { DailyReflectionCard } from "@/components/dashboard/daily-reflection-card";
import { GreetingHeader } from "@/components/dashboard/greeting-header";
import { OverdueTasksCard } from "@/components/dashboard/overdue-tasks-card";
import { ReadingQueueCard } from "@/components/dashboard/reading-queue-card";
import { ReminderCenter } from "@/components/dashboard/reminder-center";
import { SprintProgressCard } from "@/components/dashboard/sprint-progress-card";
import { TodaysTasksCard } from "@/components/dashboard/todays-tasks-card";
import { UpcomingDeadlinesCard } from "@/components/dashboard/upcoming-deadlines-card";

// Sprints land in Phase 6. Until the sprint schema and store wiring exist, the
// dashboard composes its view model with no sprints, so the weekly sprint card
// renders its built-in "plan a sprint" placeholder.
const NO_SPRINTS: Sprint[] = [];
const NO_SPRINT_TASKS: SprintTask[] = [];

const PAGE_CLASS =
  "mx-auto max-w-6xl space-y-6 p-4 duration-500 animate-in fade-in sm:p-6 lg:p-8";

function Block({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-muted/50 ring-1 ring-foreground/5 ${className}`}
    />
  );
}

/** Calm skeleton shown while the store hydrates from Supabase. */
function DashboardSkeleton() {
  return (
    <div className={PAGE_CLASS} aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <div className="space-y-2">
        <Block className="h-4 w-40" />
        <Block className="h-8 w-80" />
        <Block className="h-4 w-64" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Block className="h-56" />
        <Block className="h-56" />
        <Block className="h-56" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Block className="h-56" />
        <Block className="h-56" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Block className="h-56" />
        <Block className="h-56" />
        <Block className="h-56" />
      </div>
    </div>
  );
}

/**
 * Live dashboard. Reads the Supabase-backed store and derives every section
 * through the pure `buildDashboardViewModel`, so data shaping stays in
 * lib/dashboard and this component only handles loading/error/render states.
 */
export function DashboardView() {
  const { tasks, projects, resources, hydrated, error } = useResearchStore();

  const view = useMemo(
    () =>
      buildDashboardViewModel({
        tasks,
        projects,
        resources,
        sprints: NO_SPRINTS,
        sprintTasks: NO_SPRINT_TASKS,
      }),
    [tasks, projects, resources],
  );

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  return (
    <div className={PAGE_CLASS}>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-sm text-danger ring-1 ring-danger/20"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      ) : null}

      <GreetingHeader
        greeting={view.greeting}
        topTaskCount={view.summary.topTaskCount}
        overdueCount={view.summary.overdueCount}
      />

      {/* Priority row: what to do now + what's late + sprint pulse */}
      <div className="grid gap-4 lg:grid-cols-3">
        <TodaysTasksCard tasks={view.topTasks} />
        <OverdueTasksCard tasks={view.overdueTasks} />
        <SprintProgressCard sprint={view.sprint} />
      </div>

      {/* Progress + projects */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ActiveProjectsCard projects={view.activeProjects} />
        <AreaProgressCard summaries={view.areaSummaries} />
      </div>

      {/* Planning + inputs */}
      <div className="grid gap-4 lg:grid-cols-3">
        <UpcomingDeadlinesCard deadlines={view.upcomingDeadlines} />
        <ReadingQueueCard resources={view.readingQueue} />
        <ReminderCenter reminders={view.reminders} />
      </div>

      <DailyReflectionCard />
    </div>
  );
}
