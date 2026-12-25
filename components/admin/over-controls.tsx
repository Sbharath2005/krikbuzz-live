"use client";

import { useEffect, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { dataService } from "@/lib/api/service";
import type { MatchState } from "@/lib/types";

/** Demo control that simulates the bowler starting his run-up, which locks the upcoming over's predictions. */
export function OverControls({ matchId }: { matchId: string }) {
  const [state, setState] = useState<MatchState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    dataService.getMatchState(matchId).then((s) => active && setState(s));
    return () => {
      active = false;
    };
  }, [matchId]);

  async function set(started: boolean) {
    setBusy(true);
    const next = await dataService.setNextOverStarted(matchId, started);
    setState(next);
    setBusy(false);
  }

  const started = state?.nextOverStarted ?? false;
  const overLabel = state?.nextOver ? `Over ${state.nextOver.over}` : "next over";

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-h3 font-semibold">Prediction lock</h2>
        <Badge tone={started ? "live" : "positive"} dot>
          {started ? "Locked" : "Open"}
        </Badge>
      </div>
      <p className="mb-4 text-meta text-muted">
        Simulates the bowler starting his run-up for {overLabel}. Predictions on the Predictions screen lock immediately and the server rejects new calls.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="secondary" onClick={() => set(true)} disabled={busy || started || !state?.nextOver} className="flex-1">
          <Lock className="size-4" aria-hidden="true" /> Start run-up (lock)
        </Button>
        <Button variant="secondary" onClick={() => set(false)} disabled={busy || !started} className="flex-1">
          <Unlock className="size-4" aria-hidden="true" /> Reopen predictions
        </Button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {started ? `Predictions for ${overLabel} are locked.` : `Predictions for ${overLabel} are open.`}
      </p>
    </Card>
  );
}
