"use client";

import Link from "next/link";
import { CalendarClock, ExternalLink, TrendingDown } from "lucide-react";

import type { Project } from "@/types";
import { ProjectStatusBadge } from "@/components/dashboard/badges";
import { Button } from "@/components/ui/button";
import { formatDueLabel } from "@/lib/dates";

interface ReminderProjectRowProps {
  project: Project;
  /** Show the "slipping" indicator instead of a deadline countdown. */
  variant: "slipping" | "deadline";
}

/** One actionable reminder for a project: status, context, and open-project. */
export function ReminderProjectRow({ project, variant }: ReminderProjectRowProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10">
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-sm font-medium text-foreground">{project.title}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <ProjectStatusBadge status={project.status} />
          {variant === "slipping" ? (
            <span className="inline-flex items-center gap-1 text-xs text-warning">
              <TrendingDown className="size-3" aria-hidden />
              Behind expected pace
            </span>
          ) : project.deadline ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarClock className="size-3" aria-hidden />
              Due {formatDueLabel(project.deadline)}
            </span>
          ) : null}
        </div>
      </div>

      <Button variant="ghost" size="sm" asChild className="shrink-0">
        <Link href={`/projects/${project.id}`} aria-label={`Open project "${project.title}"`}>
          <ExternalLink aria-hidden />
          Open
        </Link>
      </Button>
    </div>
  );
}
