"use client";

import { ResponsiveContainer } from "recharts";

import { EmptyState } from "@/components/layout/empty-state";

/**
 * Shared chart helpers for the analytics page. Colors reference the theme tokens
 * (with oklch fallbacks for the accent hues) so charts stay on-palette in dark
 * mode without re-deriving Tailwind classes.
 */
export const CHART_COLORS = {
  primary: "var(--color-primary)",
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  danger: "var(--color-danger)",
  muted: "var(--color-muted-foreground)",
} as const;

/** Distinct, theme-aligned hues for multi-series charts (pies, etc.). */
export const CHART_PALETTE = [
  "var(--color-primary)",
  "oklch(0.7 0.12 230)",
  "oklch(0.72 0.15 162)",
  "oklch(0.8 0.13 80)",
  "oklch(0.7 0.15 12)",
  "var(--color-muted-foreground)",
] as const;

export const AXIS_TICK = { fill: "var(--color-muted-foreground)", fontSize: 12 } as const;

interface TooltipDatum {
  name?: string;
  value?: number | string;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipDatum[];
  label?: string | number;
  /** Optional suffix on the value, e.g. "%". */
  valueSuffix?: string;
}

/** Compact, theme-styled tooltip used across the analytics charts. */
export function ChartTooltip({ active, payload, label, valueSuffix }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0];
  return (
    <div className="rounded-lg bg-popover px-3 py-2 text-xs shadow-md ring-1 ring-foreground/10">
      {label !== undefined ? (
        <p className="font-medium text-foreground">{label}</p>
      ) : null}
      <p className="text-muted-foreground">
        {datum.name ? `${datum.name}: ` : ""}
        <span className="font-medium text-foreground">
          {datum.value}
          {valueSuffix ?? ""}
        </span>
      </p>
    </div>
  );
}

interface ChartFrameProps {
  /** Renders an empty state instead of the chart when there is no data. */
  hasData: boolean;
  emptyLabel?: string;
  /** Tailwind height class for the chart area. */
  heightClassName?: string;
  children: React.ReactElement;
}

/** Fixed-height responsive wrapper with a built-in empty state. */
export function ChartFrame({
  hasData,
  emptyLabel = "No data yet",
  heightClassName = "h-64",
  children,
}: ChartFrameProps) {
  if (!hasData) {
    return <EmptyState title={emptyLabel} className="py-10" />;
  }
  return (
    <div className={heightClassName}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}
