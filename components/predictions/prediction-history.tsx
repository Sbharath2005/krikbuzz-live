import { Badge } from "@/components/ui/badge";
import type { PredictionRecord } from "@/lib/types";

const resultTone = { correct: "positive", wrong: "live", pending: "warning" } as const;
const resultLabel = { correct: "Correct", wrong: "Missed", pending: "Pending" } as const;

export function PredictionHistory({ records }: { records: PredictionRecord[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 id="history-title" className="text-h3 font-semibold">Your prediction history</h2>

      {/* Phones: one card per call, so nothing is clipped or needs sideways scrolling. */}
      <ul className="flex flex-col gap-3 md:hidden">
        {records.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-small font-semibold">{r.match}</p>
                <p className="text-meta text-muted">{r.over} · {r.call}</p>
              </div>
              <Badge tone={resultTone[r.result]} className="normal-case tracking-normal">{resultLabel[r.result]}</Badge>
            </div>
            <p className="text-meta text-muted">
              Points: <span className="font-mono font-semibold text-white">{r.points}</span>
            </p>
          </li>
        ))}
      </ul>

      {/* Tablet and up: full table. */}
      <div role="region" aria-label="Prediction history table" tabIndex={0} className="hidden overflow-x-auto rounded-card border border-border bg-surface focus-visible:outline-accent md:block">
        <table className="w-full text-left text-small">
          <caption className="sr-only">Your prediction history by match and over</caption>
          <thead className="text-meta uppercase tracking-[0.06em] text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="px-5 py-3 font-semibold">Match</th>
              <th scope="col" className="px-5 py-3 font-semibold">Over</th>
              <th scope="col" className="px-5 py-3 font-semibold">Your call</th>
              <th scope="col" className="px-5 py-3 font-semibold">Result</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Points</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-border/60 last:border-0">
                <td className="px-5 py-4 font-semibold">{r.match}</td>
                <td className="px-5 py-4 text-muted">{r.over}</td>
                <td className="px-5 py-4">{r.call}</td>
                <td className="px-5 py-4">
                  <Badge tone={resultTone[r.result]} className="normal-case tracking-normal">{resultLabel[r.result]}</Badge>
                </td>
                <td className="px-5 py-4 text-right font-mono">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
