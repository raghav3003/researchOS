import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  icon: LucideIcon;
  /** Optional count shown as a subtle badge next to the title. */
  count?: number;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Consistent dashboard card shell: icon + title + optional count, then content. */
export function SectionCard({
  title,
  icon: Icon,
  count,
  action,
  className,
  children,
}: SectionCardProps) {
  return (
    <Card
      className={cn(
        "h-full transition-colors duration-200 hover:ring-foreground/20",
        className,
      )}
    >
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <Icon className="size-4 text-muted-foreground" aria-hidden />
          <span>{title}</span>
          {typeof count === "number" ? (
            <Badge variant="secondary" className="ml-1">
              {count}
            </Badge>
          ) : null}
        </CardTitle>
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
