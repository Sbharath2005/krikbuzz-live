import type { Metadata } from "next";
import { PredictionHistory } from "@/components/predictions/prediction-history";
import { PredictionPanel } from "@/components/predictions/prediction-panel";
import { dataService } from "@/lib/api/service";

export const metadata: Metadata = { title: "Predictions" };



export default async function PredictionsPage() {
  const matchId = await dataService.getFeaturedMatchId();
  const [match, state, board] = await Promise.all([
    dataService.getMatch(matchId),
    dataService.getMatchState(matchId),
    dataService.getPredictions(matchId),
  ]);
  const active = board.open[0];
  const completed = state?.completedOver;
  const next = state?.nextOver;

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 py-6 sm:px-6 md:py-8">
      <header className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted">{match?.series}</p>
        <h1 className="text-h2 font-bold md:text-[1.75rem]">Predictions</h1>
        <p className="text-small text-muted">Call the runs in the next over before the bowler starts his run-up. Correct calls earn +100 points.</p>
      </header>

      <section aria-labelledby="over-state-heading" className="grid gap-4 md:grid-cols-2">
        <h2 id="over-state-heading" className="sr-only">Over status</h2>
        <div className="rounded-card border border-border bg-surface p-5">
          <p className="text-meta font-semibold uppercase tracking-[0.06em] text-muted">Completed over</p>
          {completed ? (
            <>
              <p className="mt-2 font-mono text-h3 font-bold">Over {completed.over}</p>
              <p className="mt-1 text-small text-muted">
                {completed.runs} runs · {completed.wickets} {completed.wickets === 1 ? "wicket" : "wickets"} · {completed.bowler}
              </p>
            </>
          ) : (
            <p className="mt-2 text-small text-muted">No over has been completed yet.</p>
          )}
        </div>
        <div className="rounded-card border border-accent/40 bg-accent-tint/40 p-5">
          <p className="text-meta font-semibold uppercase tracking-[0.06em] text-accent-soft">Upcoming over</p>
          {next ? (
            <>
              <p className="mt-2 font-mono text-h3 font-bold">Over {next.over}</p>
              <p className="mt-1 text-small text-muted">
                {next.bowler} to bowl · predictions {state?.nextOverStarted ? "locked" : "open until the run-up begins"}
              </p>
            </>
          ) : (
            <p className="mt-2 text-small text-muted">No upcoming over is scheduled.</p>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PredictionPanel matchId={matchId} prediction={active} />
        </div>
        <aside aria-labelledby="rules-heading" className="rounded-card border border-border bg-surface p-6 lg:col-span-4">
          <h2 id="rules-heading" className="mb-4 text-h3 font-semibold">How scoring works</h2>
          <ol className="flex list-decimal flex-col gap-3 pl-5 text-small text-muted marker:font-mono marker:text-accent">
            <li>Pick one run range for the upcoming over.</li>
            <li>Calls lock when the bowler starts his run-up.</li>
            <li>Correct calls earn 100 points. Misses earn nothing.</li>
            <li>Points feed the live leaderboard after each over.</li>
          </ol>
        </aside>
      </div>

      <section aria-labelledby="history-heading" className="flex flex-col gap-4">
        <h2 id="history-heading" className="sr-only">Prediction history</h2>
        <PredictionHistory records={board.history} />
      </section>
    </div>
  );
}
