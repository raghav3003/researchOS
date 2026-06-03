import {
  mockGoals,
  mockProjects,
  mockResources,
  mockTasks,
} from "@/lib/mock/dashboard";
import type { StoreData } from "./storage";

/**
 * Build the initial dataset from the mock seed. Deep-cloned so store mutations
 * never reach back into the shared mock module arrays.
 */
export function createSeedData(): StoreData {
  return structuredClone({
    goals: mockGoals,
    projects: mockProjects,
    tasks: mockTasks,
    resources: mockResources,
  });
}
