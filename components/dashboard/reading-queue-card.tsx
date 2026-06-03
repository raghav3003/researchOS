import { BookOpen } from "lucide-react";

import type { Resource } from "@/types";
import { AreaBadge, PriorityBadge } from "@/components/dashboard/badges";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RESOURCE_STATUS_LABELS } from "@/lib/labels";

/** Papers, courses, and docs still worth reading. */
export function ReadingQueueCard({ resources }: { resources: Resource[] }) {
  return (
    <SectionCard title="Reading queue" icon={BookOpen} count={resources.length}>
      {resources.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Your queue is clear"
          description="Add papers or courses to read next."
        />
      ) : (
        <div className="flex flex-col">
          {resources.map((resource, index) => (
            <div key={resource.id}>
              {index > 0 ? <Separator /> : null}
              <div className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0 space-y-1.5">
                  <p className="truncate text-sm font-medium text-foreground">{resource.title}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <PriorityBadge priority={resource.priority} />
                    <AreaBadge area={resource.area} />
                  </div>
                </div>
                <Badge variant="outline" className="shrink-0">
                  {RESOURCE_STATUS_LABELS[resource.status]}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
