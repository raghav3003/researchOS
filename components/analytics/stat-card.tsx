import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type StatTone = "default" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<StatTone, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

interface StatCardProps {
  label: string;
  /** Main figure; pass a string when you need a unit (e.g. "72%"). */
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: StatTone;
}

/** A single compact metric tile for the analytics overview grid. */
export function StatCard({ label, value, hint, icon: Icon, tone = "default" }: StatCardProps) {
  return (
    <Card size="sm" className="transition-colors duration-200 hover:ring-foreground/20">
      <CardContent className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <Icon className="size-4 text-muted-foreground" aria-hidden />
        </div>
        <p className={cn("text-2xl font-semibold tracking-tight tabular-nums", TONE_CLASSES[tone])}>
          {value}
        </p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}
