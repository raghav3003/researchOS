import { z } from "zod";

import type {
  Area,
  Priority,
  ProjectStatus,
  ResourceDepth,
  ResourceStatus,
  ResourceType,
  TaskStatus,
} from "@/types";
import {
  AREAS,
  PRIORITIES,
  PROJECT_STATUSES,
  RESOURCE_DEPTHS,
  RESOURCE_STATUSES,
  RESOURCE_TYPES,
  TASK_STATUSES,
} from "@/lib/labels";

// ---------------------------------------------------------------------------
// Shared field helpers
//
// Form inputs always hand us strings (and "" for empty). These helpers turn
// blank optional fields into `undefined` so the stored entities stay clean.
// ---------------------------------------------------------------------------

const requiredText = z.string().trim().min(1, "Title is required");

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : undefined))
  .optional();

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : undefined))
  .optional()
  .refine(
    (value) => value === undefined || z.string().url().safeParse(value).success,
    { message: "Enter a valid URL" },
  );

const optionalDate = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : undefined))
  .optional();

/** Optional non-negative integer coming from a text/number input. */
const optionalMinutes = z.preprocess(
  (value) => (value === "" || value === undefined || value === null ? undefined : value),
  z.coerce.number().int().min(0).optional(),
);

const optionalProgress = z.preprocess(
  (value) => (value === "" || value === undefined || value === null ? undefined : value),
  z.coerce.number().int().min(0).max(100).optional(),
);

/** Sentinel option value used by selects to mean "no link". */
export const UNASSIGNED = "__unassigned__";

/** A linked-entity id, where the "unassigned" sentinel maps to `undefined`. */
const optionalLink = z
  .string()
  .transform((value) => (value && value !== UNASSIGNED ? value : undefined))
  .optional();

// Zod enums built from the ordered label lists so options and validation stay
// in sync with the union types.
const areaEnum = z.enum(AREAS as [Area, ...Area[]]);
const priorityEnum = z.enum(PRIORITIES as [Priority, ...Priority[]]);
const taskStatusEnum = z.enum(TASK_STATUSES as [TaskStatus, ...TaskStatus[]]);
const projectStatusEnum = z.enum(PROJECT_STATUSES as [ProjectStatus, ...ProjectStatus[]]);
const resourceStatusEnum = z.enum(RESOURCE_STATUSES as [ResourceStatus, ...ResourceStatus[]]);
const resourceTypeEnum = z.enum(RESOURCE_TYPES as [ResourceType, ...ResourceType[]]);
const resourceDepthEnum = z.enum(RESOURCE_DEPTHS as [ResourceDepth, ...ResourceDepth[]]);

// ---------------------------------------------------------------------------
// Entity form schemas
// ---------------------------------------------------------------------------

export const taskFormSchema = z.object({
  title: requiredText,
  description: optionalText,
  area: areaEnum,
  status: taskStatusEnum,
  priority: priorityEnum,
  dueDate: optionalDate,
  estimatedMinutes: optionalMinutes,
  progress: optionalProgress,
  notes: optionalText,
  projectId: optionalLink,
});

export const projectFormSchema = z.object({
  title: requiredText,
  description: optionalText,
  status: projectStatusEnum,
  priority: priorityEnum,
  deadline: optionalDate,
  githubUrl: optionalUrl,
  reportUrl: optionalUrl,
  goalId: optionalLink,
});

export const resourceFormSchema = z.object({
  title: requiredText,
  resourceType: resourceTypeEnum,
  url: optionalUrl,
  area: areaEnum,
  priority: priorityEnum,
  depth: resourceDepthEnum,
  status: resourceStatusEnum,
  estimatedMinutes: optionalMinutes,
  notes: optionalText,
  summary: optionalText,
  keyTakeaways: optionalText,
  projectId: optionalLink,
});

export const goalFormSchema = z.object({
  title: requiredText,
  description: optionalText,
  priority: priorityEnum,
  status: projectStatusEnum,
  deadline: optionalDate,
  successMetric: optionalText,
});

/** Required date-only field (sprint start/end are NOT NULL in the schema). */
const requiredDate = z.string().trim().min(1, "Date is required");

export const sprintFormSchema = z
  .object({
    title: requiredText,
    startDate: requiredDate,
    endDate: requiredDate,
    theme: optionalText,
    objective: optionalText,
  })
  // Date-only strings (YYYY-MM-DD) compare correctly lexicographically.
  .refine((values) => values.endDate >= values.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export type TaskFormValues = z.infer<typeof taskFormSchema>;
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type ResourceFormValues = z.infer<typeof resourceFormSchema>;
export type GoalFormValues = z.infer<typeof goalFormSchema>;
export type SprintFormValues = z.infer<typeof sprintFormSchema>;
