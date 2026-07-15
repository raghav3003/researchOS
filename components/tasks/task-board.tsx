"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { Plus } from "lucide-react";

import type { Project, Task, TaskStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { TaskBoardCard, TaskBoardCardPreview } from "@/components/tasks/task-card";
import {
  PRIORITY_RANK,
  TASK_STATUSES,
  TASK_STATUS_DOT_CLASSES,
  TASK_STATUS_LABELS,
} from "@/lib/labels";
import { parseLocalDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface TaskBoardProps {
  tasks: Task[];
  projects: Project[];
  currentSprintTaskIds: Set<string>;
  onEdit: (task: Task) => void;
  /** Open the create dialog pre-set to this column's status. */
  onAdd: (status: TaskStatus) => void;
  onMove: (taskId: string, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

/** Within a column, urgent work floats to the top: priority, then due date. */
function compareCards(a: Task, b: Task): number {
  const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (byPriority !== 0) return byPriority;

  const dueA = a.dueDate ? parseLocalDate(a.dueDate).getTime() : Infinity;
  const dueB = b.dueDate ? parseLocalDate(b.dueDate).getTime() : Infinity;
  return dueA - dueB;
}

// Keyboard drags jump one column (or roughly one card) per arrow press instead
// of dnd-kit's 25px default, so moving a card right is a single keystroke.
const COLUMN_STEP = 316; // w-72 column + gap
const CARD_STEP = 96;
const boardKeyboardCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates }) => {
  switch (event.code) {
    case "ArrowRight":
      return { ...currentCoordinates, x: currentCoordinates.x + COLUMN_STEP };
    case "ArrowLeft":
      return { ...currentCoordinates, x: currentCoordinates.x - COLUMN_STEP };
    case "ArrowDown":
      return { ...currentCoordinates, y: currentCoordinates.y + CARD_STEP };
    case "ArrowUp":
      return { ...currentCoordinates, y: currentCoordinates.y - CARD_STEP };
  }
  return undefined;
};

/** Kanban view of tasks: one droppable column per status, cards draggable
 * between them. Dropping a card calls `onMove` (i.e. setTaskStatus); nothing
 * else about the task changes, so the board is a pure status editor. */
export function TaskBoard({
  tasks,
  projects,
  currentSprintTaskIds,
  onEdit,
  onAdd,
  onMove,
  onDelete,
}: TaskBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    // Small distance threshold keeps plain clicks (open editor) distinct from drags.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: boardKeyboardCoordinates }),
  );

  const projectTitles = useMemo(
    () => new Map(projects.map((project) => [project.id, project.title])),
    [projects],
  );

  const columns = useMemo(
    () =>
      TASK_STATUSES.map((status) => ({
        status,
        tasks: tasks.filter((task) => task.status === status).sort(compareCards),
      })),
    [tasks],
  );

  function handleDragStart(event: DragStartEvent) {
    const task = event.active.data.current?.task as Task | undefined;
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const task = event.active.data.current?.task as Task | undefined;
    const target = event.over?.id as TaskStatus | undefined;
    setActiveTask(null);
    if (task && target && target !== task.status) {
      onMove(task.id, target);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      {/* items-stretch: every column matches the tallest, so short columns
          still present a full-height drop target */}
      <div className="scrollbar-subtle -mx-1 flex items-stretch gap-3 overflow-x-auto px-1 pb-4">
        {columns.map(({ status, tasks: columnTasks }) => (
          <BoardColumn key={status} status={status} count={columnTasks.length} onAdd={onAdd}>
            {columnTasks.map((task) => (
              <TaskBoardCard
                key={task.id}
                task={task}
                projectTitle={task.projectId ? projectTitles.get(task.projectId) : undefined}
                inCurrentSprint={currentSprintTaskIds.has(task.id)}
                onEdit={onEdit}
                onMove={onMove}
                onDelete={onDelete}
              />
            ))}
          </BoardColumn>
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <TaskBoardCardPreview
            task={activeTask}
            projectTitle={
              activeTask.projectId ? projectTitles.get(activeTask.projectId) : undefined
            }
            inCurrentSprint={currentSprintTaskIds.has(activeTask.id)}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({
  status,
  count,
  onAdd,
  children,
}: {
  status: TaskStatus;
  count: number;
  onAdd: (status: TaskStatus) => void;
  children: React.ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  const label = TASK_STATUS_LABELS[status];

  return (
    <section
      aria-label={`${label} column`}
      className="flex w-72 shrink-0 flex-col rounded-2xl bg-muted/40 ring-1 ring-foreground/5"
    >
      <header className="flex items-center gap-2 px-3 pt-2.5 pb-1.5">
        <span
          className={cn("size-2 shrink-0 rounded-full", TASK_STATUS_DOT_CLASSES[status])}
          aria-hidden
        />
        <h2 className="text-sm font-medium text-foreground">{label}</h2>
        <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground tabular-nums">
          {count}
        </span>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Add task in ${label}`}
          className="ml-auto text-muted-foreground"
          onClick={() => onAdd(status)}
        >
          <Plus aria-hidden />
        </Button>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-20 flex-1 flex-col gap-2 rounded-b-2xl p-2 pt-1 transition-colors",
          isOver && "bg-primary/5 ring-1 ring-primary/25 ring-inset",
        )}
      >
        {children}
        {count === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
            {isOver ? "Release to move here" : "No tasks"}
          </p>
        ) : null}
      </div>
    </section>
  );
}
