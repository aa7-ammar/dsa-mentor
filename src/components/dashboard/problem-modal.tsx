"use client";

import { useEffect, useState } from "react";
import {
  DIFFICULTIES,
  MISTAKE_TAGS,
  PLATFORMS,
  STATUSES,
  TOPICS,
  type Difficulty,
  type MistakeTag,
  type Platform,
  type Problem,
  type Status,
  type Topic,
} from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/primitives";

type FormState = {
  title: string;
  topic: Topic;
  difficulty: Difficulty;
  status: Status;
  platform: Platform;
  confidence: number;
  timeSpentMin: string;
  mistakeTags: MistakeTag[];
  url: string;
  solvedAt: string;
  notes: string;
};

const blank = (): FormState => ({
  title: "",
  topic: "Arrays",
  difficulty: "medium",
  status: "solved",
  platform: "LeetCode",
  confidence: 3,
  timeSpentMin: "",
  mistakeTags: [],
  url: "",
  solvedAt: new Date().toISOString().slice(0, 10),
  notes: "",
});

const fromProblem = (p: Problem): FormState => ({
  title: p.title,
  topic: p.topic,
  difficulty: p.difficulty,
  status: p.status,
  platform: p.platform,
  confidence: p.confidence,
  timeSpentMin: p.timeSpentMin ? String(p.timeSpentMin) : "",
  mistakeTags: p.mistakeTags ?? [],
  url: p.url ?? "",
  solvedAt: (p.solvedAt ?? p.createdAt).slice(0, 10),
  notes: p.notes ?? "",
});

export function ProblemModal({
  open,
  editing,
  onClose,
  onSaved,
}: {
  open: boolean;
  editing: Problem | null;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [form, setForm] = useState<FormState>(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Re-seed the form whenever the modal opens (for add) or target changes (edit).
  useEffect(() => {
    if (!open) return;
    setForm(editing ? fromProblem(editing) : blank());
    setError(null);
  }, [open, editing]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleTag(tag: MistakeTag) {
    setForm((f) => ({
      ...f,
      mistakeTags: f.mistakeTags.includes(tag)
        ? f.mistakeTags.filter((t) => t !== tag)
        : [...f.mistakeTags, tag],
    }));
  }

  async function submit() {
    if (!form.title.trim()) {
      setError("Give the problem a title.");
      return;
    }
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title.trim(),
      topic: form.topic,
      difficulty: form.difficulty,
      status: form.status,
      platform: form.platform,
      confidence: form.confidence,
      timeSpentMin: form.timeSpentMin ? Number(form.timeSpentMin) : undefined,
      mistakeTags: form.mistakeTags,
      url: form.url.trim() || undefined,
      notes: form.notes.trim() || undefined,
      solvedAt: form.solvedAt || undefined,
    };

    try {
      const res = await fetch(
        editing ? `/api/problems/${editing._id}` : "/api/problems",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save.");
        return;
      }
      onSaved(editing ? "Problem updated." : "Problem logged.");
      onClose();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? "Edit problem" : "Log a problem"}
      description={
        editing
          ? "Update the details — your mastery scores recalculate instantly."
          : "Track what you solved so the radar and AI coach stay accurate."
      }
      className="max-w-xl"
    >
      <div className="space-y-4">
        <div>
          <Label htmlFor="p-title">Title</Label>
          <Input
            id="p-title"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Longest Substring Without Repeating Characters"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="p-topic">Topic</Label>
            <Select
              id="p-topic"
              value={form.topic}
              onChange={(e) => set("topic", e.target.value as Topic)}
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="p-platform">Platform</Label>
            <Select
              id="p-platform"
              value={form.platform}
              onChange={(e) => set("platform", e.target.value as Platform)}
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="p-difficulty">Difficulty</Label>
            <Select
              id="p-difficulty"
              value={form.difficulty}
              onChange={(e) => set("difficulty", e.target.value as Difficulty)}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {titleCase(d)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="p-status">Status</Label>
            <Select
              id="p-status"
              value={form.status}
              onChange={(e) => set("status", e.target.value as Status)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {titleCase(s)}
                </option>
              ))}
            </Select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="p-time">Time (min)</Label>
            <Input
              id="p-time"
              type="number"
              min={0}
              value={form.timeSpentMin}
              onChange={(e) => set("timeSpentMin", e.target.value)}
              placeholder="optional"
            />
          </div>
        </div>

        {/* Confidence */}
        <div>
          <Label>Confidence</Label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => set("confidence", n)}
                className={cn(
                  "h-9 flex-1 rounded-lg border text-sm font-medium transition-colors",
                  form.confidence >= n
                    ? "border-accent/40 bg-accent/15 text-accent"
                    : "border-border text-muted-foreground hover:border-accent/30"
                )}
                aria-label={`Confidence ${n}`}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            1 = shaky, 5 = could teach it. Feeds your mastery score.
          </p>
        </div>

        {/* Mistake tags */}
        <div>
          <Label>What tripped you up? (optional)</Label>
          <div className="flex flex-wrap gap-2">
            {MISTAKE_TAGS.map((tag) => {
              const on = form.mistakeTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition-colors",
                    on
                      ? "border-warn/40 bg-warn/15 text-warn"
                      : "border-border text-muted-foreground hover:border-warn/30"
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="p-date">Date</Label>
            <Input
              id="p-date"
              type="date"
              value={form.solvedAt}
              onChange={(e) => set("solvedAt", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="p-url">Link (optional)</Label>
            <Input
              id="p-url"
              type="url"
              value={form.url}
              onChange={(e) => set("url", e.target.value)}
              placeholder="https://leetcode.com/problems/..."
            />
          </div>
        </div>

        <div>
          <Label htmlFor="p-notes">Notes (optional)</Label>
          <Textarea
            id="p-notes"
            rows={3}
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Key insight, pattern, or what to remember next time…"
          />
        </div>

        {error ? (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Log problem"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
