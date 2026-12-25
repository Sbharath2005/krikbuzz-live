import type { Metadata } from "next";
import { LeaderboardTable, Podium } from "@/components/leaderboard/leaderboard";
import { dataService } from "@/lib/api/service";

export const metadata: Metadata = { title: "Leaderboard" };

export default async function LeaderboardPage() {
  const entries = await dataService.getLeaderboard();
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 py-6 sm:px-6 md:py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-h2 font-bold md:text-[1.75rem]">Leaderboard</h1>
        <p className="text-small text-muted">Ranked by points from prediction calls across the series so far.</p>
      </header>
      <Podium entries={entries} />
      <LeaderboardTable entries={entries} />
    </div>
  );
}
