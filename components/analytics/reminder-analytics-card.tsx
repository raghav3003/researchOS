import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CalendarDays,
  Clock,
  TrendingDown,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { ReminderSummary } from "@/lib/reminders";
import { SectionCard } from "@/components/dashboard/section-card";
import { cn } from "@/lib/utils";

interface ReminderStat {
  label: string;
  count: number;
  icon: LucideIcon;
  /** Highlight in danger/warning tint when the count is non-zero. */
  tone: "danger" | "warning" | "info";
}

const TONE_CLASSES: Record<ReminderStat["tone"], string> = {
  danger: "text-danger",
  warning: "text-warning",
  info: "text-muted-foreground",
};

function StatRow({ stat }: { stat: ReminderStat }) {
  const active = stat.count > 0;
  const Icon = stat.icon;
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/30 px-3 py-2">
      <span className="flex items-center gap-2 text-sm text-foreground">
        <Icon
          className={cn("size-4", active ? TONE_CLASSES[stat.tone] : "text-muted-foreground")}
          aria-hidden
        />
        {stat.label}
      </span>
      <span
        className={cn(
          "text-sm font-semibold tabular-nums",
          active ? TONE_CLASSES[stat.tone] : "text-muted-foreground",
        )}
      >
        {stat.count}
      </span>
    </div>
  );
}

/** Derived reminder counts (reuses the reminder summary selectors). */
export function ReminderAnalyticsCard({ summary }: { summary: ReminderSummary }) {
  const stats: ReminderStat[] = [
    { label: "Overdue tasks", count: summary.overdueTasks.length, icon: AlertTriangle, tone: "danger" },
    { label: "Due today", count: summary.dueTodayTasks.length, icon: Clock, tone: "warning" },
    { label: "Upcoming tasks", count: summary.upcomingTasks.length, icon: CalendarDays, tone: "info" },
    { label: "Slipping projects", count: summary.slippingProjects.length, icon: TrendingDown, tone: "warning" },
    {
      label: "Upcoming deadlines",
      count: summary.upcomingProjectDeadlines.length,
      icon: CalendarClock,
      tone: "info",
    },
  ];

  return (
    <SectionCard title="Attention needed" icon={Bell}>
      <div className="space-y-2">
        {stats.map((stat) => (
          <StatRow key={stat.label} stat={stat} />
        ))}
      </div>
    </SectionCard>
  );
}
