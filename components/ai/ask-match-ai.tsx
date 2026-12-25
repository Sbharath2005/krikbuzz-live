"use client";

import { useRef, useState } from "react";
import { Bot, Send } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/state-panels";
import { dataService } from "@/lib/api/service";
import type { AiAnswer } from "@/lib/types";
import { cn } from "@/lib/utils";

const suggestions = ["How is Kohli batting?", "What do India need now?", "Which bowler is left?", "Will it rain before the finish?"];

type Turn = { id: number; question: string; answer?: AiAnswer; failed?: boolean };

export function AskMatchAi({ matchId }: { matchId: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sequence = useRef(0);

  async function ask(question: string) {
    const q = question.trim();
    if (!q) {
      setError("Type a question first.");
      return;
    }
    setError(null);
    setPending(true);
    sequence.current += 1;
    const id = sequence.current;
    setTurns((t) => [...t, { id, question: q }]);
    setDraft("");
    try {
      const answer = await dataService.askMatchAi(matchId, q);
      setTurns((t) => t.map((turn) => (turn.id === id ? { ...turn, answer } : turn)));
    } catch {
      setTurns((t) => t.map((turn) => (turn.id === id ? { ...turn, failed: true } : turn)));
    } finally {
      setPending(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void ask(draft);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={pending}
            onClick={() => void ask(s)}
            className="h-9 cursor-pointer rounded-full border border-border-strong bg-elevated px-4 text-meta font-semibold text-white transition-colors hover:bg-elevated-hover disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <Card className="flex min-h-[320px] flex-col gap-6 p-5 md:p-6">
        {turns.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-accent">
              <Bot className="size-6" aria-hidden="true" />
            </span>
            <p className="text-h3 font-semibold">Ask anything about this match</p>
            <p className="max-w-md text-small text-muted">Answers are based on the scorecard and deliveries so far, with a citation for each claim.</p>
          </div>
        ) : (
          <ol aria-label="Conversation" aria-live="polite" className="flex flex-col gap-6">
            {turns.map((turn) => (
              <li key={turn.id} className="flex flex-col gap-4">
                <div className="flex justify-end gap-3">
                  <div className="max-w-[80%] rounded-card rounded-tr-sm bg-accent-tint px-4 py-3 text-small text-white">
                    <span className="sr-only">You asked: </span>
                    {turn.question}
                  </div>
                  <Avatar initials="AS" size="sm" tone="you" />
                </div>
                <div className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent">
                    <Bot className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    {turn.failed ? (
                      <ErrorState title="Couldn’t get an answer" description="The assistant is unavailable right now. Try the question again." />
                    ) : !turn.answer ? (
                      <div className="flex flex-col gap-2" role="status">
                        <span className="sr-only">Thinking</span>
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ) : (
                      <AnswerBlock answer={turn.answer} />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <form onSubmit={onSubmit} className="flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-full border border-border-strong bg-elevated p-1.5 pl-5 focus-within:border-accent">
          <label htmlFor="ask-input" className="sr-only">
            Ask a question about the match
          </label>
          <input
            id="ask-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask anything about IND vs AUS…"
            aria-invalid={!!error || undefined}
            aria-describedby={error ? "ask-error" : undefined}
            className="min-w-0 flex-1 bg-transparent py-2 text-body text-white placeholder:text-muted focus:outline-none"
          />
          <Button type="submit" disabled={pending} className="rounded-full">
            <Send className="size-4" aria-hidden="true" />
            {pending ? "Asking…" : "Ask"}
          </Button>
        </div>
        {error && (
          <p id="ask-error" role="alert" className="text-meta text-live-text">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}

function AnswerBlock({ answer }: { answer: AiAnswer }) {
  return (
    <div className="flex flex-col gap-3">
      <p className={cn("text-body", answer.available ? "text-white" : "text-muted")}>{answer.answer}</p>
      {answer.citations.length > 0 && (
        <ul aria-label="Sources" className="flex flex-col gap-2">
          {answer.citations.map((c) => (
            <li key={c.over + c.text} className="flex items-center gap-2 rounded-control border border-border bg-chrome px-3 py-2 text-meta text-muted">
              <span className="font-mono font-semibold text-accent">{c.over}</span>
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      )}
      {!answer.available && (
        <p className="text-meta text-warning">Information unavailable from the match data.</p>
      )}
    </div>
  );
}
