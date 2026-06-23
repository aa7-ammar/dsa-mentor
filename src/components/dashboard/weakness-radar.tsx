"use client";

import { useMemo } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Radar as RadarIcon, Sparkles } from "lucide-react";
import type { Analytics, TopicMastery } from "@/lib/types";
import { severityFor } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

/* Long topic names don't fit on a radar axis — abbreviate the worst offenders. */
const ABBREV: Record<string, string> = {
  "Dynamic Programming": "DP",
  "Binary Search Tree": "BST",
  "Binary Search": "Bin. Search",
  "Heap / Priority Queue": "Heap",
  "BFS / DFS": "BFS/DFS",
  "Bit Manipulation": "Bits",
  "Two Pointers": "2 Ptrs",
  "Sliding Window": "Window",
  "Linked List": "Linked L.",
  "Union Find": "Union-Find",
};
const short = (t: string) => ABBREV[t] ?? t;

type RadarDatum = { topic: string; full: string; mastery: number };

function TooltipBox({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: RadarDatum }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lift">
      <p className="font-medium">{d.full}</p>
      <p className="text-muted-foreground">
        Mastery <span className="font-mono text-foreground">{d.mastery}</span>/100
      </p>
    </div>
  );
}

export function WeaknessRadar({
  analytics,
  overall,
  className,
}: {
  analytics: Analytics;
  overall: number;
  className?: string;
}) {
  // Show the most-practiced topics so the shape is meaningful (max 8 axes).
  const data: RadarDatum[] = useMemo(() => {
    return [...analytics.topicMastery]
      .sort((a, b) => b.solved + b.attempted - (a.solved + a.attempted))
      .slice(0, 8)
      .map((t) => ({ topic: short(t.topic), full: t.topic, mastery: t.mastery }));
  }, [analytics.topicMastery]);

  const weak = analytics.weakTopics;
  const enoughForRadar = data.length >= 3;

  return (
    <Card className={cn("flex flex-col p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <RadarIcon className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold">Weakness radar</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Mastery across your most-practiced topics. Smaller = needs work.
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-2xl font-semibold tabular-nums">{overall}</div>
          <div className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">
            overall
          </div>
        </div>
      </div>

      {/* Radar */}
      <div className="mt-2 h-[260px] w-full">
        {enoughForRadar ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="72%">
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis
                dataKey="topic"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                dataKey="mastery"
                stroke="hsl(var(--accent))"
                fill="hsl(var(--accent))"
                fillOpacity={0.28}
                strokeWidth={2}
                dot={{ r: 2.5, fill: "hsl(var(--accent))" }}
                isAnimationActive
                animationDuration={900}
              />
              <Tooltip content={<TooltipBox />} cursor={false} />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="grid h-full place-items-center rounded-xl border border-dashed border-border text-center">
            <div className="max-w-xs px-6">
              <Sparkles className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Practice at least 3 different topics and your radar will take shape
                here.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ranked focus areas — the "risk score" list */}
      <div className="mt-4 border-t border-border/60 pt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Focus areas
        </p>
        {weak.length ? (
          <ul className="mt-3 space-y-2.5">
            {weak.map((t) => (
              <FocusRow key={t.topic} t={t} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Nothing urgent right now — no topic is sitting in the danger zone. Keep
            logging to surface weak spots early.
          </p>
        )}
      </div>
    </Card>
  );
}

function FocusRow({ t }: { t: TopicMastery }) {
  const sev = severityFor(t.weakness);
  const last =
    t.lastPracticedDays === null
      ? "not yet"
      : t.lastPracticedDays === 0
        ? "today"
        : `${t.lastPracticedDays}d ago`;

  return (
    <li className="flex items-center gap-3">
      <Badge
        variant={sev}
        className="w-10 shrink-0 justify-center font-mono tabular-nums"
        title={`Weakness score ${t.weakness}/100`}
      >
        {t.weakness}
      </Badge>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium">{t.topic}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{last}</span>
        </div>
        {/* mastery bar */}
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-[width] duration-700"
            style={{
              width: `${t.mastery}%`,
              background: `hsl(var(--${sev}))`,
            }}
          />
        </div>
      </div>
    </li>
  );
}
