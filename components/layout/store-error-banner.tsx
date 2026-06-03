"use client";

import { AlertTriangle } from "lucide-react";

import { useStoreContext } from "@/lib/store/store-context";

/** Surfaces the store's last load/mutation error above the module content. */
export function StoreErrorBanner() {
  const { error } = useStoreContext();
  if (!error) return null;

  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-sm text-danger ring-1 ring-danger/20"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{error}</span>
    </div>
  );
}
