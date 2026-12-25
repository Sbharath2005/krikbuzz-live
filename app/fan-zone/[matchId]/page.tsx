import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FanZone } from "@/components/chat/fan-zone";
import { dataService } from "@/lib/api/service";

export async function generateStaticParams() {
  const ids = await dataService.listMatchIds();
  return ids.map((matchId) => ({ matchId }));
}

type Props = { params: Promise<{ matchId: string }> };
export const metadata: Metadata = { title: "Fan Zone" };

export default async function FanZonePage({ params }: Props) {
  const { matchId } = await params;
  const [match, messages] = await Promise.all([dataService.getMatch(matchId), dataService.getChat(matchId)]);
  if (!match) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1024px] flex-col gap-6 px-4 py-6 sm:px-6 md:py-8">
      <header className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted">{match.series}</p>
        <h1 className="text-h2 font-bold md:text-[1.75rem]">Fan Zone · {match.title}</h1>
      </header>
      <section aria-label="Live chat" className="rounded-panel border border-border bg-surface p-4 md:p-6">
        <FanZone matchId={matchId} initialMessages={messages} fanCount={match.fanCount} />
      </section>
    </div>
  );
}
