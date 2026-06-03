import type { Goal, Project, Resource, Task } from "@/types";
import { STORAGE_KEY, STORAGE_VERSION } from "./keys";

/** The full client-owned dataset for Phase 4 (no Supabase yet). */
export interface StoreData {
  goals: Goal[];
  projects: Project[];
  tasks: Task[];
  resources: Resource[];
}

interface PersistedShape {
  version: number;
  data: StoreData;
}

/** Read persisted state, or null when absent / unreadable / version-mismatched. */
export function readPersisted(): StoreData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedShape;
    if (!parsed || parsed.version !== STORAGE_VERSION || !parsed.data) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

/** Persist state. Swallows quota / private-mode errors — the app stays usable. */
export function writePersisted(data: StoreData): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PersistedShape = { version: STORAGE_VERSION, data };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}
