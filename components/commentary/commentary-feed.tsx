"use client";

import { useState } from "react";
import { Badge, LiveBadge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/state-panels";
import { LoadingBlock } from "@/components/ui/skeleton";
import { BallChip } from "@/components/match/team-badge";
import type { Delivery, Match } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MessageSquareOff } from "lucide-react";

type ViewState = "live" | "loading" | "empty";

export function CommentaryFeed({ match, deliveries }: { match: Match; deliveries: Delivery[] }) {
  const [view, setView] = useState<ViewState>("live");

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="commentary-title" className="flex flex-col gap-4 rounded-panel border border-border bg-surface p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            {match.status === "live" ? <LiveBadge label={`Live · ${match.innings[1].overs} ov`} /> : <Badge>{match.statusLabel}</Badge>}
            <span className="text-meta font-semibold text-muted">{match.series}</span>
          </div>
          <h1 id="commentary-title" className="text-h2 font-bold md:text-[1.75rem]">
            Ball-by-ball commentary
          </h1>
          <p className="text-small text-muted">
            {match.title} · {match.innings[1].teamName} {match.innings[1].score}
          </p>
        </div>
        <Segmented<ViewState>
          label="Commentary view state"
          value={view}
          onChange={setView}
          options={[
            { value: "live", label: "Live feed" },
            { value: "loading", label: "Loading" },
            { value: "empty", label: "Empty" },
          ]}
        />
      </section>

      {view === "loading" && <LoadingBlock label="Loading commentary" lines={5} />}

      {view === "empty" && (
        <EmptyState
          icon={MessageSquareOff}
          title="No deliveries yet"
          description="Commentary will appear here as soon as the first ball is bowled."
        />
      )}

      {view === "live" && deliveries.length === 0 && (
        <EmptyState
          icon={MessageSquareOff}
          title="No commentary for this match"
          description="This demonstration match has no ball-by-ball feed. Try the India vs Australia match for a full sample."
        />
      )}

      {view === "live" && deliveries.length > 0 && (
        <ol aria-label="Delivery feed, newest first" aria-live="polite" className="flex flex-col gap-3">
          {deliveries.map((d) =>
            d.summary ? (
              <li key={d.id} className="flex items-center justify-between rounded-card border border-dashed border-border-strong bg-chrome px-5 py-3 text-small">
                <span className="font-semibold">{d.summary.title}</span>
                <span className="font-mono text-meta text-muted">{d.summary.detail}</span>
              </li>
            ) : (
              <li
                key={d.id}
                className={cn(
                  "flex gap-4 rounded-card border border-border bg-surface p-5 md:gap-6",
                  d.isNewest && "border-accent/50 shadow-[0_0_0_1px_rgb(184_245_80/0.2)]",
                )}
              >
                <div className="flex w-20 shrink-0 flex-col items-start gap-2">
                  <span className="font-mono text-small font-semibold">{d.over}</span>
                  <BallChip outcome={d.outcome} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="text-meta font-semibold text-muted">
                      {d.bowler} to {d.batter}
                    </span>
                    <Badge tone={d.outcome === "W" ? "live" : d.outcome === "4" || d.outcome === "6" ? "accent" : "neutral"}>
                      {d.outcomeLabel}
                    </Badge>
                    {d.isNewest && <span className="text-meta font-semibold text-accent">Newest</span>}
                  </div>
                  <p className="text-body text-white">{d.text}</p>
                </div>
              </li>
            ),
          )}
        </ol>
      )}
    </div>
  );
}
