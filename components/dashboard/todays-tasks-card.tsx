import { CheckCircle2, ListChecks } from "lucide-react";

import type { Task } from "@/types";
import { SectionCard } from "@/components/dashboard/section-card";
import { TaskRow } from "@/components/dashboard/task-row";
import { EmptyState } from "@/components/layout/empty-state";
import { Separator } from "@/components/ui/separator";

/** Today's top 3 ranked tasks. */
export function TodaysTasksCard({ tasks }: { tasks: Task[] }) {
  return (
    <SectionCard title="Today's top tasks" icon={ListChecks} count={tasks.length}>
      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Nothing demanding your focus"
          description="No priority tasks for today. Plan ahead or take a breather."
        />
      ) : (
        <div className="flex flex-col">
          {tasks.map((task, index) => (
            <div key={task.id}>
              {index > 0 ? <Separator /> : null}
              <TaskRow task={task} />
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
