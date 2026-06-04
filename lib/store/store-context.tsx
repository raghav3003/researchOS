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
  Sprint,
  SprintTask,
  Task,
  TaskStatus,
} from "@/types";
import type {
  GoalFormValues,
  ProjectFormValues,
  ResourceFormValues,
  SprintFormValues,
  TaskFormValues,
} from "@/lib/validators";
import { deferTaskDate } from "@/lib/reminders";
import {
  createGoal as dbCreateGoal,
  deleteGoal as dbDeleteGoal,
  listGoals,
  updateGoal as dbUpdateGoal,
  type GoalWrite,
} from "@/lib/db/goals";
import {
  createProject as dbCreateProject,
  deleteProject as dbDeleteProject,
  listProjects,
  updateProject as dbUpdateProject,
  type ProjectWrite,
} from "@/lib/db/projects";
import {
  createTask as dbCreateTask,
  deleteTask as dbDeleteTask,
  listTasks,
  updateTask as dbUpdateTask,
  type TaskWrite,
} from "@/lib/db/tasks";
import {
  createResource as dbCreateResource,
  deleteResource as dbDeleteResource,
  listResources,
  updateResource as dbUpdateResource,
  type ResourceWrite,
} from "@/lib/db/resources";
import {
  addTaskToSprint as dbAddTaskToSprint,
  createSprint as dbCreateSprint,
  deleteSprint as dbDeleteSprint,
  listSprints,
  listSprintTasks,
  removeTaskFromSprint as dbRemoveTaskFromSprint,
  updateSprint as dbUpdateSprint,
  type SprintWrite,
} from "@/lib/db/sprints";

// ---------------------------------------------------------------------------
// Small pure helpers
// ---------------------------------------------------------------------------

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
// Form values -> db write payloads
// ---------------------------------------------------------------------------

function taskWrite(values: TaskFormValues, base?: Task): TaskWrite {
  const status = values.status;
  return {
    projectId: values.projectId,
    title: values.title,
    description: values.description,
    area: values.area,
    status,
    priority: values.priority,
    dueDate: values.dueDate,
    estimatedMinutes: values.estimatedMinutes,
    progress: resolveTaskProgress(status, values.progress ?? base?.progress),
    notes: values.notes,
    completedAt: status === "done" ? base?.completedAt ?? nowIso() : undefined,
  };
}

function resourceWrite(values: ResourceFormValues, base?: Resource): ResourceWrite {
  const { dateStarted, dateCompleted } = resourceDates(values.status, base);
  return {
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
  };
}

function projectWrite(values: ProjectFormValues): ProjectWrite {
  return {
    goalId: values.goalId,
    title: values.title,
    description: values.description,
    status: values.status,
    priority: values.priority,
    deadline: values.deadline,
    githubUrl: values.githubUrl,
    reportUrl: values.reportUrl,
  };
}

function goalWrite(values: GoalFormValues): GoalWrite {
  return {
    title: values.title,
    description: values.description,
    priority: values.priority,
    status: values.status,
    deadline: values.deadline,
    successMetric: values.successMetric,
  };
}

function sprintWrite(values: SprintFormValues): SprintWrite {
  return {
    title: values.title,
    startDate: values.startDate,
    endDate: values.endDate,
    theme: values.theme,
    objective: values.objective,
  };
}

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface StoreData {
  goals: Goal[];
  projects: Project[];
  tasks: Task[];
  resources: Resource[];
  sprints: Sprint[];
  sprintTasks: SprintTask[];
}

export interface StoreContextValue extends StoreData {
  /** False until the first load from Supabase resolves. */
  hydrated: boolean;
  /** Last load/mutation error message, or null. */
  error: string | null;

  // Mutations resolve to `true` on success and `false` when the write failed
  // (the error is also surfaced via `error`). Callers can keep a dialog open or
  // avoid optimistic UI when a write fails.
  addTask: (values: TaskFormValues) => Promise<boolean>;
  updateTask: (id: string, values: TaskFormValues) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  setTaskStatus: (id: string, status: TaskStatus) => Promise<boolean>;
  /** Push a task's due date out by `days` (reminder "defer" quick action). */
  deferTask: (id: string, days: number) => Promise<boolean>;

  addResource: (values: ResourceFormValues) => Promise<boolean>;
  updateResource: (id: string, values: ResourceFormValues) => Promise<boolean>;
  deleteResource: (id: string) => Promise<boolean>;
  setResourceStatus: (id: string, status: ResourceStatus) => Promise<boolean>;

  addProject: (values: ProjectFormValues) => Promise<boolean>;
  updateProject: (id: string, values: ProjectFormValues) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;

  addGoal: (values: GoalFormValues) => Promise<boolean>;
  updateGoal: (id: string, values: GoalFormValues) => Promise<boolean>;
  deleteGoal: (id: string) => Promise<boolean>;

