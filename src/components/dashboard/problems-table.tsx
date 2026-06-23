"use client";

import { useMemo, useState } from "react";
import {
  ExternalLink,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  DIFFICULTIES,
  STATUSES,
  TOPICS,
  type Problem,
} from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";
import { Badge, Card, Input, Select } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";

const diffVariant = (d: Problem["difficulty"]) =>
  d === "easy" ? "success" : d === "medium" ? "warn" : "danger";

const statusVariant = (s: Problem["status"]) =>
  s === "solved" ? "success" : s === "attempted" ? "warn" : "neutral";

function fmtDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ProblemsTable({
  problems,
  onAdd,
  onEdit,
  onChanged,
  onSeed,
  seeding,
  notify,
}: {
  problems: Problem[];
  onAdd: () => void;
  onEdit: (p: Problem) => void;
  onChanged: () => void;
  onSeed: () => void;
  seeding: boolean;
  notify: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (topic !== "all" && p.topic !== topic) return false;
      if (difficulty !== "all" && p.difficulty !== difficulty) return false;
      if (status !== "all" && p.status !== status) return false;
      return true;
    });
  }, [problems, query, topic, difficulty, status]);

  async function remove(p: Problem) {
    setDeletingId(p._id);
    try {
      const res = await fetch(`/api/problems/${p._id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not delete.");
        return;
      }
      notify("Problem removed.");
      onChanged();
    } catch {
      notify("Network error. Try again.");
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  const totallyEmpty = problems.length === 0;

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-accent" />
          <h2 className="font-display text-base font-semibold">Problem log</h2>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {problems.length}
          </span>
        </div>
        <Button size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4" /> Add problem
        </Button>
      </div>

      {/* Filters */}
      {!totallyEmpty ? (
        <div className="grid grid-cols-2 gap-2 border-b border-border/60 p-4 sm:grid-cols-4 sm:p-5">
          <div className="relative col-span-2 sm:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="pl-9"
            />
          </div>
          <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">All topics</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="all">Any difficulty</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {titleCase(d)}
              </option>
            ))}
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Any status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {titleCase(s)}
              </option>
            ))}
          </Select>
        </div>
      ) : null}

      {/* Body */}
      {totallyEmpty ? (
        <div className="grid place-items-center px-6 py-14 text-center">
          <div className="max-w-sm">
            <h3 className="font-display text-lg font-semibold">No problems yet</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Load a realistic sample set to explore every feature instantly, or log
              your first problem.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button onClick={onSeed} disabled={seeding}>
                {seeding ? "Loading…" : "Load sample data"}
              </Button>
              <Button variant="outline" onClick={onAdd}>
                <Plus className="h-4 w-4" /> Add problem
              </Button>
            </div>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-muted-foreground">
          No problems match your filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3 font-medium">Problem</th>
                <th className="px-3 py-3 font-medium">Topic</th>
                <th className="px-3 py-3 font-medium">Diff.</th>
                <th className="hidden px-3 py-3 font-medium md:table-cell">Status</th>
                <th className="hidden px-3 py-3 font-medium lg:table-cell">Conf.</th>
                <th className="hidden px-3 py-3 font-medium sm:table-cell">Date</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  key={p._id}
                  className="border-t border-border/50 transition-colors hover:bg-muted/40"
                >
                  <td className="max-w-[260px] px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-medium">{p.title}</span>
                      {p.url ? (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-muted-foreground transition-colors hover:text-accent"
                          aria-label="Open problem link"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                    <span className="text-xs text-muted-foreground">{p.platform}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="whitespace-nowrap text-sm">{p.topic}</span>
                  </td>
                  <td className="px-3 py-3">
                    <Badge variant={diffVariant(p.difficulty)} className="capitalize">
                      {p.difficulty}
                    </Badge>
                  </td>
                  <td className="hidden px-3 py-3 md:table-cell">
                    <Badge variant={statusVariant(p.status)} className="capitalize">
                      {p.status}
                    </Badge>
                  </td>
                  <td className="hidden px-3 py-3 lg:table-cell">
                    <ConfidenceDots value={p.confidence} />
                  </td>
                  <td className="hidden whitespace-nowrap px-3 py-3 text-muted-foreground sm:table-cell">
                    {fmtDate(p.solvedAt ?? p.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {confirmId === p._id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => remove(p)}
                            disabled={deletingId === p._id}
                            className="rounded-lg bg-danger/15 px-2 py-1 text-xs font-medium text-danger transition-colors hover:bg-danger/25 disabled:opacity-50"
                          >
                            {deletingId === p._id ? "…" : "Confirm"}
                          </button>
                          <button
                            onClick={() => setConfirmId(null)}
                            className="rounded-lg px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <IconBtn label="Edit" onClick={() => onEdit(p)}>
                            <Pencil className="h-4 w-4" />
                          </IconBtn>
                          <IconBtn
                            label="Delete"
                            danger
                            onClick={() => setConfirmId(p._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </IconBtn>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors",
        danger ? "hover:bg-danger/15 hover:text-danger" : "hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function ConfidenceDots({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`Confidence ${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            n <= value ? "bg-accent" : "bg-muted-foreground/25"
          )}
        />
      ))}
    </span>
  );
}
