import { NextResponse } from "next/server";
import type { ProblemDoc } from "@/models/Problem";
import type { Problem } from "@/lib/types";

export function serializeProblem(doc: ProblemDoc): Problem {
  return {
    _id: doc._id.toString(),
    userId: doc.userId.toString(),
    title: doc.title,
    topic: doc.topic as Problem["topic"],
    difficulty: doc.difficulty as Problem["difficulty"],
    status: doc.status as Problem["status"],
    platform: doc.platform as Problem["platform"],
    confidence: doc.confidence,
    timeSpentMin: doc.timeSpentMin,
    mistakeTags: (doc.mistakeTags ?? []) as Problem["mistakeTags"],
    notes: doc.notes,
    url: doc.url,
    solvedAt: doc.solvedAt ? doc.solvedAt.toISOString() : undefined,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export const ok = (data: unknown, status = 200) =>
  NextResponse.json(data, { status });

export const fail = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });
