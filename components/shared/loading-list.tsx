/** Calm skeleton shown while the local store hydrates from localStorage. */
export function LoadingList({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-xl bg-muted/50 ring-1 ring-foreground/5"
        />
      ))}
    </div>
  );
}
