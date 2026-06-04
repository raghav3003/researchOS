"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Sprint } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSprints } from "@/lib/store/hooks";

/**
 * Edit a sprint's retrospective notes. Saves only when the text changed; the
 * Save button stays disabled while pristine or in flight.
 */
export function RetrospectiveEditor({ sprint }: { sprint: Sprint }) {
  const { updateSprintRetrospective } = useSprints();
  const [value, setValue] = useState(sprint.retrospective ?? "");
  const [saving, setSaving] = useState(false);

  // Reset the draft when switching to a different sprint.
  const [activeId, setActiveId] = useState(sprint.id);
  if (sprint.id !== activeId) {
    setActiveId(sprint.id);
    setValue(sprint.retrospective ?? "");
  }

  const dirty = value.trim() !== (sprint.retrospective ?? "").trim();

  async function handleSave() {
    setSaving(true);
    await updateSprintRetrospective(sprint.id, value.trim());
    setSaving(false);
  }

  return (
    <div className="space-y-2">
      <Textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="What went well? What slipped? What will you change next week?"
        rows={4}
        aria-label="Retrospective notes"
      />
      <div className="flex justify-end">
        <Button size="sm" onClick={handleSave} disabled={!dirty || saving}>
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Save retrospective
        </Button>
      </div>
    </div>
  );
}
