"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";

import type { Resource } from "@/types";
import {
  AreaBadge,
  PriorityBadge,
  ResourceDepthBadge,
  ResourceTypeBadge,
} from "@/components/dashboard/badges";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RESOURCE_STATUS_OPTIONS } from "@/lib/labels";
import { useResources } from "@/lib/local-store/hooks";

export function ResourceListItem({
  resource,
  onEdit,
}: {
  resource: Resource;
  onEdit: (resource: Resource) => void;
}) {
  const { setResourceStatus, deleteResource } = useResources();

  function handleDelete() {
    if (window.confirm(`Delete "${resource.title}"?`)) {
      deleteResource(resource.id);
    }
  }

  return (
    <div className="flex items-start gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10 transition-colors hover:ring-foreground/20">
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <p className="min-w-0 truncate text-sm font-medium text-foreground">
            {resource.title}
          </p>
          {resource.url ? (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-muted-foreground hover:text-foreground"
              aria-label={`Open ${resource.title} in a new tab`}
            >
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <ResourceTypeBadge type={resource.resourceType} />
          <PriorityBadge priority={resource.priority} />
          <AreaBadge area={resource.area} />
          <ResourceDepthBadge depth={resource.depth} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Select
          value={resource.status}
          onValueChange={(value) => setResourceStatus(resource.id, value as Resource["status"])}
        >
          <SelectTrigger size="sm" aria-label="Update reading status" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RESOURCE_STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="ghost" size="icon-sm" aria-label="Edit resource" onClick={() => onEdit(resource)}>
          <Pencil aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Delete resource" onClick={handleDelete}>
          <Trash2 aria-hidden />
        </Button>
      </div>
    </div>
  );
}
