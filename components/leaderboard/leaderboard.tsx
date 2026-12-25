"use client";

import { formatNumber } from "@/lib/format";
import { Fragment, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Input, Field } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/state-panels";
import { cn } from "@/lib/utils";
import type { LeaderboardEntry } from "@/lib/types";

export function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const top = [entries.find((e) => e.rank === 2), entries.find((e) => e.rank === 1), entries.find((e) => e.rank === 3)];
  return (
    <ol className="grid grid-cols-3 items-end gap-3 md:gap-5" aria-label="Top three fans">
      {top.map((entry, i) => {
        if (!entry) return <li key={i} />;
        const first = entry.rank === 1;
        return (
          <li
            key={entry.rank}
            className={cn(
              "flex flex-col items-center gap-2 rounded-card border border-border bg-surface p-4 text-center md:p-6",
              first && "border-accent/50 bg-surface shadow-[0_0_0_1px_rgb(184_245_80/0.25)] md:-mt-6",
            )}
          >
            <span className={cn("rounded-full px-3 py-1 text-meta font-semibold", first ? "bg-accent text-accent-ink" : "bg-elevated text-muted")}>
              Rank {entry.rank}
            </span>
            <Avatar initials={entry.initials} size="lg" tone={first ? "accent" : "neutral"} />
            <p className="max-w-full text-balance break-words text-small font-semibold">{entry.name}</p>
            <p className="font-mono text-h3 font-bold text-accent">{formatNumber(entry.points)}</p>
            <p className="text-meta text-muted">{entry.accuracy}% accuracy</p>
          </li>
        );
      })}
    </ol>
  );
}

export function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? entries.filter((e) => e.name.toLowerCase().includes(q) || e.handle.toLowerCase().includes(q)) : entries;
  }, [entries, query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-sm">
        <Field id="leaderboard-search" label="Find a fan">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <Input
              id="leaderboard-search"
              type="search"
              placeholder="Search by name or handle"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </Field>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No fans match that search" description="Try a different name or handle." />
      ) : (
        <div role="region" aria-label="Leaderboard table" tabIndex={0} className="overflow-x-auto rounded-card border border-border bg-surface focus-visible:outline-accent">
          <table className="w-full min-w-[320px] text-left text-small sm:min-w-[560px]">
            <caption className="sr-only">Leaderboard ranked by points</caption>
            <thead className="text-meta uppercase tracking-[0.06em] text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="w-20 px-5 py-4 font-semibold">Rank</th>
                <th scope="col" className="px-5 py-4 font-semibold">Fan</th>
                <th scope="col" className="hidden px-5 py-4 text-right font-semibold sm:table-cell">Accuracy</th>
                <th scope="col" className="px-5 py-4 text-right font-semibold">Points</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e, i) => (
                <Fragment key={e.rank}>
                {!query.trim() && i > 0 && e.rank - rows[i - 1].rank > 1 && (
                  <tr className="border-b border-border/60 bg-elevated/30">
                    <td colSpan={4} className="px-5 py-3 text-meta text-muted">
                      Ranks {rows[i - 1].rank + 1}–{e.rank - 1} not shown
                    </td>
                  </tr>
                )}
                <tr aria-current={e.isYou ? "true" : undefined} className={cn("border-b border-border/60 last:border-0", e.isYou && "bg-accent-tint/60")}>
                  <th scope="row" className="px-5 py-4 text-left font-mono font-semibold">
                    {e.rank}
                  </th>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar initials={e.initials} size="sm" tone={e.isYou ? "you" : "neutral"} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {e.name}
                          {e.isYou && <span className="ml-2 text-meta text-accent">You</span>}
                        </p>
                        <p className="truncate text-meta text-muted">{e.handle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-5 py-4 text-right font-mono sm:table-cell">{e.accuracy}%</td>
                  <td className="px-5 py-4 text-right font-mono font-semibold">{formatNumber(e.points)}</td>
                </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
