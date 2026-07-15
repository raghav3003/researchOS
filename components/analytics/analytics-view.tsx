"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarDays,
  Clock,
  Layers,
} from "lucide-react";

import { buildAnalyticsViewModel } from "@/lib/analytics";
import { useResearchStore } from "@/lib/store/hooks";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";
import { RESOURCE_TYPE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { AnalyticsOverviewCards } from "./analytics-overview-cards";
import { StatCard } from "./stat-card";
import { TaskStatusChart } from "./task-status-chart";
import { TaskPriorityChart } from "./task-priority-chart";
import { TasksCompletedByWeekChart } from "./tasks-completed-by-week-chart";
import { ProgressByAreaAnalytics } from "./progress-by-area-analytics";
import { ProjectProgressAnalytics } from "./project-progress-analytics";
import { ResourceStatusChart } from "./resource-status-chart";
import { SprintAnalyticsCard } from "./sprint-analytics-card";
import { ReminderAnalyticsCard } from "./reminder-analytics-card";

function Block({ className }: { className: string }) {
  return (
    <div className={cn("animate-pulse rounded-xl bg-muted/50 ring-1 ring-foreground/5", className)} />
  );
}

/** Calm skeleton shown while the store hydrates from Supabase. */
function AnalyticsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading analytics…</span>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Block key={index} className="h-24" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Block className="h-72" />
        <Block className="h-72" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Block className="h-72" />
        <Block className="h-72" />
      </div>
    </div>
  );
}

/** A compact label/value row used inside the reading-progress card. */
function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/30 px-3 py-2">
      <span className="text-sm text-foreground">{label}</span>
      <span className="text-sm font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

/**
 * Live analytics. Reads the Supabase-backed store and derives every section
 * through the pure `buildAnalyticsViewModel`, keeping data shaping in
 * lib/analytics and leaving this component to handle loading/empty/render.
 */
export function AnalyticsView() {
  const { goals, tasks, projects, resources, sprints, sprintTasks, hydrated } =
    useResearchStore();

  const view = useMemo(
    () =>
      buildAnalyticsViewModel({
        goals,
        tasks,
        projects,
        resources,
        sprints,
        sprintTasks,
      }),
    [goals, tasks, projects, resources, sprints, sprintTasks],
  );

  const header = (
    <PageHeader
      title="Analytics"
      description="Progress across your tasks, projects, resources, and sprints."
    />
  );

  if (!hydrated) {
    return (
      <div className="space-y-6">
        {header}
        <AnalyticsSkeleton />
      </div>
    );
  }

  if (view.isEmpty) {
    return (
      <div className="space-y-6">
        {header}
        <EmptyState
          icon={BarChart3}
          title="No data to analyze yet"
          description="Add tasks, projects, resources, or sprints and your analytics will appear here."
          className="py-16"
        />
      </div>
    );
  }

  const { overview, tasks: taskAnalytics, resources: resourceAnalytics } = view;

  return (
    <div className="space-y-8">
      {header}

      {/* 1. Overview metrics */}
      <AnalyticsOverviewCards overview={overview} />

      {/* 2. Task analytics */}
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-medium tracking-tight">Tasks</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            label="Overdue"
            value={taskAnalytics.overdueCount}
            icon={AlertTriangle}
            tone={taskAnalytics.overdueCount > 0 ? "danger" : "default"}
          />
          <StatCard
            label="Due today"
            value={taskAnalytics.dueTodayCount}
            icon={Clock}
            tone={taskAnalytics.dueTodayCount > 0 ? "warning" : "default"}
          />
          <StatCard label="Upcoming (7d)" value={taskAnalytics.upcomingCount} icon={CalendarDays} />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <TaskStatusChart data={taskAnalytics.statusDistribution} />
          <TaskPriorityChart data={taskAnalytics.priorityDistribution} />
        </div>
        <TasksCompletedByWeekChart data={taskAnalytics.completedByWeek} />
      </section>

      {/* 3. Progress by area */}
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-medium tracking-tight">Progress by area</h2>
        <ProgressByAreaAnalytics summaries={view.areaSummaries} />
      </section>

      {/* 4. Project analytics */}
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-medium tracking-tight">Projects</h2>
        <ProjectProgressAnalytics analytics={view.projects} />
      </section>

      {/* 5. Resource analytics */}
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-medium tracking-tight">Resources</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ResourceStatusChart data={resourceAnalytics.statusDistribution} />
          <SectionCard title="Reading progress" icon={BookOpen}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <MiniStat label="In queue" value={resourceAnalytics.readingQueueCount} />
                <MiniStat label="Summarized" value={resourceAnalytics.summarizedCount} />
                <MiniStat label="Implemented" value={resourceAnalytics.implementedCount} />
              </div>
              {resourceAnalytics.typeDistribution.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Layers className="size-3.5" aria-hidden />
                    By type
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {resourceAnalytics.typeDistribution.map((datum) => (
                      <Badge key={datum.key} variant="secondary" className="font-normal">
                        {RESOURCE_TYPE_LABELS[datum.key]} · {datum.count}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </SectionCard>
        </div>
      </section>

      {/* 6 + 7. Sprints + reminders */}
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-medium tracking-tight">Sprints &amp; reminders</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <SprintAnalyticsCard analytics={view.sprints} />
          <ReminderAnalyticsCard summary={view.reminders} />
        </div>
      </section>
    </div>
  );
}
