import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommentaryFeed } from "@/components/commentary/commentary-feed";
import { dataService } from "@/lib/api/service";

export async function generateStaticParams() {
  const ids = await dataService.listMatchIds();
  return ids.map((matchId) => ({ matchId }));
}

type Props = { params: Promise<{ matchId: string }> };

export const metadata: Metadata = { title: "Ball-by-ball commentary" };

export default async function CommentaryPage({ params }: Props) {
  const { matchId } = await params;
  const [match, deliveries] = await Promise.all([dataService.getMatch(matchId), dataService.getDeliveries(matchId)]);
  if (!match) notFound();

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 md:py-8">
      <CommentaryFeed match={match} deliveries={deliveries} />
    </div>
  );
}
