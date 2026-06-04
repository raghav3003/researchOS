"use client";

import { useMemo } from "react";

import { getCurrentSprint } from "@/lib/progress";
import { useStoreContext } from "./store-context";

/** Full store access — relationships span entities, so each hook also exposes
 * the related collections a module needs (for grouping, counts, and selects). */
export function useResearchStore() {
  return useStoreContext();
}

export function useTasks() {
  const store = useStoreContext();
  return {
    tasks: store.tasks,
    projects: store.projects,
    hydrated: store.hydrated,
    error: store.error,
    addTask: store.addTask,
    updateTask: store.updateTask,
    deleteTask: store.deleteTask,
    setTaskStatus: store.setTaskStatus,
  };
}

export function useResources() {
  const store = useStoreContext();
  return {
    resources: store.resources,
    projects: store.projects,
    hydrated: store.hydrated,
    error: store.error,
    addResource: store.addResource,
    updateResource: store.updateResource,
    deleteResource: store.deleteResource,
    setResourceStatus: store.setResourceStatus,
  };
}

export function useProjects() {
  const store = useStoreContext();
  return {
    projects: store.projects,
    goals: store.goals,
    tasks: store.tasks,
    resources: store.resources,
    hydrated: store.hydrated,
    error: store.error,
    addProject: store.addProject,
    updateProject: store.updateProject,
    deleteProject: store.deleteProject,
  };
}

export function useGoals() {
  const store = useStoreContext();
  return {
    goals: store.goals,
    projects: store.projects,
    tasks: store.tasks,
    hydrated: store.hydrated,
    error: store.error,
    addGoal: store.addGoal,
    updateGoal: store.updateGoal,
    deleteGoal: store.deleteGoal,
  };
}

export function useSprints() {
  const store = useStoreContext();
  return {
    sprints: store.sprints,
    sprintTasks: store.sprintTasks,
    tasks: store.tasks,
    projects: store.projects,
    hydrated: store.hydrated,
    error: store.error,
    setTaskStatus: store.setTaskStatus,
    addSprint: store.addSprint,
    updateSprint: store.updateSprint,
    deleteSprint: store.deleteSprint,
    updateSprintRetrospective: store.updateSprintRetrospective,
    addTaskToSprint: store.addTaskToSprint,
    removeTaskFromSprint: store.removeTaskFromSprint,
  };
}

export function useReminders() {
  const store = useStoreContext();
  return {
    tasks: store.tasks,
    projects: store.projects,
    hydrated: store.hydrated,
    error: store.error,
    setTaskStatus: store.setTaskStatus,
    deferTask: store.deferTask,
  };
}

/** Ids of tasks linked to the current (today's) sprint, for list badges. */
export function useCurrentSprintTaskIds(): Set<string> {
  const store = useStoreContext();
  return useMemo(() => {
    const current = getCurrentSprint(store.sprints);
    if (!current) return new Set<string>();
    return new Set(
      store.sprintTasks
        .filter((link) => link.sprintId === current.id)
        .map((link) => link.taskId),
    );
  }, [store.sprints, store.sprintTasks]);
}
