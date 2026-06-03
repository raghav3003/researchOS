"use client";

import { ALL_FILTER, FilterSelect } from "@/components/shared/filter-select";
import {
  AREA_OPTIONS,
  PRIORITY_OPTIONS,
  RESOURCE_STATUS_OPTIONS,
  RESOURCE_TYPE_OPTIONS,
} from "@/lib/labels";

export interface ResourceFilterValues {
  status: string;
  type: string;
  area: string;
  priority: string;
}

export const DEFAULT_RESOURCE_FILTERS: ResourceFilterValues = {
  status: ALL_FILTER,
  type: ALL_FILTER,
  area: ALL_FILTER,
  priority: ALL_FILTER,
};

interface ResourceFiltersProps {
  values: ResourceFilterValues;
  onChange: (values: ResourceFilterValues) => void;
}

export function ResourceFilters({ values, onChange }: ResourceFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterSelect
        label="Status"
        value={values.status}
        onValueChange={(status) => onChange({ ...values, status })}
        options={RESOURCE_STATUS_OPTIONS}
      />
      <FilterSelect
        label="Type"
        value={values.type}
        onValueChange={(type) => onChange({ ...values, type })}
        options={RESOURCE_TYPE_OPTIONS}
      />
      <FilterSelect
        label="Area"
        value={values.area}
        onValueChange={(area) => onChange({ ...values, area })}
        options={AREA_OPTIONS}
      />
      <FilterSelect
        label="Priority"
        value={values.priority}
        onValueChange={(priority) => onChange({ ...values, priority })}
        options={PRIORITY_OPTIONS}
      />
    </div>
  );
}
