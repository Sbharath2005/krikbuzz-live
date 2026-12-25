"use client";

import { cn } from "@/lib/utils";

export function Segmented<T extends string>({
  label,
  caption,
  options,
  value,
  onChange,
}: {
  label: string;
  caption?: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="grid w-full grid-flow-col auto-cols-fr gap-1 rounded-full border border-border bg-surface p-1 sm:inline-grid sm:w-auto sm:auto-cols-auto">
      {caption && <span className="flex items-center px-3 text-meta text-muted">{caption}</span>}
      {options.map((option) => {
        const pressed = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-9 cursor-pointer rounded-full px-3 text-meta font-semibold transition-colors sm:px-4",
              pressed ? "bg-accent text-accent-ink" : "text-muted hover:text-white",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
