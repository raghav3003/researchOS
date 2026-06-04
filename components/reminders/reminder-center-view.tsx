"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  BellOff,
  CalendarClock,
  CalendarDays,
  FolderKanban,
  TrendingDown,
} from "lucide-react";

import type { Project, Task } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { LoadingList } from "@/components/shared/loading-list";
import { SectionCard } from "@/components/dashboard/section-card";
import { ReminderTaskRow } from "@/components/reminders/reminder-task-row";
import { ReminderProjectRow } from "@/components/reminders/reminder-project-row";
import { getReminderSummary } from "@/lib/reminders";
import { useReminders } from "@/lib/store/hooks";

export function ReminderCenterView() {
  const { tasks, projects, hydrated, error } = useReminders();

  const summary = useMemo(() => getReminderSummary(tasks, projects), [tasks, projects]);

  const projectById = useMemo(() => {
    const map = new Map<string, Project>();
    for (const project of projects) map.set(project.id, project);
    return map;
  }, [projects]);

  function projectFor(task: Task): Project | undefined {
    return task.projectId ? projectById.get(task.projectId) : undefined;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reminders"
        description="Everything that needs your attention, derived from your tasks and projects."
      />

      {!hydrated ? (
        <LoadingList />
      ) : error ? (
        <EmptyState icon={AlertTriangle} title="Couldn't load reminders" description={error} />
      ) : summary.totalCount === 0 ? (
        <EmptyState
          icon={BellOff}
          title="You're all clear"
          description="Nothing overdue, due today, or slipping. Plan ahead or take a breather."
          className="py-12"
        />
      ) : (
        <div className="space-y-6">
          {summary.overdueTasks.length > 0 ? (
            <SectionCard title="Overdue" icon={AlertTriangle} count={summary.overdueTasks.length}>
              <div className="space-y-2">
                {summary.overdueTasks.map((task) => (
                  <ReminderTaskRow key={task.id} task={task} project={projectFor(task)} />
                ))}
              </div>
            </SectionCard>
          ) : null}

          {summary.dueTodayTasks.length > 0 ? (
            <SectionCard title="Due today" icon={CalendarClock} count={summary.dueTodayTasks.length}>
              <div className="space-y-2">
                {summary.dueTodayTasks.map((task) => (
                  <ReminderTaskRow key={task.id} task={task} project={projectFor(task)} />
                ))}
              </div>
            </SectionCard>
          ) : null}

          {summary.upcomingTasks.length > 0 ? (
            <SectionCard
              title="Upcoming (next 7 days)"
              icon={CalendarDays}
              count={summary.upcomingTasks.length}
            >
              <div className="space-y-2">
                {summary.upcomingTasks.map((task) => (
                  <ReminderTaskRow key={task.id} task={task} project={projectFor(task)} />
                ))}
              </div>
            </SectionCard>
          ) : null}

          {summary.slippingProjects.length > 0 ? (
            <SectionCard
              title="Slipping projects"
              icon={TrendingDown}
              count={summary.slippingProjects.length}
            >
              <div className="space-y-2">
                {summary.slippingProjects.map((project) => (
                  <ReminderProjectRow key={project.id} project={project} variant="slipping" />
                ))}
              </div>
            </SectionCard>
          ) : null}

          {summary.upcomingProjectDeadlines.length > 0 ? (
            <SectionCard
              title="Upcoming project deadlines (next 14 days)"
              icon={FolderKanban}
              count={summary.upcomingProjectDeadlines.length}
            >
              <div className="space-y-2">
                {summary.upcomingProjectDeadlines.map((project) => (
                  <ReminderProjectRow key={project.id} project={project} variant="deadline" />
                ))}
              </div>
            </SectionCard>
          ) : null}
        </div>
      )}
    </div>
  );
}
