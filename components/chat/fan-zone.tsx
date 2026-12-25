"use client";

import { formatNumber } from "@/lib/format";
import { useEffect, useRef, useState } from "react";
import { Send, RotateCcw } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/state-panels";
import { LoadingBlock } from "@/components/ui/skeleton";
import { dataService } from "@/lib/api/service";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

type ConnState = "connected" | "reconnecting" | "error";

export function FanZone({ matchId, initialMessages, fanCount }: { matchId: string; initialMessages: ChatMessage[]; fanCount: number }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [conn, setConn] = useState<ConnState>("connected");
  const [sendError, setSendError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      setSendError("Write a message before sending.");
      return;
    }
    if (text.length > 280) {
      setSendError("Messages are limited to 280 characters.");
      return;
    }
    setSending(true);
    setSendError(null);
    try {
      const message = await dataService.sendChat(matchId, text);
      setMessages((prev) => [...prev, message]);
      setDraft("");
    } catch {
      setSendError("Message not sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  function simulateDrop() {
    setConn("reconnecting");
    setTimeout(() => setConn("error"), 900);
  }

  function reconnect() {
    setConn("reconnecting");
    setTimeout(() => setConn("connected"), 900);
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-meta text-muted">
        <span className="flex items-center gap-2">
          <span className={cn("size-2 rounded-full", conn === "connected" ? "bg-positive" : conn === "reconnecting" ? "bg-warning" : "bg-live")} aria-hidden="true" />
          {conn === "connected" && `${formatNumber(fanCount)} fans active`}
          {conn === "reconnecting" && "Reconnecting…"}
          {conn === "error" && "Disconnected"}
        </span>
        {conn === "connected" && (
          <button type="button" onClick={simulateDrop} className="cursor-pointer underline-offset-4 hover:text-white hover:underline">
            <span className="hidden sm:inline">Simulate connection drop</span>
            <span className="sm:hidden">Simulate drop</span>
          </button>
        )}
      </div>

      {conn === "error" ? (
        <ErrorState
          title="Live chat disconnected"
          description="We lost the connection to Fan Zone. Messages you send won’t post until you reconnect."
          action={
            <Button variant="secondary" onClick={reconnect}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Reconnect
            </Button>
          }
        />
      ) : conn === "reconnecting" && messages.length === 0 ? (
        <LoadingBlock label="Reconnecting to chat" lines={3} />
      ) : messages.length === 0 ? (
        <EmptyState title="No messages yet" description="Be the first to share a reaction with the fans watching." />
      ) : (
        <ol ref={listRef} aria-label="Fan Zone messages" className="flex max-h-[480px] flex-col gap-3 overflow-y-auto rounded-card border border-border bg-chrome p-4 md:p-5">
          {messages.map((m) => (
            <li key={m.id} className={cn("flex gap-3", m.isYou && "flex-row-reverse")}>
              <Avatar initials={m.initials} size="md" tone={m.isYou ? "you" : "neutral"} />
              <div className={cn("flex max-w-[78%] flex-col gap-1 rounded-card border px-4 py-3", m.isYou ? "border-accent/40 bg-accent-tint" : "border-border bg-surface")}>
                <div className={cn("flex items-center gap-2 text-meta text-muted", m.isYou && "justify-end")}>
                  <span className="font-semibold text-white">{m.author}</span>
                  <span aria-hidden="true">·</span>
                  <time>{m.time}</time>
                </div>
                <p className="text-small text-white">{m.text}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={send} className="flex flex-col gap-2" aria-describedby="chat-help">
        <div className="flex items-center gap-2 rounded-full border border-border-strong bg-elevated p-1.5 pl-5 focus-within:border-accent">
          <label htmlFor="chat-input" className="sr-only">
            Message the fans
          </label>
          <input
            id="chat-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Share a reaction…"
            maxLength={320}
            aria-invalid={!!sendError || undefined}
            aria-describedby={sendError ? "chat-error" : "chat-help"}
            disabled={conn !== "connected"}
            className="min-w-0 flex-1 bg-transparent py-2 text-body text-white placeholder:text-muted focus:outline-none disabled:opacity-50"
          />
          <Button type="submit" size="icon" className="rounded-full" disabled={sending || conn !== "connected"} aria-label="Send message">
            <Send className="size-[18px]" aria-hidden="true" />
          </Button>
        </div>
        <div className="flex items-center justify-between text-meta">
          <p id="chat-help" className="text-muted">
            Keep it friendly. Messages are limited to 280 characters.
          </p>
          {sendError ? (
            <p id="chat-error" role="alert" className="text-live-text">
              {sendError}
            </p>
          ) : (
            <span className="text-muted">{draft.length}/280</span>
          )}
        </div>
      </form>
    </div>
  );
}