  addSprint: (values: SprintFormValues) => Promise<boolean>;
  updateSprint: (id: string, values: SprintFormValues) => Promise<boolean>;
  deleteSprint: (id: string) => Promise<boolean>;
  updateSprintRetrospective: (id: string, retrospective: string) => Promise<boolean>;
  addTaskToSprint: (sprintId: string, taskId: string) => Promise<boolean>;
  removeTaskFromSprint: (sprintId: string, taskId: string) => Promise<boolean>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const EMPTY: StoreData = {
  goals: [],
  projects: [],
  tasks: [],
  resources: [],
  sprints: [],
  sprintTasks: [],
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StoreData>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [goals, projects, tasks, resources, sprints, sprintTasks] =
          await Promise.all([
            listGoals(),
            listProjects(),
            listTasks(),
            listResources(),
            listSprints(),
            listSprintTasks(),
          ]);
        if (!cancelled)
          setData({ goals, projects, tasks, resources, sprints, sprintTasks });
      } catch (caught) {
        if (!cancelled) setError(messageFrom(caught));
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Run a mutation, capturing any error into state (never throws). Resolves to
   * `true` when the mutation succeeded and `false` when it failed, so callers
   * can decide whether to close a dialog or apply optimistic UI.
   */
  const run = useCallback(async (fn: () => Promise<void>): Promise<boolean> => {
    try {
      setError(null);
      await fn();
      return true;
    } catch (caught) {
      setError(messageFrom(caught));
      return false;
    }
  }, []);

  // -- Tasks ----------------------------------------------------------------

  const addTask = useCallback(
    (values: TaskFormValues) =>
      run(async () => {
        const task = await dbCreateTask(taskWrite(values));
        setData((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
      }),
    [run],
  );

  const updateTask = useCallback(
    (id: string, values: TaskFormValues) =>
      run(async () => {
        const base = data.tasks.find((task) => task.id === id);
        const task = await dbUpdateTask(id, taskWrite(values, base));
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((existing) => (existing.id === id ? task : existing)),
        }));
      }),
    [run, data.tasks],
  );

  const deleteTask = useCallback(
    (id: string) =>
      run(async () => {
        await dbDeleteTask(id);
        setData((prev) => ({ ...prev, tasks: prev.tasks.filter((task) => task.id !== id) }));
      }),
    [run],
  );

