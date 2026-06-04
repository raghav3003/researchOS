"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, BookOpen, Plus } from "lucide-react";

import type { Resource } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { LoadingList } from "@/components/shared/loading-list";
import { ALL_FILTER } from "@/components/shared/filter-select";
import {
  DEFAULT_RESOURCE_FILTERS,
  ResourceFilters,
  type ResourceFilterValues,
} from "@/components/resources/resource-filters";
import { ResourceListItem } from "@/components/resources/resource-list-item";
import { ResourceFormDialog } from "@/components/resources/resource-form-dialog";
import { PRIORITY_RANK } from "@/lib/labels";
import { useResources } from "@/lib/store/hooks";

function sortResources(a: Resource, b: Resource): number {
  const doneA = a.status === "skipped" || a.status === "implemented" || a.status === "summarized";
  const doneB = b.status === "skipped" || b.status === "implemented" || b.status === "summarized";
  if (doneA !== doneB) return doneA ? 1 : -1;
  return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
}

export function ResourceList() {
  const { resources, projects, hydrated, error } = useResources();
  const [filters, setFilters] = useState<ResourceFilterValues>(DEFAULT_RESOURCE_FILTERS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Resource | undefined>(undefined);

  const filtered = useMemo(
    () =>
      resources.filter(
        (resource) =>
          (filters.status === ALL_FILTER || resource.status === filters.status) &&
          (filters.type === ALL_FILTER || resource.resourceType === filters.type) &&
          (filters.area === ALL_FILTER || resource.area === filters.area) &&
          (filters.priority === ALL_FILTER || resource.priority === filters.priority),
      ),
    [resources, filters],
  );

  const groups = useMemo(() => {
    const byProject = new Map<string, Resource[]>();
    const unassigned: Resource[] = [];
    for (const resource of filtered) {
      if (resource.projectId) {
        const list = byProject.get(resource.projectId) ?? [];
        list.push(resource);
        byProject.set(resource.projectId, list);
      } else {
        unassigned.push(resource);
      }
    }

    const result: { key: string; title: string; resources: Resource[] }[] = [];
    for (const project of projects) {
      const list = byProject.get(project.id);
      if (list && list.length > 0) {
        result.push({ key: project.id, title: project.title, resources: list.sort(sortResources) });
      }
    }
    if (unassigned.length > 0) {
      result.push({ key: "unassigned", title: "Unassigned", resources: unassigned.sort(sortResources) });
    }
    return result;
  }, [filtered, projects]);

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }

  function openEdit(resource: Resource) {
    setEditing(resource);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resources"
        description="Papers, courses, docs, and repos to work through."
        action={
          <Button onClick={openAdd}>
            <Plus aria-hidden />
            New resource
          </Button>
        }
      />

      {!hydrated ? (
        <LoadingList />
      ) : resources.length === 0 ? (
        error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load resources"
            description={error}
          />
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No resources yet"
            description="Add a paper or course to start your reading queue."
          />
        )
      ) : (
        <>
          <ResourceFilters values={filters} onChange={setFilters} />

          {groups.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No resources match these filters"
              description="Try clearing a filter to see more."
            />
          ) : (
            <div className="space-y-6">
              {groups.map((group) => (
                <section key={group.key} className="space-y-2">
                  <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    {group.title}
                    <span className="text-xs text-muted-foreground/70">
                      {group.resources.length}
                    </span>
                  </h2>
                  <div className="space-y-2">
                    {group.resources.map((resource) => (
                      <ResourceListItem key={resource.id} resource={resource} onEdit={openEdit} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      <ResourceFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        resource={editing}
        projects={projects}
      />
    </div>
  );
}
