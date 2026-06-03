import { buildDashboardViewModel } from "@/lib/dashboard";
import {
  mockProjects,
  mockResources,
  mockSprintTasks,
  mockSprints,
  mockTasks,
} from "@/lib/mock/dashboard";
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

export default function DashboardPage() {
  const view = buildDashboardViewModel({
    tasks: mockTasks,
    projects: mockProjects,
    resources: mockResources,
    sprints: mockSprints,
    sprintTasks: mockSprintTasks,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 duration-500 animate-in fade-in sm:p-6 lg:p-8">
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
