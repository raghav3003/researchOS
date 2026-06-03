import { AlertTriangle, CheckCircle2 } from "lucide-react";

import type { Task } from "@/types";
import { SectionCard } from "@/components/dashboard/section-card";
import { TaskRow } from "@/components/dashboard/task-row";
import { EmptyState } from "@/components/layout/empty-state";
import { Separator } from "@/components/ui/separator";

/** Tasks whose due date has passed and are not done. */
export function OverdueTasksCard({ tasks }: { tasks: Task[] }) {
  return (
    <SectionCard title="Overdue" icon={AlertTriangle} count={tasks.length}>
      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Nothing overdue"
          description="You're on top of your deadlines."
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
