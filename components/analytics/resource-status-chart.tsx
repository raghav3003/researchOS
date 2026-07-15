"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen } from "lucide-react";

import type { CategoryCount } from "@/lib/analytics";
import type { ResourceStatus } from "@/types";
import { SectionCard } from "@/components/dashboard/section-card";
import { AXIS_TICK, CHART_COLORS, ChartFrame, ChartTooltip } from "@/components/analytics/chart-kit";

/** Horizontal bar chart of resources grouped by reading status. */
export function ResourceStatusChart({ data }: { data: CategoryCount<ResourceStatus>[] }) {
  const hasData = data.some((datum) => datum.count > 0);

  return (
    <SectionCard title="Resources by status" icon={BookOpen}>
      <ChartFrame hasData={hasData} emptyLabel="No resources yet" heightClassName="h-72">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
        >
          <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={80}
          />
          <Tooltip cursor={{ fill: "var(--color-muted)", opacity: 0.4 }} content={<ChartTooltip />} />
          <Bar
            dataKey="count"
            name="Resources"
            fill={CHART_COLORS.primary}
            radius={[0, 4, 4, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ChartFrame>
    </SectionCard>
  );
}
