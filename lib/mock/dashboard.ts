import type {
  Goal,
  Project,
  Resource,
  Sprint,
  SprintTask,
  Task,
} from "@/types";

// Single-user local app until Phase 5. Auth is added later; this id only
// exists so mock rows carry the shape the real schema will use.
export const MOCK_USER_ID = "mock-user-001";

// ---------------------------------------------------------------------------
// Date helpers
//
// Mock dates are generated relative to *runtime* today so the dashboard always
// demonstrates overdue / due-today / upcoming states no matter when it is run.
// `dateOnly` matches the `YYYY-MM-DD` format used by Task.dueDate; `iso` is a
// full timestamp for createdAt / deadline / completedAt fields.
// ---------------------------------------------------------------------------

function shifted(offsetDays: number): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
}

function dateOnly(offsetDays: number): string {
  const date = shifted(offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function iso(offsetDays: number): string {
  return shifted(offsetDays).toISOString();
}

// ---------------------------------------------------------------------------
// Goals
// ---------------------------------------------------------------------------

export const mockGoals: Goal[] = [
  {
    id: "goal-cua",
    title: "Publish Computer Use Agents research",
    description:
      "Ship a first-author workshop paper on reliable GUI grounding for computer-use agents.",
    priority: "critical",
    status: "active",
    deadline: iso(75),
    successMetric: "Workshop paper submitted with reproducible benchmark",
    createdAt: iso(-90),
    updatedAt: iso(-2),
  },
  {
    id: "goal-jobs",
    title: "Land an AI/ML research role",
    description:
      "Be interview-ready across ML systems, RL, and agent infrastructure by recruiting season.",
    priority: "high",
    status: "active",
    deadline: iso(120),
    successMetric: "3+ onsite interviews secured",
    createdAt: iso(-60),
    updatedAt: iso(-5),
  },
  {
    id: "goal-rl",
    title: "Master reinforcement learning foundations",
    description: "Work through core RL theory and implement the key algorithms from scratch.",
    priority: "medium",
    status: "active",
    createdAt: iso(-45),
    updatedAt: iso(-7),
  },
];

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export const mockProjects: Project[] = [
  {
    id: "proj-cua-eval",
    goalId: "goal-cua",
    title: "CUA grounding benchmark",
    description: "Build the evaluation harness and curate the grounding task suite.",
    status: "active",
    priority: "critical",
    // Past createdAt + near deadline + low progress => should read as slipping.
    deadline: iso(18),
    githubUrl: "https://github.com/example/cua-bench",
    createdAt: iso(-40),
    updatedAt: iso(-1),
  },
  {
    id: "proj-vlm4vla",
    goalId: "goal-cua",
    title: "VLM4VLA training pipeline",
    description: "Adapt a vision-language model into the VLA policy backbone.",
    status: "active",
    priority: "high",
    deadline: iso(35),
    createdAt: iso(-30),
    updatedAt: iso(-3),
  },
  {
    id: "proj-interview-prep",
    goalId: "goal-jobs",
    title: "Interview prep system",
    description: "Structured drills across ML systems, coding, and research depth.",
    status: "active",
    priority: "high",
    // Past createdAt + near deadline + low progress => slipping.
    deadline: iso(10),
    createdAt: iso(-28),
    updatedAt: iso(-4),
  },
  {
    id: "proj-rl-impl",
    goalId: "goal-rl",
    title: "RL algorithms from scratch",
    description: "Implement DQN, PPO, and SAC with shared tooling.",
    status: "active",
    priority: "medium",
    // No deadline => never flagged as slipping.
    createdAt: iso(-20),
    updatedAt: iso(-6),
  },
  {
    id: "proj-website",
    title: "Personal research site",
    description: "Static site to showcase projects and publications.",
    status: "paused",
    priority: "low",
    deadline: iso(60),
    createdAt: iso(-50),
    updatedAt: iso(-15),
  },
];

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export const mockTasks: Task[] = [
  // --- CUA benchmark (kept deliberately low-progress to trigger slipping) ---
  {
    id: "task-cua-harness",
    projectId: "proj-cua-eval",
    title: "Wire up the evaluation harness runner",
    area: "research",
    status: "in_progress",
    priority: "critical",
    dueDate: dateOnly(-2), // overdue
    estimatedMinutes: 120,
    progress: 40,
    createdAt: iso(-12),
    updatedAt: iso(-1),
  },
  {
    id: "task-cua-curate",
    projectId: "proj-cua-eval",
    title: "Curate 50 grounding tasks",
    area: "research",
    status: "not_started",
    priority: "high",
    dueDate: dateOnly(0), // due today
    estimatedMinutes: 90,
    progress: 0,
    createdAt: iso(-8),
    updatedAt: iso(-8),
  },
  {
    id: "task-cua-baseline",
    projectId: "proj-cua-eval",
    title: "Run baseline model on dev split",
    area: "research",
    status: "blocked",
    priority: "high",
    dueDate: dateOnly(4),
    estimatedMinutes: 60,
    progress: 10,
    notes: "Blocked on harness runner.",
    createdAt: iso(-6),
    updatedAt: iso(-2),
  },

  // --- VLM4VLA ---
  {
    id: "task-vla-dataloader",
    projectId: "proj-vlm4vla",
    title: "Implement trajectory dataloader",
    area: "building",
    status: "done",
    priority: "high",
    dueDate: dateOnly(-5),
    estimatedMinutes: 150,
    actualMinutes: 180,
    progress: 100,
    completedAt: iso(-5),
    createdAt: iso(-14),
    updatedAt: iso(-5),
  },
  {
    id: "task-vla-backbone",
    projectId: "proj-vlm4vla",
    title: "Swap in VLM backbone",
    area: "building",
    status: "in_progress",
    priority: "high",
    dueDate: dateOnly(2),
    estimatedMinutes: 120,
    progress: 55,
    createdAt: iso(-9),
    updatedAt: iso(0),
  },

  // --- Interview prep (low progress + near deadline => slipping) ---
  {
    id: "task-prep-systems",
    projectId: "proj-interview-prep",
    title: "ML systems mock interview",
    area: "career",
    status: "not_started",
    priority: "high",
    dueDate: dateOnly(-1), // overdue
    estimatedMinutes: 45,
    progress: 0,
    createdAt: iso(-10),
    updatedAt: iso(-10),
  },
  {
    id: "task-prep-coding",
    projectId: "proj-interview-prep",
    title: "Daily coding drill set",
    area: "career",
    status: "in_progress",
    priority: "medium",
    dueDate: dateOnly(0), // due today
    estimatedMinutes: 30,
    progress: 25,
    createdAt: iso(-7),
    updatedAt: iso(0),
  },

  // --- RL from scratch ---
  {
    id: "task-rl-dqn",
    projectId: "proj-rl-impl",
    title: "Implement DQN on CartPole",
    area: "learning",
    status: "done",
    priority: "medium",
    dueDate: dateOnly(-3),
    estimatedMinutes: 90,
    actualMinutes: 110,
    progress: 100,
    completedAt: iso(-3),
    createdAt: iso(-15),
    updatedAt: iso(-3),
  },
  {
    id: "task-rl-ppo",
    projectId: "proj-rl-impl",
    title: "Implement PPO with GAE",
    area: "learning",
    status: "in_progress",
    priority: "medium",
    dueDate: dateOnly(6),
    estimatedMinutes: 120,
    progress: 30,
    createdAt: iso(-5),
    updatedAt: iso(-1),
  },
  {
    id: "task-rl-reading",
    projectId: "proj-rl-impl",
    title: "Read Sutton & Barto ch. 13",
    area: "learning",
    status: "deferred",
    priority: "low",
    dueDate: dateOnly(9),
    estimatedMinutes: 75,
    progress: 0,
    createdAt: iso(-4),
    updatedAt: iso(-4),
  },

  // --- Admin / health / personal (unassigned, exercise the "Unassigned" path) ---
  {
    id: "task-admin-reimburse",
    title: "Submit conference travel reimbursement",
    area: "admin",
    status: "not_started",
    priority: "medium",
    dueDate: dateOnly(-4), // overdue
    estimatedMinutes: 20,
    progress: 0,
    createdAt: iso(-9),
    updatedAt: iso(-9),
  },
  {
    id: "task-admin-advisor",
    title: "Prep agenda for advisor meeting",
    area: "admin",
    status: "not_started",
    priority: "high",
    dueDate: dateOnly(1),
    estimatedMinutes: 25,
    progress: 0,
    createdAt: iso(-3),
    updatedAt: iso(-3),
  },
  {
    id: "task-health-run",
    title: "Morning run",
    area: "health",
    status: "done",
    priority: "low",
    dueDate: dateOnly(0),
    estimatedMinutes: 40,
    actualMinutes: 35,
    progress: 100,
    completedAt: iso(0),
    createdAt: iso(-1),
    updatedAt: iso(0),
  },
  {
    id: "task-personal-call",
    title: "Call family",
    area: "personal",
    status: "skipped",
    priority: "low",
    dueDate: dateOnly(-2),
    progress: 0,
    createdAt: iso(-6),
    updatedAt: iso(-2),
  },
];

// ---------------------------------------------------------------------------
// Resources (reading queue)
// ---------------------------------------------------------------------------

export const mockResources: Resource[] = [
  {
    id: "res-aguvis",
    projectId: "proj-cua-eval",
    title: "Aguvis: Unified Pure Vision GUI Agents",
    resourceType: "paper",
    url: "https://arxiv.org/abs/2412.04454",
    area: "research",
    priority: "critical",
    depth: "deep",
    status: "reading",
    estimatedMinutes: 90,
    dateStarted: iso(-2),
    createdAt: iso(-3),
    updatedAt: iso(-1),
  },
  {
    id: "res-osworld",
    projectId: "proj-cua-eval",
    title: "OSWorld benchmark",
    resourceType: "benchmark",
    url: "https://os-world.github.io",
    area: "research",
    priority: "high",
    depth: "implement",
    status: "to_read",
    estimatedMinutes: 120,
    createdAt: iso(-5),
    updatedAt: iso(-5),
  },
  {
    id: "res-spinningup",
    projectId: "proj-rl-impl",
    title: "Spinning Up in Deep RL",
    resourceType: "documentation",
    url: "https://spinningup.openai.com",
    area: "learning",
    priority: "high",
    depth: "medium",
    status: "skimmed",
    estimatedMinutes: 180,
    dateStarted: iso(-10),
    createdAt: iso(-12),
    updatedAt: iso(-4),
  },
  {
    id: "res-vla-survey",
    projectId: "proj-vlm4vla",
    title: "Vision-Language-Action models survey",
    resourceType: "paper",
    url: "https://arxiv.org/abs/2405.14093",
    area: "research",
    priority: "medium",
    depth: "skim",
    status: "to_read",
    estimatedMinutes: 60,
    createdAt: iso(-2),
    updatedAt: iso(-2),
  },
  {
    id: "res-sysdesign",
    title: "ML System Design interview guide",
    resourceType: "blog",
    url: "https://example.com/ml-system-design",
    area: "career",
    priority: "high",
    depth: "medium",
    status: "to_read",
    estimatedMinutes: 50,
    createdAt: iso(-6),
    updatedAt: iso(-6),
  },
  {
    id: "res-sutton",
    projectId: "proj-rl-impl",
    title: "Sutton & Barto: Reinforcement Learning",
    resourceType: "book",
    area: "learning",
    priority: "medium",
    depth: "deep",
    status: "deep_read",
    estimatedMinutes: 600,
    dateStarted: iso(-30),
    createdAt: iso(-30),
    updatedAt: iso(-3),
  },
];

// ---------------------------------------------------------------------------
// Sprints
// ---------------------------------------------------------------------------

export const mockSprints: Sprint[] = [
  {
    id: "sprint-current",
    title: "Sprint: Benchmark momentum",
    // Brackets today so getCurrentSprint() resolves to this one.
    startDate: dateOnly(-3),
    endDate: dateOnly(3),
    theme: "Research execution",
    objective: "Get the CUA benchmark running end-to-end and keep interview prep moving.",
    createdAt: iso(-4),
    updatedAt: iso(0),
  },
  {
    id: "sprint-prev",
    title: "Sprint: Foundations",
    startDate: dateOnly(-10),
    endDate: dateOnly(-4),
    theme: "Setup",
    objective: "Stand up data tooling and RL baselines.",
    retrospective: "Dataloader and DQN landed; benchmark curation slipped to this sprint.",
    createdAt: iso(-11),
    updatedAt: iso(-4),
  },
];

export const mockSprintTasks: SprintTask[] = [
  { id: "st-1", sprintId: "sprint-current", taskId: "task-cua-harness", createdAt: iso(-3) },
  { id: "st-2", sprintId: "sprint-current", taskId: "task-cua-curate", createdAt: iso(-3) },
  { id: "st-3", sprintId: "sprint-current", taskId: "task-cua-baseline", createdAt: iso(-3) },
  { id: "st-4", sprintId: "sprint-current", taskId: "task-vla-backbone", createdAt: iso(-3) },
  { id: "st-5", sprintId: "sprint-current", taskId: "task-prep-coding", createdAt: iso(-3) },
  { id: "st-6", sprintId: "sprint-current", taskId: "task-rl-ppo", createdAt: iso(-3) },
  // Two already-completed tasks so the sprint shows real momentum mid-week.
  { id: "st-7", sprintId: "sprint-current", taskId: "task-vla-dataloader", createdAt: iso(-3) },
  { id: "st-8", sprintId: "sprint-current", taskId: "task-rl-dqn", createdAt: iso(-3) },
  // Skipped task stays linked to demonstrate it is excluded from the denominator.
  { id: "st-9", sprintId: "sprint-current", taskId: "task-personal-call", createdAt: iso(-3) },
];
