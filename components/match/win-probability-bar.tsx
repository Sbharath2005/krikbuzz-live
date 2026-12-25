import type { Match } from "@/lib/types";

/** Two-segment win-probability bar (Figma: Match Progress & Win Probability Bar). */
export function WinProbabilityBar({ match }: { match: Match }) {
  if (!match.winProbability) return null;
  const entries = Object.entries(match.winProbability) as [keyof typeof match.winProbability, number][];
  const description = entries.map(([team, pct]) => `${team} ${pct}%`).join(", ");
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-meta font-semibold text-muted">
        {entries.map(([team, pct]) => (
          <span key={team}>
            {team} <span className="font-mono text-white">{pct}%</span>
          </span>
        ))}
      </div>
      <div role="img" aria-label={`Win probability: ${description}`} className="flex h-2.5 overflow-hidden rounded-full bg-elevated">
        {entries.map(([team, pct], i) => (
          <span key={team} style={{ width: `${pct}%` }} className={i === 0 ? "bg-accent" : "bg-positive/70"} />
        ))}
      </div>
    </div>
  );
}
