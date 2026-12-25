import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MatchCentre } from "@/components/match/match-centre";
import { dataService } from "@/lib/api/service";

export async function generateStaticParams() {
  const ids = await dataService.listMatchIds();
  return ids.map((matchId) => ({ matchId }));
}

type Props = { params: Promise<{ matchId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { matchId } = await params;
  const match = await dataService.getMatch(matchId);
  return { title: match ? match.title : "Match" };
}

export default async function MatchCentrePage({ params }: Props) {
  const { matchId } = await params;
  const match = await dataService.getMatch(matchId);
  if (!match) notFound();

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 md:py-8">
      <MatchCentre match={match} />
    </div>
  );
}
