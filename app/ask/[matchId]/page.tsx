import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AskMatchAi } from "@/components/ai/ask-match-ai";
import { dataService } from "@/lib/api/service";
import { Bot } from "lucide-react";

export async function generateStaticParams() {
  const ids = await dataService.listMatchIds();
  return ids.map((matchId) => ({ matchId }));
}

type Props = { params: Promise<{ matchId: string }> };
export const metadata: Metadata = { title: "Ask Match AI" };

export const instant = false;

export default async function AskPage({ params }: Props) {
  const { matchId } = await params;
  const match = await dataService.getMatch(matchId);
  if (!match) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1024px] flex-col gap-6 px-4 py-6 sm:px-6 md:py-8">
      <header className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-accent-tint text-accent">
          <Bot className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-h2 font-bold md:text-[1.75rem]">Ask the Match AI</h1>
          <p className="text-small text-muted">
            {match.title} · Answers use this match’s scorecard and deliveries, with citations. Demonstration responses, not a live AI model.
          </p>
        </div>
      </header>
      <AskMatchAi matchId={matchId} />
    </div>
  );
}
