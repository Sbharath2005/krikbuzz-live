import { cn } from "@/lib/utils";
import type { TeamCode } from "@/lib/types";

const tones: Record<TeamCode, string> = {
  IND: "border-accent/40 bg-accent-tint text-accent-soft",
  AUS: "border-positive/40 bg-elevated text-positive",
  ENG: "border-accent/40 bg-accent-tint text-accent-soft",
  NZ: "border-border-strong bg-elevated text-white",
  SA: "border-positive/40 bg-elevated text-positive",
  PAK: "border-border-strong bg-elevated text-white",
};

export function TeamBadge({ code, size = "sm", className }: { code: TeamCode; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-semibold",
        size === "sm" ? "size-8 text-meta" : "size-12 text-small",
        tones[code],
        className,
      )}
    >
      {code}
    </span>
  );
}

const ballTone: Record<string, string> = {
  "4": "bg-mint-bg text-mint",
  "6": "bg-accent-tint text-accent-soft",
  W: "bg-live-bg text-live-text",
  "0": "bg-elevated text-muted",
};

export function BallChip({ outcome }: { outcome: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-full font-mono text-meta font-medium",
        ballTone[outcome] ?? "bg-elevated text-white",
      )}
      aria-label={`Ball ${outcome === "W" ? "wicket" : outcome}`}
    >
      {outcome}
    </span>
  );
}
