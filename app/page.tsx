import type { Metadata } from "next";
import { FeaturedMatchHero, MatchCard, PopularRow, UpcomingRow } from "@/components/match/score-hero";
import { dataService } from "@/lib/api/service";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const home = await dataService.getHome();

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 py-6 sm:px-6 md:py-8">
      <FeaturedMatchHero match={home.featured} />

      <section aria-labelledby="live-matches-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 id="live-matches-heading" className="text-h2 font-bold">
              Live matches
            </h2>
            <Badge tone="neutral">{home.liveMatches.length}</Badge>
          </div>
          <Link href="/matches" className="text-small font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-accent">
            View all live
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {home.liveMatches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        <section aria-labelledby="upcoming-heading" className="flex flex-col gap-4 lg:col-span-7">
          <h2 id="upcoming-heading" className="text-h2 font-bold">
            Upcoming matches
          </h2>
          <div className="flex flex-col gap-3">
            {home.upcoming.map((u) => (
              <UpcomingRow key={u.id} id={u.id} series={u.series} title={u.title} startsIn={u.startsIn} />
            ))}
          </div>
        </section>

        <section aria-labelledby="popular-heading" className="flex flex-col gap-4 lg:col-span-5">
          <h2 id="popular-heading" className="text-h2 font-bold">
            Popular matches
          </h2>
          <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
            {home.popular.map((p) => (
              <PopularRow key={p.id} title={p.title} detail={p.detail} href={p.href} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
