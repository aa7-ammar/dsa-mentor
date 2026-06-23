"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Brain, CornerDownLeft, Lock, Sparkles } from "lucide-react";
import type { ChatTurn } from "@/lib/gemini";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

const STARTERS = [
  "What should I review today?",
  "Explain the sliding-window pattern with an example",
  "Give me a hint for two-pointer problems",
  "How do I know when to use a heap?",
];

export function AiTutor({
  aiEnabled,
  className,
}: {
  aiEnabled: boolean;
  className?: string;
}) {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming || !aiEnabled) return;

    const next: ChatTurn[] = [...messages, { role: "user", text: content }];
    setMessages([...next, { role: "model", text: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({ error: "Something went wrong." }));
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = {
            role: "model",
            text: `⚠️ ${data.error || "The tutor is unavailable right now."}`,
          };
          return copy;
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      // Stream tokens straight into the last (model) message.
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "model", text: acc };
          return copy;
        });
      }
    } catch {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "model",
          text: "⚠️ Network error — please try again.",
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  }

  const empty = messages.length === 0;

  return (
    <Card className={cn("flex h-[520px] flex-col overflow-hidden", className)}>
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent/15 text-accent">
          <Brain className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-display text-sm font-semibold leading-tight">AI Tutor</h2>
          <p className="text-xs text-muted-foreground">Grounded in your stats</p>
        </div>
        {aiEnabled ? (
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Online
          </span>
        ) : (
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="h-3 w-3" /> Off
          </span>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {empty ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Sparkles className="h-6 w-6 text-accent" />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Ask anything about data structures &amp; algorithms. The tutor knows your
              weak topics and teaches the pattern, not just the answer.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={!aiEnabled}
                  className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-accent/40 hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <Bubble
              key={i}
              role={m.role}
              text={m.text}
              streaming={streaming && i === messages.length - 1 && m.role === "model"}
            />
          ))
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-border/60 p-3">
        {!aiEnabled ? (
          <p className="rounded-lg bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
            Add <code className="font-mono text-foreground">GEMINI_API_KEY</code> to your
            environment to enable the live tutor.
          </p>
        ) : (
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder="Ask the tutor…  (Enter to send)"
              disabled={streaming}
              className="max-h-32 min-h-[2.5rem] flex-1 resize-none rounded-xl border border-border bg-input/40 px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent/60 disabled:opacity-60"
            />
            <button
              onClick={() => send(input)}
              disabled={streaming || !input.trim()}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground transition-all hover:brightness-110 active:scale-95 disabled:opacity-40"
              aria-label="Send"
            >
              <CornerDownLeft className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}

function Bubble({
  role,
  text,
  streaming,
}: {
  role: "user" | "model";
  text: string;
  streaming: boolean;
}) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("flex", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
          isUser
            ? "rounded-br-md bg-accent text-accent-foreground"
            : "rounded-bl-md border border-border bg-muted/40"
        )}
      >
        {isUser ? (
          <span className="whitespace-pre-wrap">{text}</span>
        ) : (
          <div className="space-y-2">
            {text ? <Markdownish text={text} /> : null}
            {streaming ? (
              <span className="inline-block h-3.5 w-1.5 animate-blink bg-accent align-middle" />
            ) : null}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------
 *  Tiny, dependency-free Markdown renderer — enough for tutor replies:
 *  fenced code blocks, inline `code`, **bold**, and simple bullet lists.
 *  Renders via React nodes only (no dangerouslySetInnerHTML), so it's safe.
 * -------------------------------------------------------------------------- */
function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) {
      nodes.push(
        <code
          key={k++}
          className="rounded bg-foreground/10 px-1 py-0.5 font-mono text-[0.82em]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function Markdownish({ text }: { text: string }) {
  const parts = text.split("```");
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          const nl = part.indexOf("\n");
          const body = (nl >= 0 ? part.slice(nl + 1) : part).replace(/\n$/, "");
          return (
            <pre
              key={i}
              className="overflow-x-auto rounded-lg border border-border bg-background/60 p-3 font-mono text-xs leading-relaxed"
            >
              <code>{body}</code>
            </pre>
          );
        }
        const lines = part.split("\n");
        return (
          <div key={i} className="space-y-1">
            {lines.map((ln, j) => {
              if (ln.trim() === "") return null;
              const bullet = /^\s*[-*]\s+/.test(ln);
              if (bullet) {
                return (
                  <div key={j} className="flex gap-2">
                    <span className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-accent" />
                    <span>{renderInline(ln.replace(/^\s*[-*]\s+/, ""))}</span>
                  </div>
                );
              }
              return <p key={j}>{renderInline(ln)}</p>;
            })}
          </div>
        );
      })}
    </>
  );
}
