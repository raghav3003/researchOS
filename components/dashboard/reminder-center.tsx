import type { LucideIcon } from "lucide-react";
import { Bell, CircleAlert, TriangleAlert } from "lucide-react";

import type { Reminder, ReminderSeverity } from "@/lib/reminders";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { cn } from "@/lib/utils";

const SEVERITY: Record<ReminderSeverity, { icon: LucideIcon; className: string }> = {
  danger: { icon: CircleAlert, className: "text-danger" },
  warning: { icon: TriangleAlert, className: "text-warning" },
  info: { icon: Bell, className: "text-primary" },
};

/** Derived in-app reminders: overdue, due today, slipping, upcoming, review. */
export function ReminderCenter({ reminders }: { reminders: Reminder[] }) {
  return (
    <SectionCard title="Reminders" icon={Bell} count={reminders.length}>
      {reminders.length === 0 ? (
        <EmptyState icon={Bell} title="No reminders" description="Nothing needs your attention right now." />
      ) : (
        <ul className="space-y-2">
          {reminders.map((reminder) => {
            const { icon: Icon, className } = SEVERITY[reminder.severity];
            return (
              <li
                key={reminder.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2.5"
              >
                <Icon className={cn("mt-0.5 size-4 shrink-0", className)} aria-hidden />
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{reminder.title}</p>
                  <p className="text-xs text-muted-foreground">{reminder.message}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
