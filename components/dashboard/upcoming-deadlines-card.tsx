import { CalendarClock, FolderKanban, ListChecks } from "lucide-react";

import type { DeadlineItem } from "@/lib/reminders";
import { PriorityBadge } from "@/components/dashboard/badges";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatDueLabel } from "@/lib/dates";

/** Task due dates + project deadlines coming up in the next two weeks. */
export function UpcomingDeadlinesCard({ deadlines }: { deadlines: DeadlineItem[] }) {
  return (
    <SectionCard title="Upcoming deadlines" icon={CalendarClock} count={deadlines.length}>
      {deadlines.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="Nothing due soon"
          description="No deadlines in the next two weeks."
        />
      ) : (
        <div className="flex flex-col">
          {deadlines.map((item, index) => {
            const Icon = item.kind === "project" ? FolderKanban : ListChecks;
            return (
              <div key={`${item.kind}-${item.id}`}>
                {index > 0 ? <Separator /> : null}
                <div className="flex items-start justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-start gap-2">
                    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                      <PriorityBadge priority={item.priority} />
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-medium text-foreground">{formatDueLabel(item.date)}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(item.date)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
