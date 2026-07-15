"use client";

import { useEffect, useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import {
  ArrowRight,
  CalendarRange,
  Clock,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Task, TaskStatus } from "@/types";
import { AreaBadge, PriorityBadge } from "@/components/dashboard/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TASK_STATUS_DOT_CLASSES, TASK_STATUS_OPTIONS } from "@/lib/labels";
import { formatDueLabel } from "@/lib/dates";
import { getTaskDueState } from "@/lib/reminders";
import { cn } from "@/lib/utils";

interface TaskCardActions {
  onEdit: (task: Task) => void;
  onMove: (taskId: string, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

interface TaskBoardCardProps extends TaskCardActions {
  task: Task;
  projectTitle?: string;
  inCurrentSprint?: boolean;
}

/** Shared card body so the draggable card and its drag-overlay clone match. */
function CardBody({
  task,
  projectTitle,
  inCurrentSprint,
  menu,
}: {
  task: Task;
  projectTitle?: string;
  inCurrentSprint?: boolean;
  menu?: React.ReactNode;
}) {
  const dueState = getTaskDueState(task);
  const isDone = task.status === "done";

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "min-w-0 text-sm leading-snug font-medium text-foreground",
            isDone && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </p>
        {menu}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        <AreaBadge area={task.area} />
        {inCurrentSprint ? (
          <Badge variant="secondary" className="border-transparent bg-primary/15 text-primary">
            <CalendarRange className="size-3" aria-hidden />
            Sprint
          </Badge>
        ) : null}
        {dueState !== "none" && task.dueDate ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs",
              dueState === "overdue"
                ? "text-danger"
                : dueState === "due_today"
                  ? "text-warning"
                  : "text-muted-foreground",
            )}
          >
            <Clock className="size-3" aria-hidden />
            {formatDueLabel(task.dueDate)}
          </span>
        ) : null}
      </div>

      {projectTitle ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <FolderKanban className="size-3 shrink-0" aria-hidden />
          <span className="truncate">{projectTitle}</span>
        </p>
      ) : null}
    </>
  );
}

const cardClasses =
  "flex flex-col gap-2 rounded-xl bg-card p-3 shadow-xs ring-1 ring-foreground/10";

/** Draggable kanban card. Click opens edit; the menu is the keyboard/touch
 * fallback for moving between columns (drag-and-drop must never be the only
 * way to change status). */
export function TaskBoardCard({
  task,
  projectTitle,
  inCurrentSprint,
  onEdit,
  onMove,
  onDelete,
}: TaskBoardCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  // A drop fires a trailing click on the source card; swallow that one click
  // so finishing a drag never opens the edit dialog.
  const wasDragging = useRef(false);
  useEffect(() => {
    if (isDragging) wasDragging.current = true;
  }, [isDragging]);

  function handleClick() {
    if (wasDragging.current) {
      wasDragging.current = false;
      return;
    }
    onEdit(task);
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      data-task-card
      onClick={handleClick}
      className={cn(
        cardClasses,
        "group/task-card cursor-grab touch-none transition-[box-shadow,opacity] select-none",
        "hover:shadow-md hover:ring-foreground/20",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        // The original stays in place as a dimmed placeholder; the DragOverlay
        // renders the lifted clone.
        isDragging && "opacity-40",
      )}
    >
      <CardBody
        task={task}
        projectTitle={projectTitle}
        inCurrentSprint={inCurrentSprint}
        menu={
          <TaskCardMenu task={task} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />
        }
      />
    </div>
  );
}

/** Static clone rendered inside the DragOverlay while a card is lifted. */
export function TaskBoardCardPreview({
  task,
  projectTitle,
  inCurrentSprint,
}: {
  task: Task;
  projectTitle?: string;
  inCurrentSprint?: boolean;
}) {
  return (
    <div className={cn(cardClasses, "rotate-2 cursor-grabbing shadow-xl ring-primary/40")}>
      <CardBody task={task} projectTitle={projectTitle} inCurrentSprint={inCurrentSprint} />
    </div>
  );
}

function TaskCardMenu({ task, onEdit, onMove, onDelete }: { task: Task } & TaskCardActions) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Task actions for "${task.title}"`}
          className="-mt-0.5 -mr-1 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/task-card:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
          // Keep menu interactions from starting a drag or opening the editor.
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          <MoreHorizontal aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <DropdownMenuItem onSelect={() => onEdit(task)}>
          <Pencil aria-hidden />
          Edit task
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <ArrowRight aria-hidden />
            Move to
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {TASK_STATUS_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                disabled={option.value === task.status}
                onSelect={() => onMove(task.id, option.value as TaskStatus)}
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    TASK_STATUS_DOT_CLASSES[option.value as TaskStatus],
                  )}
                  aria-hidden
                />
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(task)}>
          <Trash2 aria-hidden />
          Delete task
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
