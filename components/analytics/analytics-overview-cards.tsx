import {
  AlertTriangle,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  FolderKanban,
  ListChecks,
  Percent,
  TrendingDown,
} from "lucide-react";

import type { OverviewMetrics } from "@/lib/analytics";
import { StatCard } from "@/components/analytics/stat-card";

/** Headline metric grid at the top of the analytics page. */
export function AnalyticsOverviewCards({ overview }: { overview: OverviewMetrics }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <StatCard label="Total tasks" value={overview.totalTasks} icon={ListChecks} />
      <StatCard
        label="Completed"
        value={overview.completedTasks}
        icon={CheckCircle2}
        tone="success"
      />
      <StatCard
        label="Completion rate"
        value={`${overview.completionRate}%`}
        hint="of non-skipped tasks"
        icon={Percent}
      />
      <StatCard
        label="Overdue tasks"
        value={overview.overdueTasks}
        icon={AlertTriangle}
        tone={overview.overdueTasks > 0 ? "danger" : "default"}
      />
      <StatCard label="Active projects" value={overview.activeProjects} icon={FolderKanban} />
      <StatCard
        label="Slipping projects"
        value={overview.slippingProjects}
        icon={TrendingDown}
        tone={overview.slippingProjects > 0 ? "warning" : "default"}
      />
      <StatCard label="Reading queue" value={overview.readingQueueCount} icon={BookOpen} />
      <StatCard
        label="Current sprint"
        value={
          overview.currentSprintProgress === null
            ? "—"
            : `${overview.currentSprintProgress}%`
        }
        hint={overview.currentSprintProgress === null ? "No active sprint" : "complete"}
        icon={CalendarRange}
      />
    </div>
  );
}
