"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  Goal,
  Project,
  Resource,
  ResourceStatus,
  Task,
  TaskStatus,
} from "@/types";
import type {
  GoalFormValues,
  ProjectFormValues,
  ResourceFormValues,
  TaskFormValues,
} from "@/lib/validators";
import { createSeedData } from "./seed";
import { type StoreData, readPersisted, writePersisted } from "./storage";

// ---------------------------------------------------------------------------
// Small pure helpers
// ---------------------------------------------------------------------------

function newId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function todayDateOnly(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Stored task progress, normalized to the status (ARCHITECTURE.md §8). */
function resolveTaskProgress(status: TaskStatus, progress: number | undefined): number {
  if (status === "done") return 100;
  if (status === "not_started" || status === "skipped") return 0;
  return Math.max(0, Math.min(progress ?? 0, 100));
}

const RESOURCE_STARTED: ResourceStatus[] = [
  "reading",
  "skimmed",
  "deep_read",
  "summarized",
  "implemented",
];
const RESOURCE_COMPLETED: ResourceStatus[] = ["summarized", "implemented"];

/** Derive reading start/finish dates from a status change (only fills blanks). */
function resourceDates(
  status: ResourceStatus,
  base?: Resource,
): { dateStarted?: string; dateCompleted?: string } {
  const today = todayDateOnly();
  let dateStarted = base?.dateStarted;
  let dateCompleted = base?.dateCompleted;
  if (RESOURCE_STARTED.includes(status) && !dateStarted) dateStarted = today;
  if (RESOURCE_COMPLETED.includes(status) && !dateCompleted) dateCompleted = today;
  return { dateStarted, dateCompleted };
}

// ---------------------------------------------------------------------------
// Entity builders (form values -> stored entity)
// ---------------------------------------------------------------------------

function buildTask(values: TaskFormValues, base?: Task): Task {
  const timestamp = nowIso();
  const status = values.status;
  const progress = resolveTaskProgress(status, values.progress ?? base?.progress);
  return {
    id: base?.id ?? newId("task"),
    projectId: values.projectId,
    title: values.title,
    description: values.description,
    area: values.area,
    status,
    priority: values.priority,
    dueDate: values.dueDate,
    estimatedMinutes: values.estimatedMinutes,
    actualMinutes: base?.actualMinutes,
    progress,
    notes: values.notes,
    completedAt: status === "done" ? base?.completedAt ?? timestamp : undefined,
    createdAt: base?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

function buildProject(values: ProjectFormValues, base?: Project): Project {
  const timestamp = nowIso();
  return {
    id: base?.id ?? newId("proj"),
    goalId: values.goalId,
    title: values.title,
    description: values.description,
    status: values.status,
    priority: values.priority,
    deadline: values.deadline,
    githubUrl: values.githubUrl,
    reportUrl: values.reportUrl,
    createdAt: base?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

function buildResource(values: ResourceFormValues, base?: Resource): Resource {
  const timestamp = nowIso();
  const { dateStarted, dateCompleted } = resourceDates(values.status, base);
  return {
    id: base?.id ?? newId("res"),
    projectId: values.projectId,
    title: values.title,
    resourceType: values.resourceType,
    url: values.url,
    area: values.area,
    priority: values.priority,
    depth: values.depth,
    status: values.status,
    estimatedMinutes: values.estimatedMinutes,
    notes: values.notes,
    summary: values.summary,
    keyTakeaways: values.keyTakeaways,
    dateStarted,
    dateCompleted,
    createdAt: base?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

function buildGoal(values: GoalFormValues, base?: Goal): Goal {
  const timestamp = nowIso();
  return {
    id: base?.id ?? newId("goal"),
    title: values.title,
    description: values.description,
    priority: values.priority,
    status: values.status,
    deadline: values.deadline,
    successMetric: values.successMetric,
    createdAt: base?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

export interface StoreContextValue extends StoreData {
  /** False during SSR and until the first client-side load from localStorage. */
  hydrated: boolean;

  addTask: (values: TaskFormValues) => Task;
  updateTask: (id: string, values: TaskFormValues) => void;
  deleteTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;

  addResource: (values: ResourceFormValues) => Resource;
  updateResource: (id: string, values: ResourceFormValues) => void;
  deleteResource: (id: string) => void;
  setResourceStatus: (id: string, status: ResourceStatus) => void;

  addProject: (values: ProjectFormValues) => Project;
  updateProject: (id: string, values: ProjectFormValues) => void;
  deleteProject: (id: string) => void;

  addGoal: (values: GoalFormValues) => Goal;
  updateGoal: (id: string, values: GoalFormValues) => void;
  deleteGoal: (id: string) => void;

  resetToSeed: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // Initial state is the seed so the server render and the first client render
  // match; the effect below swaps in any persisted data after mount.
  const [data, setData] = useState<StoreData>(() => createSeedData());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage after mount. Reading happens here (not during
    // render) to keep the server and first client render identical; the state
    // update is intentional despite the lint rule below.
    const persisted = readPersisted();
    /* eslint-disable react-hooks/set-state-in-effect */
    if (persisted) setData(persisted);
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writePersisted(data);
  }, [data, hydrated]);

  const addTask = useCallback((values: TaskFormValues) => {
    const task = buildTask(values);
    setData((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    return task;
  }, []);

  const updateTask = useCallback((id: string, values: TaskFormValues) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === id ? buildTask(values, task) : task,
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }, []);

  const setTaskStatus = useCallback((id: string, status: TaskStatus) => {
    const timestamp = nowIso();
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status,
              progress: resolveTaskProgress(status, task.progress),
              completedAt: status === "done" ? task.completedAt ?? timestamp : undefined,
              updatedAt: timestamp,
            }
          : task,
      ),
    }));
  }, []);

  const addResource = useCallback((values: ResourceFormValues) => {
    const resource = buildResource(values);
    setData((prev) => ({ ...prev, resources: [resource, ...prev.resources] }));
    return resource;
  }, []);

  const updateResource = useCallback((id: string, values: ResourceFormValues) => {
    setData((prev) => ({
      ...prev,
      resources: prev.resources.map((resource) =>
        resource.id === id ? buildResource(values, resource) : resource,
      ),
    }));
  }, []);

  const deleteResource = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  }, []);

  const setResourceStatus = useCallback((id: string, status: ResourceStatus) => {
    const timestamp = nowIso();
    setData((prev) => ({
      ...prev,
      resources: prev.resources.map((resource) =>
        resource.id === id
          ? {
              ...resource,
              status,
              ...resourceDates(status, resource),
              updatedAt: timestamp,
            }
          : resource,
      ),
    }));
  }, []);

  const addProject = useCallback((values: ProjectFormValues) => {
    const project = buildProject(values);
    setData((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
    return project;
  }, []);

  const updateProject = useCallback((id: string, values: ProjectFormValues) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((project) =>
        project.id === id ? buildProject(values, project) : project,
      ),
    }));
  }, []);

  // Deleting a project unassigns (does not delete) its tasks and resources.
  const deleteProject = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
      tasks: prev.tasks.map((task) =>
        task.projectId === id ? { ...task, projectId: undefined } : task,
      ),
      resources: prev.resources.map((resource) =>
        resource.projectId === id ? { ...resource, projectId: undefined } : resource,
      ),
    }));
  }, []);

  const addGoal = useCallback((values: GoalFormValues) => {
    const goal = buildGoal(values);
    setData((prev) => ({ ...prev, goals: [goal, ...prev.goals] }));
    return goal;
  }, []);

  const updateGoal = useCallback((id: string, values: GoalFormValues) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((goal) =>
        goal.id === id ? buildGoal(values, goal) : goal,
      ),
    }));
  }, []);

  // Deleting a goal unassigns (does not delete) its projects.
  const deleteGoal = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
      projects: prev.projects.map((project) =>
        project.goalId === id ? { ...project, goalId: undefined } : project,
      ),
    }));
  }, []);

  const resetToSeed = useCallback(() => {
    setData(createSeedData());
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...data,
      hydrated,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      addResource,
      updateResource,
      deleteResource,
      setResourceStatus,
      addProject,
      updateProject,
      deleteProject,
      addGoal,
      updateGoal,
      deleteGoal,
      resetToSeed,
    }),
    [
      data,
      hydrated,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      addResource,
      updateResource,
      deleteResource,
      setResourceStatus,
      addProject,
      updateProject,
      deleteProject,
      addGoal,
      updateGoal,
      deleteGoal,
      resetToSeed,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStoreContext(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStoreContext must be used within a StoreProvider");
  }
  return context;
}
