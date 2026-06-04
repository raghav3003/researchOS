"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Sprint } from "@/types";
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
import { sprintFormSchema } from "@/lib/validators";
import { useSprints } from "@/lib/store/hooks";

interface SprintFormState {
  title: string;
  startDate: string;
  endDate: string;
  theme: string;
  objective: string;
}

/** Local date-only string `n` days from today. */
function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function initialState(sprint?: Sprint): SprintFormState {
  return {
    title: sprint?.title ?? "",
    // Default a new sprint to a one-week window starting today.
    startDate: sprint?.startDate ? sprint.startDate.slice(0, 10) : dateOffset(0),
    endDate: sprint?.endDate ? sprint.endDate.slice(0, 10) : dateOffset(6),
    theme: sprint?.theme ?? "",
    objective: sprint?.objective ?? "",
  };
}

interface SprintFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sprint?: Sprint;
}

export function SprintFormDialog({ open, onOpenChange, sprint }: SprintFormDialogProps) {
  const { addSprint, updateSprint } = useSprints();
  const [form, setForm] = useState<SprintFormState>(() => initialState(sprint));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Reset the form when the dialog transitions to open (fresh add or edit).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initialState(sprint));
      setErrors({});
      setSubmitting(false);
    }
  }

  const set = <K extends keyof SprintFormState>(key: K, value: SprintFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = sprintFormSchema.safeParse(form);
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
    const ok = sprint
      ? await updateSprint(sprint.id, result.data)
      : await addSprint(result.data);
    setSubmitting(false);
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{sprint ? "Edit sprint" : "New sprint"}</DialogTitle>
          <DialogDescription>
            {sprint
              ? "Update the details of this weekly sprint."
              : "Plan a focused weekly sprint to organize your work."}
          </DialogDescription>
        </DialogHeader>

        <form id="sprint-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Title" htmlFor="sprint-title" error={errors.title}>
            <Input
              id="sprint-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="e.g. Week 23 — Ship RL baseline"
              autoFocus
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Start date" htmlFor="sprint-start" error={errors.startDate}>
              <Input
                id="sprint-start"
                type="date"
                value={form.startDate}
                onChange={(event) => set("startDate", event.target.value)}
              />
            </FormField>
            <FormField label="End date" htmlFor="sprint-end" error={errors.endDate}>
              <Input
                id="sprint-end"
                type="date"
                value={form.endDate}
                onChange={(event) => set("endDate", event.target.value)}
              />
            </FormField>
          </div>

          <FormField label="Theme" htmlFor="sprint-theme" optional>
            <Input
              id="sprint-theme"
              value={form.theme}
              onChange={(event) => set("theme", event.target.value)}
              placeholder="The focus of the week in a few words."
            />
          </FormField>

          <FormField label="Objective" htmlFor="sprint-objective" optional>
            <Textarea
              id="sprint-objective"
              value={form.objective}
              onChange={(event) => set("objective", event.target.value)}
              placeholder="What you want this sprint to accomplish."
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
          <Button type="submit" form="sprint-form" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {sprint ? "Save changes" : "Create sprint"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
