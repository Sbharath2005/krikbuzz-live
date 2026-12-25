import { ArrowRight, Bot, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge, LiveBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { BallChip, TeamBadge } from "@/components/match/team-badge";
import { cn } from "@/lib/utils";
import type { Match } from "@/lib/types";

/* Featured live match hero (Figma: Section - Featured Live Match). */
export function FeaturedMatchHero({ match }: { match: Match }) {
  const battingInnings = match.innings[1];
  const pct = match.winProbability?.[match.battingTeam];
  return (
    <section aria-labelledby="featured-title" className="relative rounded-panel border border-border bg-surface p-6 md:p-8">
      <span aria-hidden="true" className="pointer-events-none absolute inset-[-1px] rounded-panel shadow-[0_0_0_1px_rgb(184_245_80/0.2)]" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <LiveBadge label={match.statusLabel} />
            <span className="text-meta font-semibold text-muted">{match.series}</span>
          </div>
          <h1 id="featured-title" className="text-balance text-[2.5rem] leading-[2.75rem] font-extrabold text-white md:text-hero md:leading-[3.5rem]">
            {match.title}
          </h1>
          <p className="max-w-[60ch] text-body text-muted">
            <HighlightSummary text={match.summary} />
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={`/matches/${match.id}`} className={buttonVariants({ size: "lg" })}>
              <Play className="size-[18px]" aria-hidden="true" />
              Open Match Centre
            </Link>
            <Link href={`/ask/${match.id}`} className={buttonVariants({ variant: "secondary", size: "lg" })}>
              <Sparkles className="size-[18px] text-accent" aria-hidden="true" />
              Ask Match AI
            </Link>
          </div>
        </div>

        <div className="rounded-card border border-border bg-chrome p-5 lg:col-span-5">
          <dl className="sr-only">
            <dt>Current score</dt>
            <dd>
              {battingInnings.teamName} {battingInnings.score} in {battingInnings.overs} overs
            </dd>
          </dl>
          <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <TeamBadge code={match.innings[0].team} />
              <div>
                <p className="text-small font-semibold">{match.innings[0].teamName}</p>
                <p className="text-meta text-muted">1st innings</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-h2 font-bold">{match.innings[0].score}</p>
              <p className="font-mono text-meta font-medium text-muted">{match.innings[0].overs} ov</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3">
              <TeamBadge code={battingInnings.team} />
              <div>
                <p className="flex items-center gap-2 text-small font-semibold">
                  {battingInnings.teamName}
                  <span role="img" aria-label="Currently batting" className="size-2 rounded-full bg-accent" />
                </p>
                {pct !== undefined && <p className="whitespace-nowrap text-meta text-positive">Win prob: {pct}%</p>}
              </div>
            </div>
            <div className="text-right">
              <p className="text-score font-bold text-accent">{battingInnings.score}</p>
              <p className="whitespace-nowrap font-mono text-meta font-medium text-muted">
                {battingInnings.overs} ov · CRR {match.currentRunRate.toFixed(2)}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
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
      </div>
    </section>
  );
}

/** Highlights the chase requirement phrase from the summary. */
function HighlightSummary({ text }: { text: string }) {
  const match = text.match(/(\d+ runs from \d+ balls)/);
  if (!match || match.index === undefined) return <>{text}</>;
  const before = text.slice(0, match.index);
  const after = text.slice(match.index + match[0].length);
  return (
    <>
      {before}
      <strong className="font-semibold text-accent">{match[0]}</strong>
      {after}
    </>
  );
}

export function MatchCard({ match, className }: { match: Match; className?: string }) {
  const [a, b] = match.innings;
  return (
    <Link
      href={`/matches/${match.id}`}
      className={cn(
        "group flex flex-1 flex-col gap-4 rounded-card border border-border bg-surface p-5 transition-colors hover:border-border-strong focus-visible:outline-accent",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-meta font-semibold text-muted">{match.cardSeries ?? match.series}</span>
        {match.status === "live" ? <LiveBadge /> : <Badge tone="neutral">{match.statusLabel}</Badge>}
      </div>
      <div className="flex flex-col gap-2">
        <ScoreLine code={a.team} name={a.team} score={a.overs ? `${a.score} (${a.overs})` : a.score} active={match.battingTeam === a.team} />
        <ScoreLine code={b.team} name={b.team} score={b.overs ? `${b.score} (${b.overs})` : "Yet to bat"} active={match.battingTeam === b.team} />
      </div>
      <p className="border-t border-border pt-3 text-meta text-positive">{match.summary}</p>
      <span className="sr-only">Open {match.title}</span>
    </Link>
  );
}

function ScoreLine({ code, score, active }: { code: string; name: string; score: string; active: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={cn("text-h3 font-semibold", active ? "text-accent" : "text-muted")}>{code}</span>
      <span className={cn("font-mono text-small font-medium", active ? "text-white" : "text-muted")}>{score}</span>
    </div>
  );
}

export function UpcomingRow({
  series,
  title,
  startsIn,
  id,
}: {
  series: string;
  title: string;
  startsIn: string;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-meta font-semibold text-muted">{series}</p>
        <p className="text-h3 font-semibold">{title}</p>
      </div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="font-mono text-meta font-medium text-warning">{startsIn}</span>
        <Link
          href={`/predictions?match=${id}`}
          className="inline-flex h-8 items-center rounded-full border border-border-strong bg-elevated px-4 text-meta font-semibold text-white hover:bg-elevated-hover focus-visible:outline-accent"
        >
          Predict
        </Link>
      </div>
    </div>
  );
}

export function PopularRow({ title, detail, href, icon }: { title: string; detail: string; href: string; icon?: "ai" | "chart" }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-elevated/60 focus-visible:outline-accent"
    >
      <div className="min-w-0">
        <p className="text-small font-semibold">{title}</p>
        <p className="text-meta text-muted">{detail}</p>
      </div>
      {icon === "ai" ? (
        <Bot className="size-6 shrink-0 text-accent" aria-hidden="true" />
      ) : (
        <ArrowRight className="size-6 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
      )}
    </Link>
  );
}
