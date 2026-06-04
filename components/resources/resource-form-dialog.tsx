"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Project, Resource } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import {
  AREA_OPTIONS,
  PRIORITY_OPTIONS,
  RESOURCE_DEPTH_OPTIONS,
  RESOURCE_STATUS_OPTIONS,
  RESOURCE_TYPE_OPTIONS,
} from "@/lib/labels";
import { UNASSIGNED, resourceFormSchema } from "@/lib/validators";
import { useResources } from "@/lib/store/hooks";

interface ResourceFormState {
  title: string;
  resourceType: string;
  url: string;
  area: string;
  priority: string;
  depth: string;
  status: string;
  estimatedMinutes: string;
  projectId: string;
  notes: string;
  summary: string;
  keyTakeaways: string;
}

function initialState(resource?: Resource): ResourceFormState {
  return {
    title: resource?.title ?? "",
    resourceType: resource?.resourceType ?? "paper",
    url: resource?.url ?? "",
    area: resource?.area ?? "research",
    priority: resource?.priority ?? "medium",
    depth: resource?.depth ?? "medium",
    status: resource?.status ?? "to_read",
    estimatedMinutes: resource?.estimatedMinutes?.toString() ?? "",
    projectId: resource?.projectId ?? UNASSIGNED,
    notes: resource?.notes ?? "",
    summary: resource?.summary ?? "",
    keyTakeaways: resource?.keyTakeaways ?? "",
  };
}

interface ResourceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource?: Resource;
  projects: Project[];
}

export function ResourceFormDialog({
  open,
  onOpenChange,
  resource,
  projects,
}: ResourceFormDialogProps) {
  const { addResource, updateResource } = useResources();
  const [form, setForm] = useState<ResourceFormState>(() => initialState(resource));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Reset the form when the dialog transitions to open (fresh add or edit).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initialState(resource));
      setErrors({});
      setSubmitting(false);
    }
  }

  const set = <K extends keyof ResourceFormState>(key: K, value: ResourceFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const projectOptions = [
    { value: UNASSIGNED, label: "Unassigned" },
    ...projects.map((project) => ({ value: project.id, label: project.title })),
  ];

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = resourceFormSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors(
        Object.fromEntries(
          Object.entries(fieldErrors).map(([key, value]) => [key, value?.[0] ?? ""]),
        ),
      );
      return;
    }

    setSubmitting(true);
    const ok = resource
      ? await updateResource(resource.id, result.data)
      : await addResource(result.data);
    setSubmitting(false);
    // Keep the dialog (and the user's input) open if the write failed; the
    // error is surfaced by the store's error banner.
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{resource ? "Edit resource" : "New resource"}</DialogTitle>
          <DialogDescription>
            {resource
              ? "Update the details of this resource."
              : "Track a paper, course, doc, or repo."}
          </DialogDescription>
        </DialogHeader>

        <form id="resource-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Title" htmlFor="resource-title" error={errors.title}>
            <Input
              id="resource-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="What are you reading or studying?"
              autoFocus
            />
          </FormField>

          <FormField label="URL" htmlFor="resource-url" optional error={errors.url}>
            <Input
              id="resource-url"
              type="url"
              value={form.url}
              onChange={(event) => set("url", event.target.value)}
              placeholder="https://…"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Type"
              value={form.resourceType}
              onValueChange={(value) => set("resourceType", value)}
              options={RESOURCE_TYPE_OPTIONS}
            />
            <SelectField
              label="Status"
              value={form.status}
              onValueChange={(value) => set("status", value)}
              options={RESOURCE_STATUS_OPTIONS}
            />
            <SelectField
              label="Area"
              value={form.area}
              onValueChange={(value) => set("area", value)}
              options={AREA_OPTIONS}
            />
            <SelectField
              label="Priority"
              value={form.priority}
              onValueChange={(value) => set("priority", value)}
              options={PRIORITY_OPTIONS}
            />
            <SelectField
              label="Depth"
              value={form.depth}
              onValueChange={(value) => set("depth", value)}
              options={RESOURCE_DEPTH_OPTIONS}
            />
            <SelectField
              label="Project"
              value={form.projectId}
              onValueChange={(value) => set("projectId", value)}
              options={projectOptions}
              optional
            />
          </div>

          <FormField
            label="Est. minutes"
            htmlFor="resource-est"
            optional
            error={errors.estimatedMinutes}
          >
            <Input
              id="resource-est"
              type="number"
              min={0}
              value={form.estimatedMinutes}
              onChange={(event) => set("estimatedMinutes", event.target.value)}
              placeholder="e.g. 90"
            />
          </FormField>

          <FormField label="Notes" htmlFor="resource-notes" optional>
            <Textarea
              id="resource-notes"
              value={form.notes}
              onChange={(event) => set("notes", event.target.value)}
              placeholder="Why this matters, where you left off."
            />
          </FormField>

          <FormField label="Summary" htmlFor="resource-summary" optional>
            <Textarea
              id="resource-summary"
              value={form.summary}
              onChange={(event) => set("summary", event.target.value)}
              placeholder="A short summary once you've read it."
            />
          </FormField>

          <FormField label="Key takeaways" htmlFor="resource-takeaways" optional>
            <Textarea
              id="resource-takeaways"
              value={form.keyTakeaways}
              onChange={(event) => set("keyTakeaways", event.target.value)}
              placeholder="The points worth remembering."
            />
          </FormField>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" form="resource-form" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {resource ? "Save changes" : "Create resource"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
