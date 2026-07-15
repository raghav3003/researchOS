"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Project, Task } from "@/types";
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
  TASK_STATUS_OPTIONS,
} from "@/lib/labels";
import { UNASSIGNED, taskFormSchema } from "@/lib/validators";
import { useTasks } from "@/lib/store/hooks";

interface TaskFormState {
  title: string;
  description: string;
  area: string;
  status: string;
  priority: string;
  projectId: string;
  dueDate: string;
  estimatedMinutes: string;
  progress: string;
  notes: string;
}

function initialState(task?: Task, defaultStatus?: Task["status"]): TaskFormState {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    area: task?.area ?? "research",
    status: task?.status ?? defaultStatus ?? "not_started",
    priority: task?.priority ?? "medium",
    projectId: task?.projectId ?? UNASSIGNED,
    dueDate: task?.dueDate ?? "",
    estimatedMinutes: task?.estimatedMinutes?.toString() ?? "",
    progress: task?.progress?.toString() ?? "",
    notes: task?.notes ?? "",
  };
}

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided, the dialog edits this task; otherwise it creates a new one. */
  task?: Task;
  /** Initial status for new tasks (e.g. the board column the add came from). */
  defaultStatus?: Task["status"];
  projects: Project[];
}

export function TaskFormDialog({
  open,
  onOpenChange,
  task,
  defaultStatus,
  projects,
}: TaskFormDialogProps) {
  const { addTask, updateTask } = useTasks();
  const [form, setForm] = useState<TaskFormState>(() => initialState(task, defaultStatus));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Reset the form when the dialog transitions to open (fresh add or edit).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initialState(task, defaultStatus));
      setErrors({});
      setSubmitting(false);
    }
  }

  const set = <K extends keyof TaskFormState>(key: K, value: TaskFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const projectOptions = [
    { value: UNASSIGNED, label: "Unassigned" },
    ...projects.map((project) => ({ value: project.id, label: project.title })),
  ];

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = taskFormSchema.safeParse(form);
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
    const ok = task
      ? await updateTask(task.id, result.data)
      : await addTask(result.data);
    setSubmitting(false);
    // Keep the dialog (and the user's input) open if the write failed; the
    // error is surfaced by the store's error banner.
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>
            {task ? "Update the details of this task." : "Add a task to your workspace."}
          </DialogDescription>
        </DialogHeader>

        <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Title" htmlFor="task-title" error={errors.title}>
            <Input
              id="task-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="What needs to get done?"
              autoFocus
            />
          </FormField>

          <FormField label="Description" htmlFor="task-description" optional>
            <Textarea
              id="task-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Add context or acceptance criteria."
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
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
              label="Status"
              value={form.status}
              onValueChange={(value) => set("status", value)}
              options={TASK_STATUS_OPTIONS}
            />
            <SelectField
              label="Project"
              value={form.projectId}
              onValueChange={(value) => set("projectId", value)}
              options={projectOptions}
              optional
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Due date" htmlFor="task-due" optional error={errors.dueDate}>
              <Input
                id="task-due"
                type="date"
                value={form.dueDate}
                onChange={(event) => set("dueDate", event.target.value)}
              />
            </FormField>
            <FormField label="Est. minutes" htmlFor="task-est" optional error={errors.estimatedMinutes}>
              <Input
                id="task-est"
                type="number"
                min={0}
                value={form.estimatedMinutes}
                onChange={(event) => set("estimatedMinutes", event.target.value)}
                placeholder="e.g. 60"
              />
            </FormField>
            <FormField label="Progress %" htmlFor="task-progress" optional error={errors.progress}>
              <Input
                id="task-progress"
                type="number"
                min={0}
                max={100}
                value={form.progress}
                onChange={(event) => set("progress", event.target.value)}
                placeholder="0–100"
              />
            </FormField>
          </div>

          <FormField label="Notes" htmlFor="task-notes" optional>
            <Textarea
              id="task-notes"
              value={form.notes}
              onChange={(event) => set("notes", event.target.value)}
              placeholder="Blockers, links, or reminders."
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
          <Button type="submit" form="task-form" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {task ? "Save changes" : "Create task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
