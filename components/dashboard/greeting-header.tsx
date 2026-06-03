import { format } from "date-fns";

interface GreetingHeaderProps {
  greeting: string;
  topTaskCount: number;
  overdueCount: number;
}

function buildSummary(topTaskCount: number, overdueCount: number): string {
  if (topTaskCount === 0 && overdueCount === 0) {
    return "You're all caught up. A calm, open day ahead.";
  }

  const parts: string[] = [];
  if (topTaskCount > 0) {
    parts.push(`${topTaskCount} priority ${topTaskCount === 1 ? "task" : "tasks"} to focus on`);
  }
  if (overdueCount > 0) {
    parts.push(`${overdueCount} overdue`);
  }
  return `You have ${parts.join(" and ")} today.`;
}

/** Morning Command Center header: greeting, date, and a one-line summary. */
export function GreetingHeader({ greeting, topTaskCount, overdueCount }: GreetingHeaderProps) {
  const today = new Date();

  return (
    <header className="space-y-1">
      <p className="text-sm text-muted-foreground">{format(today, "EEEE, MMMM d")}</p>
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        {greeting} — Morning Command Center
      </h1>
      <p className="text-sm text-muted-foreground">{buildSummary(topTaskCount, overdueCount)}</p>
    </header>
  );
}
