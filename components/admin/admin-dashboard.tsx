"use client";

import { useState } from "react";
import { Pause, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { Badge, LiveBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AdminOverview } from "@/lib/types";

type FeedState = "running" | "paused" | "reset";

export function AdminDashboard({ overview }: { overview: AdminOverview }) {
  const [feed, setFeed] = useState<FeedState>("running");
  const [log, setLog] = useState<string[]>([]);

  function act(action: FeedState | "review", label: string) {
    if (action !== "review") setFeed(action);
    setLog((l) => [`${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} · ${label}`, ...l].slice(0, 5));
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="admin-title" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="admin-title" className="text-h2 font-bold md:text-[1.75rem]">
              Admin dashboard
            </h1>
            <Badge tone="warning">Demo feed</Badge>
          </div>
          <p className="text-small text-muted">
            Simulated match controls. Access control is not enforced in this frontend-only demo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Demo feed controls">
          <Button variant="secondary" size="md" onClick={() => act("running", "Demo feed started")} disabled={feed === "running"}>
            <Play className="size-4" aria-hidden="true" /> Start
          </Button>
          <Button variant="secondary" size="md" onClick={() => act("paused", "Demo feed paused")} disabled={feed === "paused"}>
            <Pause className="size-4" aria-hidden="true" /> Pause
          </Button>
          <Button variant="secondary" size="md" onClick={() => act("reset", "Demo match reset")}>
            <RotateCcw className="size-4" aria-hidden="true" /> Reset
          </Button>
        </div>
      </section>

      <p className="sr-only" aria-live="polite">Demo feed is {feed}.</p>

      <section aria-label="Key figures" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overview.kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <p className="text-meta font-semibold uppercase tracking-[0.06em] text-muted">{k.label}</p>
            <p className="mt-2 font-mono text-h2 font-bold">{k.value}</p>
            <p className="mt-1 text-meta text-muted">{k.detail}</p>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between border-b border-border p-5">
            <h2 className="text-h3 font-semibold">Recent match events</h2>
            <span className="text-meta text-muted">Feed: <span className="font-semibold text-white">{feed}</span></span>
          </div>
          <ul className="divide-y divide-border">
            {overview.events.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {e.tone === "live" ? <LiveBadge label="Wicket" /> : <span className="text-small font-semibold">{e.title}</span>}
                  </div>
                  <p className="mt-1 text-meta text-muted">{e.detail}</p>
                </div>
                <time className="shrink-0 text-meta text-muted">{e.time}</time>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col gap-6 xl:col-span-5">
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-h3 font-semibold">
              <ShieldCheck className="size-5 text-accent" aria-hidden="true" /> Administrative controls
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {overview.controls.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() =>
                      c.id === "sim-start"
                        ? act("running", "Demo feed started")
                        : c.id === "sim-pause"
                          ? act("paused", "Demo feed paused")
                          : c.id === "sim-reset"
                            ? act("reset", "Demo match reset")
                            : act("review", "Opened flagged chat queue (demo)")
                    }
                    className="flex h-full w-full cursor-pointer flex-col items-start gap-1 rounded-card border border-border-strong bg-elevated p-4 text-left transition-colors hover:bg-elevated-hover focus-visible:outline-accent"
                  >
                    <span className="text-small font-semibold">{c.title}</span>
                    <span className="text-meta text-muted">{c.detail}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-h3 font-semibold">Action log</h2>
            {log.length === 0 ? (
              <p className="text-small text-muted">No actions yet this session.</p>
            ) : (
              <ol className="flex flex-col gap-2 font-mono text-meta text-muted" aria-label="Recent admin actions">
                {log.map((entry, i) => (
                  <li key={i}>{entry}</li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
