import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  /** Validation message shown beneath the control. */
  error?: string;
  /** Marks the control optional in the label. */
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + error wrapper, for consistent form layout. */
export function FormField({
  label,
  htmlFor,
  error,
  optional,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-center gap-1.5 text-sm font-medium">
        {label}
        {optional ? (
          <span className="text-xs font-normal text-muted-foreground">Optional</span>
        ) : null}
      </label>
      {children}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
