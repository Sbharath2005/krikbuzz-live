"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquare, Sparkles } from "lucide-react";
import { Badge, LiveBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-panels";
import { LoadingBlock } from "@/components/ui/skeleton";
import { Segmented } from "@/components/ui/segmented";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { BallChip, TeamBadge } from "@/components/match/team-badge";
import { WinProbabilityBar } from "@/components/match/win-probability-bar";
import type { Match } from "@/lib/types";
import { cn } from "@/lib/utils";

type ViewState = "live" | "loading" | "empty";

export function MatchCentre({ match }: { match: Match }) {
  const [view, setView] = useState<ViewState>("live");
  const [batting, bowling] = [match.innings[1], match.innings[0]];
  const notOut = match.scorecard.batters.filter((b) => b.notOut);

  const panels: TabItem[] = [
    {
      id: "overview",
      label: "Overview",
      content: (
        <OverviewPanel match={match} />
      ),
    },
    {
      id: "scorecard",
      label: "Scorecard",
      content: <ScorecardPanel match={match} />,
    },
    {
      id: "partnerships",
      label: "Partnerships",
      content: <PartnershipPanel match={match} />,
    },
    {
      id: "fow",
      label: "Fall of wickets",
      content: <FallOfWicketsPanel match={match} />,
    },
    {
      id: "squads",
      label: "Squads",
      content: <SquadsPanel match={match} />,
    },
    {
      id: "stats",
      label: "Stats",
      content: (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {match.stats.map((s) => (
            <Card key={s.label} className="p-4">
              <dt className="text-meta font-semibold text-muted">{s.label}</dt>
              <dd className="mt-1 font-mono text-h2 font-bold">{s.value}</dd>
            </Card>
          ))}
        </dl>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Top match bar */}
      <section aria-labelledby="match-title" className="flex flex-col gap-4 rounded-panel border border-border bg-surface p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {match.status === "live" ? <LiveBadge label={match.statusLabel} /> : <Badge>{match.statusLabel}</Badge>}
            <span className="text-meta font-semibold text-muted">{match.series}</span>
          </div>
          <Segmented<ViewState>
            label="Match view state"
            value={view}
            onChange={setView}
            options={[
              { value: "live", label: "Live" },
              { value: "loading", label: "Loading" },
              { value: "empty", label: "Empty" },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <h1 id="match-title" className="text-h2 font-bold md:text-[1.75rem]">
            {match.title}
          </h1>
          <p className="text-meta text-muted">{match.venue}</p>
        </div>
      </section>

      {/* Teams and main score */}
      <section aria-label="Scoreboard" className="grid gap-6 rounded-panel border border-border bg-surface p-5 md:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <TeamBadge code={batting.team} size="md" />
              <div>
                <p className="text-h3 font-semibold">{batting.teamName}</p>
                <p className="text-meta text-muted">Batting · 2nd innings</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-score font-bold text-accent">{batting.score}</p>
              <p className="font-mono text-meta text-muted">{batting.overs} ov</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Metric label="Target" value={match.target?.toString() ?? "—"} />
            <Metric label="Current RR" value={match.currentRunRate.toFixed(2)} />
            <Metric label="Required RR" value={match.requiredRunRate?.toFixed(2) ?? "—"} />
          </div>
          <div className="flex items-center gap-3 rounded-card border border-border bg-chrome p-4">
            <TeamBadge code={bowling.team} />
            <div className="min-w-0">
              <p className="text-small font-semibold">{bowling.teamName} · {bowling.score}</p>
              <p className="font-mono text-meta text-muted">{bowling.overs} ov · Innings complete</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-card border border-border bg-chrome p-5 lg:col-span-5">
          <p className="text-meta font-semibold uppercase tracking-[0.06em] text-muted">Crease</p>
          <ul className="flex flex-col gap-3">
            {notOut.map((b) => (
              <li key={b.name} className="flex items-center justify-between text-small">
                <span className="font-semibold">
                  {b.name}
                  {b.name === "Kohli" && <span className="ml-1 text-accent">*</span>}
                </span>
                <span className="font-mono">
                  {b.runs} <span className="text-muted">({b.balls})</span>
                </span>
              </li>
            ))}
          </ul>
          {match.lastOver && (
            <div className="border-t border-border pt-4">
              <p className="text-meta font-semibold text-muted">Last completed over</p>
              <p className="mt-1 text-small font-semibold">Over {match.lastOver.over} · {match.lastOver.bowler}</p>
              <p className="font-mono text-meta text-muted">
                {match.lastOver.runs} runs · {match.lastOver.wickets} {match.lastOver.wickets === 1 ? "wicket" : "wickets"}
              </p>
            </div>
          )}
          {match.nextOver && (
            <div className="border-t border-border pt-4">
              <p className="text-meta font-semibold text-muted">Next over</p>
              <p className="mt-1 text-small font-semibold">Over {match.nextOver.over} · {match.nextOver.bowler}</p>
            </div>
          )}
          {match.scorecard.partnership && (
            <div className="border-t border-border pt-4">
              <p className="text-meta font-semibold text-muted">Partnership</p>
              <p className="mt-1 font-mono text-small">
                {match.scorecard.partnership.runs} ({match.scorecard.partnership.balls})
              </p>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="text-meta font-semibold text-muted">Last 6 balls</span>
            <ol className="flex gap-1" aria-label="Last six balls">
              {match.recentBalls.map((ball, i) => (
                <li key={i}>
                  <BallChip outcome={ball} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {match.winProbability && (
        <Card className="p-5">
          <WinProbabilityBar match={match} />
        </Card>
      )}

      {/* Tabbed detail, with view-state switcher applied to the panel area */}
      <section aria-label="Match details" className="rounded-panel border border-border bg-surface p-5 md:p-6">
        {view === "loading" ? (
          <div className="pt-2">
            <LoadingBlock label="Loading match details" lines={4} />
          </div>
        ) : view === "empty" ? (
          <EmptyState
            title="No match detail yet"
            description="Scorecard and commentary appear here once the match has started. Check back closer to the first ball."
          />
        ) : (
          <Tabs items={panels} label="Match centre sections" defaultId="overview" />
        )}
      </section>

      <div className={cn("flex flex-wrap gap-3", view !== "live" && "opacity-60")}>
        <Link href={`/matches/${match.id}/commentary`} className={buttonVariants({ variant: "secondary" })}>
          <MessageSquare className="size-4" aria-hidden="true" />
          Ball-by-ball commentary
        </Link>
        <Link href={`/ask/${match.id}`} className={buttonVariants({ variant: "secondary" })}>
          <Sparkles className="size-4 text-accent" aria-hidden="true" />
          Ask Match AI
        </Link>
      </div>
      <span className="sr-only">{notOut.length} batters at the crease</span>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-border bg-chrome p-3">
      <p className="text-meta font-semibold text-muted">{label}</p>
      <p className="mt-1 font-mono text-h3 font-bold">{value}</p>
    </div>
  );
}

function OverviewPanel({ match }: { match: Match }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-3 lg:col-span-7">
        <h2 className="text-h3 font-semibold">Match summary</h2>
        <p className="text-body text-muted">{match.summary}</p>
        <dl className="mt-2 grid grid-cols-2 gap-3">
          {match.stats.map((s) => (
            <div key={s.label} className="rounded-card border border-border bg-chrome p-4">
              <dt className="text-meta font-semibold text-muted">{s.label}</dt>
              <dd className="mt-1 font-mono text-h3 font-bold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Card className="flex flex-col gap-4 p-5 lg:col-span-5">
        <h2 className="text-h3 font-semibold">Ask about this match</h2>
        <p className="text-small text-muted">Get a grounded answer with a citation to the ball it came from.</p>
        <Link href={`/ask/${match.id}`} className={buttonVariants({ size: "md" })}>
          <Sparkles className="size-4" aria-hidden="true" />
          Ask Match AI
        </Link>
      </Card>
    </div>
  );
}

function ScorecardPanel({ match }: { match: Match }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-small">
          <caption className="mb-3 text-left text-h3 font-semibold">Batting · India</caption>
          <thead className="text-meta uppercase tracking-[0.06em] text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="py-3 pr-4 font-semibold">Batter</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Dismissal</th>
              <th scope="col" className="py-3 pr-4 text-right font-semibold">R</th>
              <th scope="col" className="py-3 text-right font-semibold">B</th>
            </tr>
          </thead>
          <tbody>
            {match.scorecard.batters.map((b) => (
              <tr key={b.name} className="border-b border-border/60">
                <th scope="row" className="py-3 pr-4 text-left font-semibold">
                  {b.name}
                  {b.notOut && <span className="ml-1 text-accent">*</span>}
                </th>
                <td className="py-3 pr-4 text-muted">{b.notOut ? "not out" : b.dismissal}</td>
                <td className="py-3 pr-4 text-right font-mono">{b.runs}</td>
                <td className="py-3 text-right font-mono text-muted">{b.balls}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-small">
          <caption className="mb-3 text-left text-h3 font-semibold">Bowling · Australia</caption>
          <thead className="text-meta uppercase tracking-[0.06em] text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="py-3 pr-4 font-semibold">Bowler</th>
              <th scope="col" className="py-3 pr-4 text-right font-semibold">O</th>
              <th scope="col" className="py-3 pr-4 text-right font-semibold">M</th>
              <th scope="col" className="py-3 pr-4 text-right font-semibold">R</th>
              <th scope="col" className="py-3 text-right font-semibold">W</th>
            </tr>
          </thead>
          <tbody>
            {match.scorecard.bowlers.map((b) => (
              <tr key={b.name} className="border-b border-border/60">
                <th scope="row" className="py-3 pr-4 text-left font-semibold">{b.name}</th>
                <td className="py-3 pr-4 text-right font-mono">{b.overs}</td>
                <td className="py-3 pr-4 text-right font-mono text-muted">{b.maidens}</td>
                <td className="py-3 pr-4 text-right font-mono">{b.runs}</td>
                <td className="py-3 text-right font-mono">{b.wickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PartnershipPanel({ match }: { match: Match }) {
  const p = match.scorecard.partnership;
  if (!p) {
    return <EmptyState title="No partnership yet" description="A partnership appears once two batters are at the crease together." />;
  }
  return (
    <Card className="p-6">
      <p className="text-meta font-semibold text-muted">Current partnership</p>
      <p className="mt-2 text-h2 font-bold">
        {p.between[0]} &amp; {p.between[1]}
      </p>
      <p className="mt-2 font-mono text-h3">
        {p.runs} runs <span className="text-muted">off {p.balls} balls</span>
      </p>
    </Card>
  );
}

function FallOfWicketsPanel({ match }: { match: Match }) {
  if (match.scorecard.fallOfWickets.length === 0) {
    return <EmptyState title="No wickets yet" description="Fall of wickets will be listed here as they happen." />;
  }
  return (
    <ol className="flex flex-col divide-y divide-border rounded-card border border-border">
      {match.scorecard.fallOfWickets.map((w) => (
        <li key={w.wicket} className="flex items-center justify-between gap-4 p-4 text-small">
          <span className="font-mono font-semibold">
            {w.wicket}-{w.score}
          </span>
          <span className="flex-1 text-muted">{w.batter}</span>
          <span className="font-mono text-meta text-muted">{w.over} ov</span>
        </li>
      ))}
    </ol>
  );
}

function SquadsPanel({ match }: { match: Match }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {match.squads.map((squad) => (
        <Card key={squad.team} className="p-5">
          <h2 className="mb-3 flex items-center gap-3 text-h3 font-semibold">
            <TeamBadge code={squad.team} />
            {squad.teamName}
          </h2>
          <ul className="grid grid-cols-2 gap-2 text-small text-muted">
            {squad.players.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
