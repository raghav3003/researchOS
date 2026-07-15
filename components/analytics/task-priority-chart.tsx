"use client";

import { Cell, Legend, Pie, PieChart, Tooltip } from "recharts";
import { Flag } from "lucide-react";

import type { CategoryCount } from "@/lib/analytics";
import type { Priority } from "@/types";
import { SectionCard } from "@/components/dashboard/section-card";
import { CHART_PALETTE, ChartFrame, ChartTooltip } from "@/components/analytics/chart-kit";

/** Donut of task counts by priority. */
export function TaskPriorityChart({ data }: { data: CategoryCount<Priority>[] }) {
  const slices = data.filter((datum) => datum.count > 0);

  return (
    <SectionCard title="Task priority" icon={Flag}>
      <ChartFrame hasData={slices.length > 0} emptyLabel="No tasks yet">
        <PieChart>
          <Pie
            data={slices}
            dataKey="count"
            nameKey="label"
            innerRadius="55%"
            outerRadius="80%"
            paddingAngle={2}
            stroke="var(--color-card)"
          >
            {slices.map((datum, index) => (
              <Cell key={datum.key} fill={CHART_PALETTE[index % CHART_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
          />
        </PieChart>
      </ChartFrame>
    </SectionCard>
  );
}
