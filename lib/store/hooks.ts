"use client";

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