  const setTaskStatus = useCallback(
    (id: string, status: TaskStatus) =>
      run(async () => {
        const base = data.tasks.find((task) => task.id === id);
        const task = await dbUpdateTask(id, {
          status,
          progress: resolveTaskProgress(status, base?.progress),
          completedAt: status === "done" ? base?.completedAt ?? nowIso() : undefined,
        });
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((existing) => (existing.id === id ? task : existing)),
        }));
      }),
    [run, data.tasks],
  );

  const deferTask = useCallback(
    (id: string, days: number) =>
      run(async () => {
        const base = data.tasks.find((task) => task.id === id);
        const task = await dbUpdateTask(id, {
          dueDate: deferTaskDate(base?.dueDate, days),
        });
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((existing) => (existing.id === id ? task : existing)),
        }));
      }),
    [run, data.tasks],
  );

  // -- Resources ------------------------------------------------------------

  const addResource = useCallback(
    (values: ResourceFormValues) =>
      run(async () => {
        const resource = await dbCreateResource(resourceWrite(values));
        setData((prev) => ({ ...prev, resources: [resource, ...prev.resources] }));
      }),
    [run],
  );

  const updateResource = useCallback(
    (id: string, values: ResourceFormValues) =>
      run(async () => {
        const base = data.resources.find((resource) => resource.id === id);
        const resource = await dbUpdateResource(id, resourceWrite(values, base));
        setData((prev) => ({
          ...prev,
          resources: prev.resources.map((existing) =>
            existing.id === id ? resource : existing,
          ),
        }));
      }),
    [run, data.resources],
  );

  const deleteResource = useCallback(
    (id: string) =>
      run(async () => {
        await dbDeleteResource(id);
        setData((prev) => ({
          ...prev,
          resources: prev.resources.filter((resource) => resource.id !== id),
        }));
      }),
    [run],
  );

  const setResourceStatus = useCallback(
    (id: string, status: ResourceStatus) =>
      run(async () => {
        const base = data.resources.find((resource) => resource.id === id);
        const resource = await dbUpdateResource(id, { status, ...resourceDates(status, base) });
        setData((prev) => ({
          ...prev,
          resources: prev.resources.map((existing) =>
            existing.id === id ? resource : existing,
          ),
        }));
      }),
    [run, data.resources],
  );

  // -- Projects -------------------------------------------------------------

  const addProject = useCallback(
    (values: ProjectFormValues) =>
      run(async () => {
        const project = await dbCreateProject(projectWrite(values));
        setData((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
      }),
    [run],
  );

  const updateProject = useCallback(
    (id: string, values: ProjectFormValues) =>
      run(async () => {
        const project = await dbUpdateProject(id, projectWrite(values));
        setData((prev) => ({
          ...prev,
          projects: prev.projects.map((existing) => (existing.id === id ? project : existing)),
        }));
      }),
    [run],
  );

  // Deleting a project unassigns (does not delete) its tasks and resources.
  const deleteProject = useCallback(
    (id: string) =>
      run(async () => {
        await dbDeleteProject(id);
        setData((prev) => ({
          ...prev,
          projects: prev.projects.filter((project) => project.id !== id),
          tasks: prev.tasks.map((task) =>
            task.projectId === id ? { ...task, projectId: undefined } : task,
          ),
          resources: prev.resources.map((resource) =>
            resource.projectId === id ? { ...resource, projectId: undefined } : resource,
          ),
        }));
      }),
    [run],
  );

  // -- Goals ----------------------------------------------------------------

  const addGoal = useCallback(
    (values: GoalFormValues) =>
      run(async () => {
        const goal = await dbCreateGoal(goalWrite(values));
        setData((prev) => ({ ...prev, goals: [goal, ...prev.goals] }));
      }),
    [run],
  );

  const updateGoal = useCallback(
    (id: string, values: GoalFormValues) =>
      run(async () => {
        const goal = await dbUpdateGoal(id, goalWrite(values));
        setData((prev) => ({
          ...prev,
          goals: prev.goals.map((existing) => (existing.id === id ? goal : existing)),
        }));
      }),
    [run],
  );

  // Deleting a goal unassigns (does not delete) its projects.
  const deleteGoal = useCallback(
    (id: string) =>
      run(async () => {
        await dbDeleteGoal(id);
        setData((prev) => ({
          ...prev,
          goals: prev.goals.filter((goal) => goal.id !== id),
          projects: prev.projects.map((project) =>
            project.goalId === id ? { ...project, goalId: undefined } : project,
          ),
        }));
      }),
    [run],
  );

  // -- Sprints --------------------------------------------------------------

  const addSprint = useCallback(
    (values: SprintFormValues) =>
      run(async () => {
        const sprint = await dbCreateSprint(sprintWrite(values));
        setData((prev) => ({ ...prev, sprints: [sprint, ...prev.sprints] }));
      }),
    [run],
  );

  const updateSprint = useCallback(
    (id: string, values: SprintFormValues) =>
      run(async () => {
        const sprint = await dbUpdateSprint(id, sprintWrite(values));
        setData((prev) => ({
          ...prev,
          sprints: prev.sprints.map((existing) => (existing.id === id ? sprint : existing)),
        }));
      }),
    [run],
  );

  // Deleting a sprint removes its task links too (DB cascade); the underlying
  // tasks are untouched.
  const deleteSprint = useCallback(
    (id: string) =>
      run(async () => {
        await dbDeleteSprint(id);
        setData((prev) => ({
          ...prev,
          sprints: prev.sprints.filter((sprint) => sprint.id !== id),
          sprintTasks: prev.sprintTasks.filter((link) => link.sprintId !== id),
        }));
      }),
    [run],
  );

  const updateSprintRetrospective = useCallback(
    (id: string, retrospective: string) =>
      run(async () => {
        const sprint = await dbUpdateSprint(id, { retrospective });
        setData((prev) => ({
          ...prev,
          sprints: prev.sprints.map((existing) => (existing.id === id ? sprint : existing)),
        }));
      }),
    [run],
  );

  const addTaskToSprint = useCallback(
    (sprintId: string, taskId: string) =>
      run(async () => {
        const link = await dbAddTaskToSprint(sprintId, taskId);
        setData((prev) => ({ ...prev, sprintTasks: [...prev.sprintTasks, link] }));
      }),
    [run],
  );

  const removeTaskFromSprint = useCallback(
    (sprintId: string, taskId: string) =>
      run(async () => {
        await dbRemoveTaskFromSprint(sprintId, taskId);
        setData((prev) => ({
          ...prev,
          sprintTasks: prev.sprintTasks.filter(
            (link) => !(link.sprintId === sprintId && link.taskId === taskId),
          ),
        }));
      }),
    [run],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      ...data,
      hydrated,
      error,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      deferTask,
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
      addSprint,
      updateSprint,
      deleteSprint,
      updateSprintRetrospective,
      addTaskToSprint,
      removeTaskFromSprint,
    }),
    [
      data,
      hydrated,
      error,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      deferTask,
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
      addSprint,
      updateSprint,
      deleteSprint,
      updateSprintRetrospective,
      addTaskToSprint,
      removeTaskFromSprint,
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
