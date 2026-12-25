"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Lock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-panels";
import { dataService } from "@/lib/api/service";
import type { Prediction } from "@/lib/types";
import { cn } from "@/lib/utils";

const REFRESH_MS = 3000;

export function PredictionPanel({ matchId, prediction }: { matchId: string; prediction: Prediction | undefined }) {
  const groupId = useId();
  const [current, setCurrent] = useState<Prediction | undefined>(prediction);
  const [selected, setSelected] = useState<string | undefined>(prediction?.submittedOptionId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentId = current?.id;

  // Keep the lock state current. The demo refreshes by polling; the backend should push an
  // "over started" event over Socket.IO and update the same state.
  useEffect(() => {
    if (!currentId) return;
    let active = true;
    const refresh = async () => {
      const board = await dataService.getPredictions(matchId);
      if (!active) return;
      const latest = board.open.find((p) => p.id === currentId);
      if (latest) setCurrent(latest);
    };
    void refresh();
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [matchId, currentId]);

  if (!current) {
    return (
      <EmptyState
        title="No open predictions"
        description="Predictions open once the previous over is complete. Check back shortly."
      />
    );
  }

  const submitted = current.submittedOptionId;
  const locked = current.status !== "open";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !current || locked) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await dataService.submitPrediction(current.id, selected);
      setCurrent(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn’t save your prediction. Try again.");
      // Re-read the lock state in case the over has started.
      const board = await dataService.getPredictions(matchId);
      const latest = board.open.find((p) => p.id === current.id);
      if (latest) setCurrent(latest);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="flex flex-col gap-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge tone="accent">{current.overLabel}</Badge>
        {locked ? (
          <span className="inline-flex items-center gap-2 text-meta font-semibold text-muted">
            <Lock className="size-4" aria-hidden="true" /> Locked
          </span>
        ) : (
          <Badge tone="positive" dot>
            Open
          </Badge>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <h2 id={`${groupId}-question`} className="text-h2 font-bold">
          {current.question}
        </h2>
        <p className="text-small text-muted">{current.lockNote}</p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-6">
        <fieldset disabled={locked || saving} className="flex flex-col gap-3">
          <legend className="sr-only">Choose a run range for {current.overLabel}</legend>
          <div role="radiogroup" aria-labelledby={`${groupId}-question`} className="grid gap-3 sm:grid-cols-3">
            {current.options.map((option) => {
              const checked = selected === option.id;
              const correct = current.correctOptionId === option.id;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "relative flex min-h-[96px] cursor-pointer flex-col items-start justify-center gap-1 rounded-card border p-5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent has-[:disabled]:cursor-not-allowed",
                    checked ? "border-accent bg-accent-tint" : "border-border-strong bg-elevated hover:bg-elevated-hover",
                    locked && "opacity-70",
                  )}
                >
                  <input
                    type="radio"
                    name={`${groupId}-options`}
                    value={option.id}
                    checked={checked}
                    onChange={() => setSelected(option.id)}
                    className="peer sr-only"
                  />
                  <span className="text-h3 font-semibold">{option.label}</span>
                  <span className="text-meta text-muted">
                    {checked ? "Your call" : submitted === option.id ? "Saved" : "Tap to select"}
                  </span>
                  {correct && <CheckCircle2 className="absolute right-4 top-4 size-5 text-positive" aria-label="Correct call" />}
                </label>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-control border border-live/40 bg-live-bg/40 px-4 py-3 text-small text-live-text">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-small text-muted" aria-live="polite">
            {locked
              ? submitted
                ? `Locked with your call: ${current.options.find((o) => o.id === submitted)?.label ?? submitted}.`
                : "Predictions for this over are closed. No call was saved."
              : submitted
                ? "Your call is saved. You can change it until the bowler starts his run-up."
                : "No call saved yet."}
          </p>
          <Button type="submit" disabled={locked || !selected || saving || selected === submitted} className="w-full sm:w-auto">
            {saving ? "Saving…" : submitted ? "Update call" : "Save call"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
