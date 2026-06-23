"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Brain,
  CheckCircle2,
  Flame,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Plus,
  Radar as RadarIcon,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import type { Analytics, Problem, PublicUser } from "@/lib/types";
import { computeAnalytics } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Logo, LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";
import { CountUp } from "@/components/ui/count-up";
import { ScoreRing } from "@/components/ui/score-ring";
import { WeaknessRadar } from "@/components/dashboard/weakness-radar";
import { ProblemsTable } from "@/components/dashboard/problems-table";
import { ProblemModal } from "@/components/dashboard/problem-modal";
import { AiTutor } from "@/components/dashboard/ai-tutor";
import { AiActions } from "@/components/dashboard/ai-actions";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "topics", label: "Topics", icon: RadarIcon },
  { id: "tutor", label: "AI Tutor", icon: Brain },
  { id: "problems", label: "Problems", icon: ListChecks },
];

export function Dashboard({
  user,
  initialProblems,
  initialAnalytics,
  aiEnabled,
}: {
  user: PublicUser;
  initialProblems: Problem[];
  initialAnalytics: Analytics;
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [problems, setProblems] = useState<Problem[]>(initialProblems);
  const [seeding, setSeeding] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Problem | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The analytics that arrived from the server are correct on first paint;
  // after any mutation we recompute from the same pure function on the client.
  const analytics = useMemo(
    () => (problems === initialProblems ? initialAnalytics : computeAnalytics(problems)),
    [problems, initialProblems, initialAnalytics]
  );

  const overall = useMemo(() => {
    const tm = analytics.topicMastery;
    if (!tm.length) return 0;
    let sum = 0;
    let weight = 0;
    for (const t of tm) {
      const w = t.solved + t.attempted || 1;
      sum += t.mastery * w;
      weight += w;
    }
    return Math.round(sum / weight);
  }, [analytics]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/problems");
      if (!res.ok) return;
      const data = await res.json();
      setProblems(data.problems as Problem[]);
    } catch {
      /* ignore — keep last known state */
    }
  }, []);

  async function seed() {
    setSeeding(true);
    try {
      const res = await fetch("/api/problems/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not load sample data.");
        return;
      }
      await refresh();
      notify(`Loaded ${data.inserted} sample problems.`);
    } catch {
      notify("Network error. Try again.");
    } finally {
      setSeeding(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const openAdd = useCallback(() => {
    setEditing(null);
    setModalOpen(true);
  }, []);
  const openEdit = useCallback((p: Problem) => {
    setEditing(p);
    setModalOpen(true);
  }, []);

  const firstName = user.name.split(" ")[0] || user.name;
  const isEmpty = problems.length === 0;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[72px_1fr]">
      {/* ----------------------------------------------------------- Sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col items-center border-r border-border/60 bg-card/40 py-5 lg:flex">
        <Link href="/" aria-label="Home">
          <LogoMark size={38} />
        </Link>
        <nav className="mt-8 flex flex-1 flex-col items-center gap-1.5">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              title={item.label}
              className="group grid h-11 w-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-accent"
            >
              <item.icon className="h-5 w-5" />
            </a>
          ))}
        </nav>
        <button
          onClick={logout}
          title="Log out"
          className="grid h-11 w-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-danger/15 hover:text-danger"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </aside>

      {/* -------------------------------------------------------------- Main */}
      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-border/60 glass">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
            <div className="lg:hidden">
              <Logo size={30} />
            </div>
            <p className="hidden font-mono text-sm text-muted-foreground lg:block">
              Dashboard
            </p>

            <div className="ml-auto flex items-center gap-2">
              <Badge
                variant={analytics.totals.streak > 0 ? "accent" : "neutral"}
                className="hidden rounded-full px-3 py-1 sm:inline-flex"
              >
                <Flame className="h-3.5 w-3.5" />
                {analytics.totals.streak}-day streak
              </Badge>
              <ThemeToggle />
              <Button size="sm" variant="accent" onClick={openAdd}>
                <Plus className="h-4 w-4" /> Add problem
              </Button>
              <button
                onClick={logout}
                title="Log out"
                className="grid h-9 w-9 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger lg:hidden"
              >
                <LogOut className="h-[1.05rem] w-[1.05rem]" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
          {/* Editorial greeting */}
          <section className="pt-1">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.28em] text-muted-foreground">
              (00)&nbsp;&nbsp;Overview
            </p>
            <h2 className="display mt-3 text-[clamp(2rem,5vw,3.25rem)] font-extrabold">
              Hey, {firstName}.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Here&apos;s where your practice stands today — measured, not guessed.
            </p>
          </section>

          {/* Onboarding */}
          {isEmpty ? (
            <Card className="relative overflow-hidden p-6 sm:p-8">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.10]"
                style={{
                  background:
                    "radial-gradient(50% 120% at 0% 0%, hsl(var(--accent)), transparent)",
                }}
              />
              <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <Badge variant="accent" className="rounded-full">
                    <Sparkles className="h-3.5 w-3.5" /> Let&apos;s get you set up
                  </Badge>
                  <h2 className="display mt-3 text-2xl font-extrabold sm:text-3xl">
                    Your dashboard is ready — it just needs data.
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Load a realistic sample set to explore mastery scoring and the
                    weakness radar instantly, or log your first problem.
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button onClick={seed} disabled={seeding}>
                    {seeding ? "Loading…" : "Load sample data"}
                  </Button>
                  <Button variant="outline" onClick={openAdd}>
                    <Plus className="h-4 w-4" /> Add problem
                  </Button>
                </div>
              </div>
            </Card>
          ) : null}

          {/* Overview / KPIs */}
          <section id="overview" className="scroll-mt-20">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat
                icon={<CheckCircle2 className="h-5 w-5" />}
                tone="success"
                label="Problems solved"
                value={analytics.totals.solved}
                sub={`${analytics.totals.all} logged total`}
              />
              <Stat
                icon={<TrendingUp className="h-5 w-5" />}
                tone="accent"
                label="Solved this week"
                value={analytics.totals.solvedThisWeek}
                sub="last 7 days"
              />
              <Stat
                icon={<Flame className="h-5 w-5" />}
                tone="warn"
                label="Current streak"
                value={analytics.totals.streak}
                suffix="d"
                sub="consecutive days"
              />
              <Stat
                icon={<Activity className="h-5 w-5" />}
                tone="accent"
                label="Avg confidence"
                value={analytics.totals.avgConfidence}
                decimals={1}
                suffix="/5"
                sub="across attempts"
              />
            </div>
          </section>

          {/* Topics: radar + AI quick actions */}
          <section id="topics" className="grid scroll-mt-20 gap-6 lg:grid-cols-3">
            <WeaknessRadar
              analytics={analytics}
              overall={overall}
              className="lg:col-span-2"
            />
            <AiActions
              aiEnabled={aiEnabled}
              hasData={!isEmpty}
              className="lg:col-span-1"
            />
          </section>

          {/* Tutor + strengths */}
          <section id="tutor" className="grid scroll-mt-20 gap-6 lg:grid-cols-3">
            <AiTutor aiEnabled={aiEnabled} className="lg:col-span-2" />
            <StrengthsCard analytics={analytics} overall={overall} />
          </section>

          {/* Problems table */}
          <section id="problems" className="scroll-mt-20">
            <ProblemsTable
              problems={problems}
              onAdd={openAdd}
              onEdit={openEdit}
              onChanged={refresh}
              onSeed={seed}
              seeding={seeding}
              notify={notify}
            />
          </section>

          <footer className="pb-4 pt-2 text-center text-xs text-muted-foreground/60">
            DSA Mentor · built with Next.js, MongoDB & Gemini
          </footer>
        </main>
      </div>

      {/* Add / edit modal */}
      <ProblemModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSaved={(msg) => {
          refresh();
          notify(msg);
        }}
      />

      {/* Toast */}
      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed bottom-5 left-1/2 z-[200] -translate-x-1/2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm shadow-lift"
          >
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------------------------------------------- KPI card */
function Stat({
  icon,
  label,
  value,
  sub,
  suffix = "",
  decimals = 0,
  tone = "accent",
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub?: string;
  suffix?: string;
  decimals?: number;
  tone?: "accent" | "danger" | "warn" | "success";
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span
          className="grid h-10 w-10 place-items-center rounded-xl"
          style={{
            background: `hsl(var(--${tone}) / 0.12)`,
            color: `hsl(var(--${tone}))`,
          }}
        >
          {icon}
        </span>
      </div>
      <div className="display mt-4 text-4xl font-extrabold tabular-nums">
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </div>
      <p className="mt-1 text-sm font-medium">{label}</p>
      {sub ? <p className="text-xs text-muted-foreground">{sub}</p> : null}
    </Card>
  );
}

/* ----------------------------------------------------- Strong-topics sidecar */
function StrengthsCard({
  analytics,
  overall,
}: {
  analytics: Analytics;
  overall: number;
}) {
  const strong = analytics.strongTopics;
  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center gap-3">
        <ScoreRing value={overall} size={56} tone={overall >= 65 ? "success" : "warn"} />
        <div>
          <p className="font-display text-sm font-semibold">Interview readiness</p>
          <p className="text-xs text-muted-foreground">
            Weighted across {analytics.topicMastery.length} active topic
            {analytics.topicMastery.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Your strengths
        </p>
        {strong.length ? (
          <div className="mt-3 space-y-2">
            {strong.map((t) => (
              <div key={t.topic} className="flex items-center gap-3">
                <Badge variant="success" className="w-12 justify-center font-mono tabular-nums">
                  {t.mastery}
                </Badge>
                <span className="flex-1 truncate text-sm">{t.topic}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No topic has crossed the mastery line yet. Solve a few more and your
            strengths will show up here.
          </p>
        )}
      </div>
    </Card>
  );
}
