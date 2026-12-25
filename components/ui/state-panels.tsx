import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Inbox } from "lucide-react";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-elevated text-muted">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <h3 className="text-h3 text-white">{title}</h3>
      <p className="max-w-sm text-small text-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  action,
  headingAs: Heading = "h3",
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  headingAs?: "h1" | "h2" | "h3";
}) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-live/40 bg-live-bg/40 px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-live-bg text-live-text">
        <AlertTriangle aria-hidden="true" className="size-6" />
      </span>
      <Heading className="text-h3 text-white">{title}</Heading>
      <p className="max-w-sm text-small text-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
