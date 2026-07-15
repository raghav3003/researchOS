"use client";

import { ALL_FILTER, FilterSelect } from "@/components/shared/filter-select";
import { AREA_OPTIONS, PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from "@/lib/labels";

export interface TaskFilterValues {
  status: string;
  priority: string;
  area: string;
}

export const DEFAULT_TASK_FILTERS: TaskFilterValues = {
  status: ALL_FILTER,
  priority: ALL_FILTER,
  area: ALL_FILTER,
};

interface TaskFiltersProps {
  values: TaskFilterValues;
  onChange: (values: TaskFilterValues) => void;
  /** Hide the status filter (the board view already partitions by status). */
  hideStatus?: boolean;
}

export function TaskFilters({ values, onChange, hideStatus }: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {hideStatus ? null : (
        <FilterSelect
          label="Status"
          value={values.status}
          onValueChange={(status) => onChange({ ...values, status })}
          options={TASK_STATUS_OPTIONS}
        />
      )}
      <FilterSelect
        label="Priority"
        value={values.priority}
        onValueChange={(priority) => onChange({ ...values, priority })}
        options={PRIORITY_OPTIONS}
      />
      <FilterSelect
        label="Area"
        value={values.area}
        onValueChange={(area) => onChange({ ...values, area })}
        options={AREA_OPTIONS}
      />
    </div>
  );
}
