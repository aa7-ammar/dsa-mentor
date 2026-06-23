"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Brain,
  ClipboardCheck,
  Radar as RadarIcon,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { CapsuleNav } from "@/components/marketing/capsule-nav";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";
import { ScoreRing } from "@/components/ui/score-ring";
import { cn } from "@/lib/utils";

/* Illustrative only — real numbers come from computeAnalytics over user data. */
const ORBIT = [
  { t: "Arrays", n: 14, tone: "success" as const },
  { t: "DP", n: 72, tone: "danger" as const },
  { t: "Graphs", n: 61, tone: "danger" as const },
  { t: "Trees", n: 33, tone: "warn" as const },
  { t: "Hashing", n: 18, tone: "success" as const },
  { t: "Greedy", n: 44, tone: "warn" as const },
  { t: "BFS/DFS", n: 39, tone: "warn" as const },
  { t: "Strings", n: 22, tone: "success" as const },
];

const MOCK_WEAK = [
  { topic: "Dynamic Programming", weakness: 72, tone: "danger" as const },
  { topic: "Graphs", weakness: 61, tone: "danger" as const },
  { topic: "Backtracking", weakness: 54, tone: "warn" as const },
  { topic: "Intervals", weakness: 38, tone: "warn" as const },
];

const CHIPS = [
  {
    icon: Target,
    title: "Mastery scoring",
    body: "A 0–100 score per topic from solve rate, confidence, difficulty and recency — Bayesian-smoothed so one lucky solve never reads as mastery.",
  },
  {
    icon: RadarIcon,
    title: "Weakness radar",
    body: "A radar and ranked list surface the topics quietly dragging your interviews down, color-coded by severity.",
  },
  {
    icon: Sparkles,
    title: "Streaks & activity",
    body: "A live streak and 14-day activity view keep the habit honest — momentum you can actually see.",
  },
];

const STEPS = [
  {
    n: "01",
    code: "(LOG)",
    title: "Log what you solve",
    body: "Capture each problem with topic, difficulty, confidence and the mistake that tripped you up.",
    points: ["25 topics", "Mistake tagging", "Sample data in one click"],
  },
  {
    n: "02",
    code: "(SCORE)",
    title: "Get scored",
    body: "Every topic earns a mastery score the moment you log — smoothed so small samples stay honest.",
    points: ["Bayesian smoothing", "Severity badges", "Instant recompute"],
  },
  {
    n: "03",
    code: "(SEE)",
    title: "See your weak spots",
    body: "The radar and ranked focus list show exactly where your time should go next.",
    points: ["Weakness radar", "Ranked focus areas", "Strengths vs. gaps"],
  },
  {
    n: "04",
    code: "(PLAN)",
    title: "Follow the AI plan",
    body: "Generate a study plan, review an approach, or spin up targeted practice — then watch the scores move.",
    points: ["Grounded study plan", "Approach review", "Practice generator"],
  },
];

const AI_TILES = [
  {
    icon: Brain,
    title: "Streaming tutor",
    body: "Teaches the pattern with hints, never just the answer. Grounded in your weakest topics.",
  },
  {
    icon: ClipboardCheck,
    title: "Approach review",
    body: "Paste a problem and your idea — get correctness, edge cases, hints and Big-O.",
  },
  {
    icon: Wand2,
    title: "Practice generator",
    body: "An original problem on any topic, with examples, escalating hints and an approach.",
  },
];

const TECH = [
  "Next.js",
  "TypeScript",
  "MongoDB",
  "Mongoose",
  "Tailwind CSS",
  "Framer Motion",
  "Gemini",
  "JWT · jose",
  "Recharts",
];

/* polar position in percentage coords for the orbit */
function polar(angleDeg: number, r: number) {
  const a = (angleDeg * Math.PI) / 180;
  return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) };
}

