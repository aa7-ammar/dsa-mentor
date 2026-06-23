"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, Mail, User as UserIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge, Input, Label } from "@/components/ui/primitives";
import { ScoreRing } from "@/components/ui/score-ring";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isRegister ? { name, email, password } : { email, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Try again.");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden border-r border-border/60 bg-card/30 lg:block">
        <div className="pointer-events-none absolute inset-0 bg-grid bg-grid-fade opacity-70" />
        <div
          className="pointer-events-none absolute left-[-10%] top-[-10%] h-[460px] w-[460px] rounded-full opacity-30 blur-[120px]"
          style={{ background: "radial-gradient(closest-side, hsl(var(--accent)/0.6), transparent)" }}
        />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/">
            <Logo />
          </Link>

          <div>
            <h2 className="display max-w-md text-5xl font-extrabold">
              Your practice, finally measured.
            </h2>
            <p className="mt-5 max-w-sm text-muted-foreground">
              Log problems, see your weakest topics, and get an AI coach grounded
              in your real numbers.
            </p>

            <div className="mt-8 flex max-w-sm items-center gap-4 rounded-2xl border border-border bg-background/40 p-4">
              <ScoreRing value={63} size={58} tone="warn" />
              <div>
                <p className="text-sm font-medium">Interview readiness</p>
                <div className="mt-2 flex gap-1.5">
                  <Badge variant="danger" className="font-mono">DP 72</Badge>
                  <Badge variant="danger" className="font-mono">Graphs 61</Badge>
                  <Badge variant="warn" className="font-mono">BT 54</Badge>
                </div>
              </div>
            </div>
          </div>

          <p className="font-mono text-xs text-muted-foreground/70">
            Tip: after signing up, hit “Load sample data” to explore instantly.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex items-center justify-center p-6">
        <div className="absolute right-5 top-5">
          <ThemeToggle />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden">
            <Link href="/">
              <Logo />
            </Link>
          </div>

          <h1 className="display mt-6 text-4xl font-extrabold lg:mt-0">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRegister
              ? "Start turning your DSA practice into a plan."
              : "Log in to pick up where you left off."}
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            {isRegister ? (
              <div>
                <Label htmlFor="name">Name</Label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="name"
                    className="pl-9"
                    placeholder="Ada Lovelace"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  className="pl-9"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  className="pl-9"
                  placeholder={isRegister ? "At least 6 characters" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                />
              </div>
            </div>

            {error ? (
              <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {isRegister ? "Create account" : "Log in"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isRegister ? "Already have an account? " : "New here? "}
            <Link
              href={`${isRegister ? "/login" : "/register"}${
                next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""
              }`}
              className="font-medium text-accent hover:underline"
            >
              {isRegister ? "Log in" : "Create one"}
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
