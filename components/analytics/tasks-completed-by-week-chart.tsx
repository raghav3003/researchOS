"use client";

import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { TrendingUp } from "lucide-react";

import type { WeekCount } from "@/lib/analytics";
import { SectionCard } from "@/components/dashboard/section-card";
import { AXIS_TICK, CHART_COLORS, ChartFrame, ChartTooltip } from "@/components/analytics/chart-kit";

/** Tasks completed per week over the trailing window. */
export function TasksCompletedByWeekChart({ data }: { data: WeekCount[] }) {
  const hasData = data.some((datum) => datum.count > 0);

  return (
    <SectionCard title="Tasks completed by week" icon={TrendingUp}>
      <ChartFrame
        hasData={hasData}
        emptyLabel="No completed tasks in this window"
      >
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} />
          <Line
            type="monotone"
            dataKey="count"
            name="Completed"
            stroke={CHART_COLORS.primary}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS.primary }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ChartFrame>
    </SectionCard>
  );
}
