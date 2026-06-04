import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowRight, Bell, CircleAlert, TriangleAlert } from "lucide-react";

import type { Reminder, ReminderSeverity } from "@/lib/reminders";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { cn } from "@/lib/utils";

const SEVERITY: Record<ReminderSeverity, { icon: LucideIcon; className: string }> = {
  danger: { icon: CircleAlert, className: "text-danger" },
  warning: { icon: TriangleAlert, className: "text-warning" },
  info: { icon: Bell, className: "text-primary" },
};

/** How many reminders to surface inline before deferring to the full page. */
const PREVIEW_LIMIT = 2;

/**
 * Summary-first reminder center: the two most urgent derived reminders, a total
 * count, and a link to the full actionable reminders surface (/reminders).
 * Kept calm and uncluttered — quick actions live on the reminders page.
 */
export function ReminderCenter({ reminders }: { reminders: Reminder[] }) {
  const preview = reminders.slice(0, PREVIEW_LIMIT);
  const extra = reminders.length - preview.length;

  return (
    <SectionCard title="Reminders" icon={Bell} count={reminders.length}>
      {reminders.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No reminders"
          description="Nothing needs your attention right now."
        />
      ) : (
        <div className="space-y-3">
          <ul className="space-y-2">
            {preview.map((reminder) => {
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

          {extra > 0 ? (
            <p className="text-xs text-muted-foreground">
              +{extra} more {extra === 1 ? "reminder" : "reminders"}
            </p>
          ) : null}

          <Link
            href="/reminders"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Review all reminders
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </SectionCard>
  );
}
