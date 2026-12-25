import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-control bg-elevated", className)} />;
}

export function LoadingBlock({ label = "Loading", lines = 3 }: { label?: string; lines?: number }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3 rounded-card border border-border bg-surface p-6">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn("h-4", i === 0 && "h-6 w-1/2", i === lines - 1 && "w-2/3")} />
      ))}
    </div>
  );
}