export function Landing({ authed = false }: { authed?: boolean }) {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <CapsuleNav authed={authed} />

      {/* ============================================================= HERO */}
      <section className="relative flex min-h-[100svh] flex-col px-5 pb-10 pt-28 sm:px-8 sm:pt-32">
        {/* ambient glow */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/3 h-[460px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[140px]"
          style={{ background: "radial-gradient(closest-side, hsl(var(--accent)), transparent)" }}
        />

        <div className="relative flex flex-1 items-center justify-center">
          <Constellation />
        </div>

        <div className="relative">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
              (DSA) Practice intelligence
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <h1 className="display mt-3 max-w-[14ch] text-[clamp(2.6rem,10.5vw,8.5rem)] font-extrabold">
              Your practice, finally measured.
            </h1>
          </Reveal>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal delay={0.12}>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                You&apos;ve solved hundreds of problems and still can&apos;t say which
                topic is sinking your interviews. DSA Mentor scores your mastery,
                finds the weak spots, and turns it into a plan — with AI grounded in
                your own data.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="flex flex-wrap items-center gap-3">
                <Link href={authed ? "/dashboard" : "/register"}>
                  <Button size="lg" variant="accent">
                    {authed ? "Open dashboard" : "Start free"}
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline">
                    See it live
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
          <div className="mt-8 flex items-center gap-2 font-mono text-xs text-muted-foreground/60">
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.span>
            scroll to explore
          </div>
        </div>
      </section>

      {/* Marquee divider */}
      <div className="mask-fade-x overflow-hidden border-y border-border/60 py-3">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-mono text-sm text-muted-foreground/70">
          {[...ORBIT, ...ORBIT].map((o, i) => (
            <span key={i} className="flex items-center gap-8">
              {o.t}
              <span className="text-accent">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* ===================================================== CAPABILITIES */}
      <section
        id="capabilities"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32"
      >
        <Eyebrow code="(CP)" label="Capabilities" />
        <Reveal delay={0.05}>
          <h2 className="display mt-4 max-w-[16ch] text-[clamp(2rem,6vw,4.5rem)] font-extrabold">
            Interview-ready, without the guesswork.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <BigCard
              title="See exactly where you're weak."
              body="Mastery scoring turns your raw log into a ranked list of weak topics, color-coded by severity — so you stop grinding what you already know."
            >
              <WeaknessMock />
            </BigCard>
          </Reveal>
          <Reveal delay={0.08}>
            <BigCard
              title="A tutor that knows your gaps."
              body="A streaming AI coach grounded in your real stats. It teaches the underlying pattern with hints, and only spells out a full solution if you ask."
            >
              <TutorMock />
            </BigCard>
          </Reveal>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {CHIPS.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.06}>
              <Card className="h-full p-6">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/12 text-accent">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold tracking-tight">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {c.body}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ========================================================== PROCESS */}
      <section id="process" className="scroll-mt-24 bg-accent text-accent-foreground">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-foreground/70">
            (HW) How it works
          </p>
          <h2 className="display mt-4 max-w-[18ch] text-[clamp(2rem,6vw,4.5rem)] font-extrabold">
            From messy log to a plan, in four steps.
          </h2>

          <div className="mt-14 divide-y divide-accent-foreground/20 border-t border-accent-foreground/20">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.05}>
                <div className="grid grid-cols-1 gap-4 py-8 md:grid-cols-[auto_1fr_1fr] md:items-start md:gap-10">
                  <span className="display text-6xl font-extrabold leading-none text-accent-foreground/35 md:text-8xl">
                    {s.n}
                  </span>
                  <div>
                    <p className="font-mono text-xs text-accent-foreground/70">{s.code}</p>
                    <h3 className="mt-1 font-display text-2xl font-bold tracking-tight md:text-3xl">
                      {s.title}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-accent-foreground/80">
                      {s.body}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2 md:items-end md:text-right">
                    {s.points.map((p) => (
                      <li
                        key={p}
                        className="inline-flex items-center gap-2 text-sm text-accent-foreground/90 md:flex-row-reverse"
                      >
                        <span className="h-1 w-1 rounded-full bg-accent-foreground" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================== INTELLIGENCE */}
      <section
        id="intelligence"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32"
      >
        <Eyebrow code="(AI)" label="Intelligence" />
        <Reveal delay={0.05}>
          <h2 className="display mt-4 max-w-[16ch] text-[clamp(2rem,6vw,4.5rem)] font-extrabold">
            Grounded in your data. Not generic advice.
          </h2>
        </Reveal>

        <Reveal delay={0.08}>
          <div
            className="relative mt-12 overflow-hidden rounded-3xl border border-border p-1"
            style={{
              background:
                "linear-gradient(160deg, hsl(var(--blue)) 0%, hsl(var(--blue)/0.35) 38%, hsl(var(--accent)) 100%)",
            }}
          >
            <div className="rounded-[1.35rem] bg-background/55 p-6 backdrop-blur-sm sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-md text-sm leading-relaxed text-foreground/90">
                  Every AI feature is fed a compact profile of your actual stats —
                  your weakest topics, recent mistakes, and streak — so the answers
                  are about <span className="font-semibold">you</span>, not a textbook.
                </p>
                <span className="inline-flex items-center gap-2 rounded-full bg-background/70 px-3 py-1.5 font-mono text-xs">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                  Processing your profile…
                </span>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {AI_TILES.map((a) => (
                  <div
                    key={a.title}
                    className="rounded-2xl border border-border/70 bg-background/70 p-5 backdrop-blur"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/15 text-accent">
                      <a.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-display text-base font-bold tracking-tight">
                      {a.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {a.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============================================================ STACK */}
      <section id="stack" className="scroll-mt-24 border-y border-border/60 py-16">
        <p className="text-center font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
          (ST) Built on a modern production stack
        </p>
        <div className="mask-fade-x mt-8 overflow-hidden">
          <div className="flex w-max animate-marquee gap-3">
            {[...TECH, ...TECH].map((t, i) => (
              <span
                key={`${t}-${i}`}
                className="whitespace-nowrap rounded-full border border-border bg-card px-5 py-2 font-mono text-sm text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== CTA */}
      <section className="mx-auto max-w-6xl px-5 py-28 sm:px-8 sm:py-36">
        <Reveal>
          <div className="text-center">
            <h2 className="display mx-auto max-w-[14ch] text-[clamp(2.4rem,8vw,6.5rem)] font-extrabold">
              Stop grinding blind.
            </h2>
            <p className="mx-auto mt-5 max-w-md text-muted-foreground">
              Log your problems, see exactly where you&apos;re weak, and let an AI coach
              turn it into a plan.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href={authed ? "/dashboard" : "/register"}>
                <Button size="lg" variant="accent">
                  {authed ? "Open dashboard" : "Get started — it's free"}
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* =========================================================== FOOTER */}
      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:px-8">
          <span className="font-display text-sm font-bold tracking-tight">DSA Mentor</span>
          {/* TODO: replace with your name / handle */}
          <p className="font-mono text-xs">Built by Ammar Ali · {new Date().getFullYear()}</p>
          {/* TODO: point this at your repo */}
          <a
            href="https://github.com/your-username/dsa-mentor"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs transition-colors hover:text-foreground"
          >
            Source ↗
          </a>
        </div>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------- Orbital hero */
function Constellation() {
  const r = 39; // orbit radius in %
  const points = ORBIT.map((_, i) => polar(-90 + i * (360 / ORBIT.length), r));
  return (
    <div className="relative aspect-square w-[min(86vw,440px)]">
      {/* graph edges + orbit ring */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="0.3"
          strokeDasharray="1 1.5"
        />
        {points.map((p, i) => (
          <line
            key={i}
            x1="50"
            y1="50"
            x2={p.x}
            y2={p.y}
            stroke="hsl(var(--border))"
            strokeWidth="0.25"
          />
        ))}
      </svg>

      {/* center: mastery ring */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl border border-border bg-card shadow-lift"
      >
        <ScoreRing value={63} size={76} stroke={6} tone="warn" />
        <span className="mt-1 font-mono text-[0.6rem] uppercase tracking-wider text-muted-foreground">
          readiness
        </span>
      </motion.div>

      {/* orbiting topic tiles */}
      {ORBIT.map((o, i) => {
        const p = points[i];
        return (
          <motion.div
            key={o.t}
            className="absolute"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="-translate-x-1/2 -translate-y-1/2"
              animate={{ y: [0, -5, 0] }}
              transition={{
                duration: 3.4 + (i % 4) * 0.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.2,
              }}
            >
              <div className="flex items-center gap-2 rounded-2xl border border-border bg-card/90 px-3 py-2 shadow-card backdrop-blur">
                <span
                  className="grid h-6 w-6 place-items-center rounded-md font-mono text-[0.65rem] font-semibold tabular-nums"
                  style={{
                    background: `hsl(var(--${o.tone}) / 0.15)`,
                    color: `hsl(var(--${o.tone}))`,
                  }}
                >
                  {o.n}
                </span>
                <span className="text-xs font-medium">{o.t}</span>
              </div>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- subcomponents */
function Eyebrow({ code, label }: { code: string; label: string }) {
  return (
    <Reveal>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
        <span className="text-accent">{code}</span> {label}
      </p>
    </Reveal>
  );
}

function BigCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="flex h-full flex-col overflow-hidden p-7 sm:p-9">
      <div className="rounded-2xl border border-border bg-background/40 p-5">{children}</div>
      <h3 className="display mt-7 text-3xl font-extrabold sm:text-4xl">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>
    </Card>
  );
}

function WeaknessMock() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Focus areas
        </span>
        <Badge variant="neutral" className="font-mono">
          live
        </Badge>
      </div>
      <div className="mt-3 space-y-2.5">
        {MOCK_WEAK.map((w) => (
          <div key={w.topic} className="flex items-center gap-3">
            <Badge variant={w.tone} className="w-10 justify-center font-mono tabular-nums">
              {w.weakness}
            </Badge>
            <span className="flex-1 truncate text-sm">{w.topic}</span>
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{ width: `${w.weakness}%`, background: `hsl(var(--${w.tone}))` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TutorMock() {
  return (
    <div className="space-y-3">
      <Bubble who="you">What should I drill before my onsite?</Bubble>
      <Bubble who="ai">
        Your DP score is sitting at 28 — start there. Try the 1-D pattern first
        (House Robber), then…
        <span className="ml-0.5 inline-block h-3 w-1.5 animate-blink bg-accent align-middle" />
      </Bubble>
    </div>
  );
}

function Bubble({ who, children }: { who: "you" | "ai"; children: React.ReactNode }) {
  const you = who === "you";
  return (
    <div className={cn("flex", you ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
          you
            ? "rounded-br-md bg-accent text-accent-foreground"
            : "rounded-bl-md border border-border bg-card"
        )}
      >
        {children}
      </div>
    </div>
  );
}
