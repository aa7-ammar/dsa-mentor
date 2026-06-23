"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  ChevronRight,
  Dumbbell,
  Eye,
  Lightbulb,
  Lock,
  ScrollText,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { DIFFICULTIES, TOPICS } from "@/lib/types";
import type {
  PracticeProblem,
  ReviewResult,
  StudyPlan,
} from "@/lib/ai-prompts";
import { cn, titleCase } from "@/lib/utils";
import { Badge, Card, Label, Select, Textarea } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

type ActionKey = "plan" | "review" | "practice";

export function AiActions({
  aiEnabled,
  hasData,
  className,
}: {
  aiEnabled: boolean;
  hasData: boolean;
  className?: string;
}) {
  const [active, setActive] = useState<ActionKey | null>(null);

  const actions = [
    {
      key: "plan" as const,
      icon: CalendarCheck,
      title: "Build a study plan",
      desc: "A 1-week plan targeting your weakest topics first.",
      needsData: true,
    },
    {
      key: "review" as const,
      icon: ScrollText,
      title: "Review my approach",
      desc: "Paste a problem + your idea; get a senior-eng critique.",
      needsData: false,
    },
    {
      key: "practice" as const,
      icon: Dumbbell,
      title: "Generate practice",
      desc: "A fresh problem on any topic, with escalating hints.",
      needsData: false,
    },
  ];

  return (
    <Card className={cn("flex flex-col p-6", className)}>
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-accent" />
        <h2 className="font-display text-base font-semibold">AI Coach</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        On-demand help, grounded in your data.
      </p>

      <div className="mt-4 flex flex-1 flex-col gap-2">
        {actions.map((a) => {
          const locked = !aiEnabled || (a.needsData && !hasData);
          const reason = !aiEnabled
            ? "Add GEMINI_API_KEY to enable"
            : a.needsData && !hasData
              ? "Log a few problems first"
              : undefined;
          return (
            <button
              key={a.key}
              onClick={() => !locked && setActive(a.key)}
              disabled={locked}
              title={reason}
              className={cn(
                "group flex items-center gap-3 rounded-xl border border-border p-3 text-left transition-all",
                locked
                  ? "cursor-not-allowed opacity-55"
                  : "hover:border-accent/40 hover:bg-muted/40"
              )}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/12 text-accent">
                <a.icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  {a.title}
                  {locked ? <Lock className="h-3 w-3 text-muted-foreground" /> : null}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {reason ?? a.desc}
                </span>
              </span>
              {!locked ? (
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
              ) : null}
            </button>
          );
        })}
      </div>

      <PlanDialog open={active === "plan"} onClose={() => setActive(null)} />
      <ReviewDialog open={active === "review"} onClose={() => setActive(null)} />
      <PracticeDialog open={active === "practice"} onClose={() => setActive(null)} />
    </Card>
  );
}

