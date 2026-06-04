"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Goal } from "@/types";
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
import { goalFormSchema } from "@/lib/validators";
import { useGoals } from "@/lib/store/hooks";

interface GoalFormState {
  title: string;
  description: string;
  priority: string;
  status: string;
  deadline: string;
  successMetric: string;
}

function initialState(goal?: Goal): GoalFormState {
  return {
    title: goal?.title ?? "",
    description: goal?.description ?? "",
    priority: goal?.priority ?? "high",
    status: goal?.status ?? "active",
    deadline: goal?.deadline ? goal.deadline.slice(0, 10) : "",
    successMetric: goal?.successMetric ?? "",
  };
}

interface GoalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal?: Goal;
}

export function GoalFormDialog({ open, onOpenChange, goal }: GoalFormDialogProps) {
  const { addGoal, updateGoal } = useGoals();
  const [form, setForm] = useState<GoalFormState>(() => initialState(goal));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Reset the form when the dialog transitions to open (fresh add or edit).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initialState(goal));
      setErrors({});
      setSubmitting(false);
    }
  }

  const set = <K extends keyof GoalFormState>(key: K, value: GoalFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = goalFormSchema.safeParse(form);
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
    const ok = goal
      ? await updateGoal(goal.id, result.data)
      : await addGoal(result.data);
    setSubmitting(false);
    // Keep the dialog (and the user's input) open if the write failed; the
    // error is surfaced by the store's error banner.
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{goal ? "Edit goal" : "New goal"}</DialogTitle>
          <DialogDescription>
            {goal
              ? "Update the details of this goal."
              : "Set a high-level goal to organize your projects."}
          </DialogDescription>
        </DialogHeader>

        <form id="goal-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Title" htmlFor="goal-title" error={errors.title}>
            <Input
              id="goal-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="What do you want to achieve?"
              autoFocus
            />
          </FormField>

          <FormField label="Description" htmlFor="goal-description" optional>
            <Textarea
              id="goal-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="What this goal means and why it matters."
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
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
              options={PROJECT_STATUS_OPTIONS}
            />
          </div>

          <FormField label="Deadline" htmlFor="goal-deadline" optional error={errors.deadline}>
            <Input
              id="goal-deadline"
              type="date"
              value={form.deadline}
              onChange={(event) => set("deadline", event.target.value)}
            />
          </FormField>

          <FormField label="Success metric" htmlFor="goal-metric" optional>
            <Textarea
              id="goal-metric"
              value={form.successMetric}
              onChange={(event) => set("successMetric", event.target.value)}
              placeholder="How you'll know you've succeeded."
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
          <Button type="submit" form="goal-form" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {goal ? "Save changes" : "Create goal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
