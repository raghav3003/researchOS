"use client";

import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from "recharts";
import { ListChecks } from "lucide-react";

import type { CategoryCount } from "@/lib/analytics";
import type { TaskStatus } from "@/types";
import { SectionCard } from "@/components/dashboard/section-card";
import { AXIS_TICK, CHART_COLORS, ChartFrame, ChartTooltip } from "@/components/analytics/chart-kit";

const STATUS_COLORS: Record<TaskStatus, string> = {
  not_started: CHART_COLORS.muted,
  in_progress: CHART_COLORS.primary,
  blocked: CHART_COLORS.danger,
  done: CHART_COLORS.success,
  deferred: CHART_COLORS.muted,
  skipped: CHART_COLORS.muted,
};

/** Bar chart of how many tasks sit in each status. */
export function TaskStatusChart({ data }: { data: CategoryCount<TaskStatus>[] }) {
  const hasData = data.some((datum) => datum.count > 0);

  return (
    <SectionCard title="Task status" icon={ListChecks}>
      <ChartFrame hasData={hasData} emptyLabel="No tasks yet">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={-20}
            textAnchor="end"
            height={48}
          />
          <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip cursor={{ fill: "var(--color-muted)", opacity: 0.4 }} content={<ChartTooltip />} />
          <Bar dataKey="count" name="Tasks" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {data.map((datum) => (
              <Cell key={datum.key} fill={STATUS_COLORS[datum.key]} />
            ))}
          </Bar>
        </BarChart>
      </ChartFrame>
    </SectionCard>
  );
}