/* --------------------------------------------------------------- shared bits */
function Loading({ label }: { label: string }) {
  return (
    <div className="py-8 text-center">
      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function ErrorNote({ message }: { message: string }) {
  return (
    <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
      {message}
    </p>
  );
}

/* ------------------------------------------------------------- Study plan */
function PlanDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    setPlan(null);
    try {
      const res = await fetch("/api/ai/study-plan", { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not build a plan.");
      else setPlan(data.plan as StudyPlan);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Your study plan"
      description="Generated from your current mastery scores."
      className="max-w-xl"
    >
      {loading ? <Loading label="Analyzing your weak spots…" /> : null}
      {error ? <ErrorNote message={error} /> : null}
      {plan ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="accent">{plan.estimatedDays} days</Badge>
            <Badge variant="neutral">{plan.weeklyGoal}</Badge>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{plan.summary}</p>

          <div className="space-y-3">
            {plan.focusTopics.map((f, i) => (
              <div key={i} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold">{f.topic}</h3>
                  <Badge variant="accent" className="shrink-0">
                    {f.targetPerDay}/day
                  </Badge>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.why}</p>
                {f.exampleProblemTypes?.length ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {f.exampleProblemTypes.map((ex, j) => (
                      <span
                        key={j}
                        className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={load} className="w-full">
            Regenerate
          </Button>
        </div>
      ) : null}
    </Dialog>
  );
}

/* ---------------------------------------------------------------- Review */
function ReviewDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [problem, setProblem] = useState("");
  const [approach, setApproach] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setResult(null);
      setError(null);
    }
  }, [open]);

  async function submit() {
    if (!problem.trim() || !approach.trim()) {
      setError("Fill in both the problem and your approach.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem, approach }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not review.");
      else setResult(data.review as ReviewResult);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Review my approach"
      description="Like rubber-ducking with a senior engineer — hints, not spoilers."
      className="max-w-xl"
    >
      {loading ? (
        <Loading label="Reviewing your reasoning…" />
      ) : result ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-accent">
              Verdict
            </p>
            <p className="mt-1 text-sm font-medium">{result.verdict}</p>
            <p className="mt-1 text-sm text-muted-foreground">{result.correctness}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="neutral" className="font-mono">
              Time {result.timeComplexity}
            </Badge>
            <Badge variant="neutral" className="font-mono">
              Space {result.spaceComplexity}
            </Badge>
          </div>

          {result.issues?.length ? (
            <ReviewList
              icon={<TriangleAlert className="h-4 w-4 text-warn" />}
              title="Issues to fix"
              items={result.issues}
            />
          ) : null}
          {result.hints?.length ? (
            <ReviewList
              icon={<Lightbulb className="h-4 w-4 text-accent" />}
              title="Hints"
              items={result.hints}
            />
          ) : null}

          <div className="rounded-xl border border-border p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              A stronger approach
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{result.betterApproach}</p>
          </div>

          <Button
            variant="outline"
            onClick={() => setResult(null)}
            className="w-full"
          >
            Review another
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <Label htmlFor="r-problem">The problem</Label>
            <Textarea
              id="r-problem"
              rows={3}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Paste the problem statement or describe it…"
            />
          </div>
          <div>
            <Label htmlFor="r-approach">Your approach / code</Label>
            <Textarea
              id="r-approach"
              rows={5}
              value={approach}
              onChange={(e) => setApproach(e.target.value)}
              placeholder="Explain your idea, complexity, and paste code if you have it…"
            />
          </div>
          {error ? <ErrorNote message={error} /> : null}
          <Button onClick={submit} className="w-full">
            Review it <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </Dialog>
  );
}

function ReviewList({
  icon,
  title,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5">
        {icon}
        <p className="text-sm font-medium">{title}</p>
      </div>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2 text-sm text-muted-foreground">
            <span className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------- Practice */
function PracticeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [topic, setTopic] = useState<string>("Dynamic Programming");
  const [difficulty, setDifficulty] = useState<string>("medium");
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<PracticeProblem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showApproach, setShowApproach] = useState(false);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (!open) {
      setProblem(null);
      setError(null);
      setShowApproach(false);
      setRevealed(0);
    }
  }, [open]);

  async function generate() {
    setLoading(true);
    setError(null);
    setProblem(null);
    setShowApproach(false);
    setRevealed(0);
    try {
      const res = await fetch("/api/ai/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, difficulty }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not generate a problem.");
      else setProblem(data.problem as PracticeProblem);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Generate practice"
      description="An original problem with hints you reveal one at a time."
      className="max-w-xl"
    >
      {loading ? (
        <Loading label="Writing a fresh problem…" />
      ) : problem ? (
        <div className="flex max-h-[70vh] flex-col">
          {/* Scrollable body — caps height so the dialog never outgrows the viewport */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-semibold">{problem.title}</h3>
                <Badge
                  variant={
                    problem.difficulty === "easy"
                      ? "success"
                      : problem.difficulty === "hard"
                        ? "danger"
                        : "warn"
                  }
                  className="capitalize"
                >
                  {problem.difficulty}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{problem.topic}</p>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {problem.statement}
            </p>

            {problem.examples?.length ? (
              <div className="space-y-2">
                {problem.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs"
                  >
                    <div>
                      <span className="text-muted-foreground">Input: </span>
                      {ex.input}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Output: </span>
                      {ex.output}
                    </div>
                    {ex.explanation ? (
                      <div className="mt-1 font-sans text-muted-foreground">
                        {ex.explanation}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {problem.constraints?.length ? (
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Constraints
                </p>
                <ul className="space-y-1">
                  {problem.constraints.map((c, i) => (
                    <li key={i} className="font-mono text-xs text-muted-foreground">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Progressive hints */}
            {problem.hints?.length ? (
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Hints
                </p>
                <div className="space-y-2">
                  {problem.hints.slice(0, revealed).map((h, i) => (
                    <div
                      key={i}
                      className="flex gap-2 rounded-lg border border-border bg-muted/30 p-3 text-sm"
                    >
                      <Lightbulb className="h-4 w-4 shrink-0 text-accent" />
                      <span>{h}</span>
                    </div>
                  ))}
                  {revealed < problem.hints.length ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRevealed((r) => r + 1)}
                    >
                      <Eye className="h-4 w-4" />
                      Reveal hint {revealed + 1} of {problem.hints.length}
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Solution approach (hidden by default) */}
            <div className="rounded-xl border border-border p-4">
              <button
                onClick={() => setShowApproach((s) => !s)}
                className="flex w-full items-center justify-between text-sm font-medium"
              >
                <span>Solution approach</span>
                <span className="text-xs text-accent">
                  {showApproach ? "Hide" : "Show"}
                </span>
              </button>
              {showApproach ? (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {problem.solutionApproach}
                </p>
              ) : null}
            </div>
          </div>

          {/* Pinned footer — stays visible while the body scrolls */}
          <Button
            variant="outline"
            onClick={generate}
            className="mt-4 w-full shrink-0"
          >
            New problem
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="pr-topic">Topic</Label>
              <Select
                id="pr-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="pr-diff">Difficulty</Label>
              <Select
                id="pr-diff"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {titleCase(d)}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          {error ? <ErrorNote message={error} /> : null}
          <Button onClick={generate} className="w-full">
            Generate problem <Sparkles className="h-4 w-4" />
          </Button>
        </div>
      )}
    </Dialog>
  );
}
