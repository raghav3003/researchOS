"use client";

import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from "recharts";
import { Activity } from "lucide-react";

import type { AreaSummary } from "@/lib/progress";
import { SectionCard } from "@/components/dashboard/section-card";
import { AREA_LABELS } from "@/lib/labels";
import { AXIS_TICK, CHART_COLORS, ChartFrame, ChartTooltip } from "@/components/analytics/chart-kit";

interface AreaDatum {
  label: string;
  progress: number;
  completed: number;
  total: number;
}

/** Horizontal bars of average progress per area, with done/total counts. */
export function ProgressByAreaAnalytics({ summaries }: { summaries: AreaSummary[] }) {
  const data: AreaDatum[] = summaries.map((summary) => ({
    label: AREA_LABELS[summary.area],
    progress: summary.progress,
    completed: summary.completed,
    total: summary.total,
  }));

  return (
    <SectionCard title="Progress by area" icon={Activity}>
      <ChartFrame
        hasData={data.length > 0}
        emptyLabel="Add tasks to see area progress"
        heightClassName="h-72"
      >
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 4, right: 36, bottom: 4, left: 8 }}
        >
          <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={72}
          />
          <Tooltip
            cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
            content={<ChartTooltip valueSuffix="%" />}
          />
          <Bar
            dataKey="progress"
            name="Progress"
            fill={CHART_COLORS.primary}
            radius={[0, 4, 4, 0]}
            maxBarSize={28}
          >
            <LabelList
              dataKey="progress"
              position="right"
              formatter={(value) => `${value}%`}
              className="fill-muted-foreground text-xs"
            />
          </Bar>
        </BarChart>
      </ChartFrame>
    </SectionCard>
  );
}
