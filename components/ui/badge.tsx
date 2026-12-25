import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-meta font-semibold",
  {
    variants: {
      tone: {
        live: "border-live/40 bg-live-bg text-live-text uppercase tracking-[0.04em]",
        neutral: "border-border bg-surface text-muted",
        accent: "border-accent/40 bg-accent-tint text-accent-soft",
        positive: "border-positive/30 bg-mint-bg text-mint",
        warning: "border-warning/30 bg-surface text-warning",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({
  tone,
  dot = false,
  className,
  children,
}: VariantProps<typeof badgeVariants> & { dot?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn(badgeVariants({ tone }), className)}>
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/** Red dot + uppercase label. Status is never conveyed by colour alone. */
export function LiveBadge({ label = "Live", className }: { label?: string; className?: string }) {
  return (
    <Badge tone="live" dot className={className}>
      {label}
    </Badge>
  );
}
