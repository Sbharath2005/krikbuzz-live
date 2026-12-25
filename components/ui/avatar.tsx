import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-7 text-meta",
  md: "size-9 text-meta",
  lg: "size-16 text-h3",
} as const;

export function Avatar({
  initials,
  size = "md",
  tone = "neutral",
  className,
}: {
  initials: string;
  size?: keyof typeof sizes;
  tone?: "neutral" | "accent" | "positive" | "you";
  className?: string;
}) {
  const toneClass = {
    neutral: "border-border-strong bg-elevated text-white",
    accent: "border-accent/40 bg-accent-tint text-accent-soft",
    positive: "border-positive/40 bg-mint-bg text-mint",
    you: "border-accent bg-accent text-accent-ink",
  }[tone];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-semibold",
        sizes[size],
        toneClass,
        className,
      )}
    >
      {initials}
    </span>
  );
}
