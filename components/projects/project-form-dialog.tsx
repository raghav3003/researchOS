"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Goal, Project } from "@/types";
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
import { PRIORITY_OPTIONS, PROJECT_STATUS_OPTIONS } from "@/lib/labels";
import { UNASSIGNED, projectFormSchema } from "@/lib/validators";
import { useProjects } from "@/lib/store/hooks";

interface ProjectFormState {
  title: string;
  description: string;
  status: string;
  priority: string;
  deadline: string;
  githubUrl: string;
  reportUrl: string;
  goalId: string;
}

function initialState(project?: Project): ProjectFormState {
  return {
    title: project?.title ?? "",
    description: project?.description ?? "",
    status: project?.status ?? "active",
    priority: project?.priority ?? "medium",
    deadline: project?.deadline ? project.deadline.slice(0, 10) : "",
    githubUrl: project?.githubUrl ?? "",
    reportUrl: project?.reportUrl ?? "",
    goalId: project?.goalId ?? UNASSIGNED,
  };
}

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project;
  goals: Goal[];
}

export function ProjectFormDialog({ open, onOpenChange, project, goals }: ProjectFormDialogProps) {
  const { addProject, updateProject } = useProjects();
  const [form, setForm] = useState<ProjectFormState>(() => initialState(project));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Reset the form when the dialog transitions to open (fresh add or edit).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initialState(project));
      setErrors({});
      setSubmitting(false);
    }
  }

  const set = <K extends keyof ProjectFormState>(key: K, value: ProjectFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const goalOptions = [
    { value: UNASSIGNED, label: "No goal" },
    ...goals.map((goal) => ({ value: goal.id, label: goal.title })),
  ];

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = projectFormSchema.safeParse(form);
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
    const ok = project
      ? await updateProject(project.id, result.data)
      : await addProject(result.data);
    setSubmitting(false);
    // Keep the dialog (and the user's input) open if the write failed; the
    // error is surfaced by the store's error banner.
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{project ? "Edit project" : "New project"}</DialogTitle>
          <DialogDescription>
            {project
              ? "Update the details of this project."
              : "Group related tasks and resources under a project."}
          </DialogDescription>
        </DialogHeader>

        <form id="project-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Title" htmlFor="project-title" error={errors.title}>
            <Input
              id="project-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="What are you building or researching?"
              autoFocus
            />
          </FormField>

          <FormField label="Description" htmlFor="project-description" optional>
            <Textarea
              id="project-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="The goal of this project."
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Status"
              value={form.status}
              onValueChange={(value) => set("status", value)}
              options={PROJECT_STATUS_OPTIONS}
            />
            <SelectField
              label="Priority"
              value={form.priority}
              onValueChange={(value) => set("priority", value)}
              options={PRIORITY_OPTIONS}
            />
            <SelectField
              label="Goal"
              value={form.goalId}
              onValueChange={(value) => set("goalId", value)}
              options={goalOptions}
              optional
            />
            <FormField label="Deadline" htmlFor="project-deadline" optional error={errors.deadline}>
              <Input
                id="project-deadline"
                type="date"
                value={form.deadline}
                onChange={(event) => set("deadline", event.target.value)}
              />
            </FormField>
          </div>

          <FormField label="GitHub URL" htmlFor="project-github" optional error={errors.githubUrl}>
            <Input
              id="project-github"
              type="url"
              value={form.githubUrl}
              onChange={(event) => set("githubUrl", event.target.value)}
              placeholder="https://github.com/…"
            />
          </FormField>

          <FormField label="Report URL" htmlFor="project-report" optional error={errors.reportUrl}>
            <Input
              id="project-report"
              type="url"
              value={form.reportUrl}
              onChange={(event) => set("reportUrl", event.target.value)}
              placeholder="https://…"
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
          <Button type="submit" form="project-form" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {project ? "Save changes" : "Create project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
