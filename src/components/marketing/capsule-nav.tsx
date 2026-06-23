"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, Menu as MenuIcon, Moon, Sun, User, X } from "lucide-react";
import { Logo } from "@/components/logo";

const LINKS = [
  { href: "#capabilities", label: "Capabilities", code: "(CP)" },
  { href: "#process", label: "How it works", code: "(HW)" },
  { href: "#intelligence", label: "Intelligence", code: "(AI)" },
  { href: "#stack", label: "Stack", code: "(ST)" },
];

export function CapsuleNav({ authed = false }: { authed?: boolean }) {
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(0);
  const { scrollYProgress } = useScroll();
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Logo — fixed top-left */}
      <Link
        href="/"
        aria-label="DSA Mentor home"
        className="fixed left-4 top-4 z-[60] sm:left-6 sm:top-6"
      >
        <Logo size={28} />
      </Link>

      {/* Centered capsule */}
      <div className="fixed left-1/2 top-4 z-[60] -translate-x-1/2 sm:top-6">
        <div className="glass flex items-center gap-1 rounded-full border border-border/70 p-1 shadow-lift">
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted"
          >
            {open ? <X className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            <span className="hidden sm:inline">Menu</span>
          </button>
          <ThemeToggleInline />
          <span className="rounded-full bg-muted px-2.5 py-1 font-mono text-xs tabular-nums text-muted-foreground">
            {pct}%
          </span>
        </div>
      </div>

      {/* Right side — account + CTA */}
      <div className="fixed right-4 top-4 z-[60] flex items-center gap-2 sm:right-6 sm:top-6">
        <Link
          href={authed ? "/dashboard" : "/login"}
          aria-label="Account"
          className="glass grid h-9 w-9 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:text-foreground"
        >
          <User className="h-4 w-4" />
        </Link>
        <Link
          href={authed ? "/dashboard" : "/register"}
          className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          {authed ? "Dashboard" : "Get started"}
        </Link>
      </div>

      {/* Full-screen menu overlay */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl"
          >
            <div className="mx-auto flex h-full max-w-6xl flex-col justify-center px-6">
              <nav className="flex flex-col gap-2">
                {LINKS.map((l, i) => (
                  <motion.a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="group flex items-baseline gap-4 py-1"
                  >
                    <span className="font-mono text-sm text-muted-foreground">
                      {l.code}
                    </span>
                    <span className="display text-5xl font-bold text-muted-foreground transition-colors group-hover:text-foreground sm:text-7xl">
                      {l.label}
                    </span>
                  </motion.a>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-12 flex flex-wrap items-center gap-3"
              >
                {authed ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-accent-foreground"
                  >
                    Open dashboard <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-accent-foreground"
                    >
                      Start free <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center rounded-full border border-border px-6 py-3 font-medium transition-colors hover:border-foreground/40"
                    >
                      Log in
                    </Link>
                  </>
                )}
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function ThemeToggleInline() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
      className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-muted"
    >
      {mounted && !isDark ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}
