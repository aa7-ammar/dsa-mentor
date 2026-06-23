import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { Problem } from "@/models/Problem";
import { serializeProblem, fail, ok } from "@/lib/api";
import {
  DIFFICULTIES,
  PLATFORMS,
  STATUSES,
  TOPICS,
  MISTAKE_TAGS,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);

  await dbConnect();
  const docs = await Problem.find({ userId: user.id })
    .sort({ solvedAt: -1, createdAt: -1 })
    .lean({ virtuals: false });

  // .lean() returns plain objects; cast through serializer for consistent shape
  const problems = docs.map((d) => serializeProblem(d as never));
  return ok({ problems });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);

  try {
    const body = await req.json();
    if (!body.title || !body.topic || !body.difficulty) {
      return fail("Title, topic and difficulty are required.");
    }
    if (!TOPICS.includes(body.topic)) return fail("Unknown topic.");
    if (!DIFFICULTIES.includes(body.difficulty)) return fail("Unknown difficulty.");

    const status = STATUSES.includes(body.status) ? body.status : "solved";
    const platform = PLATFORMS.includes(body.platform) ? body.platform : "LeetCode";
    const mistakeTags = Array.isArray(body.mistakeTags)
      ? body.mistakeTags.filter((t: string) => MISTAKE_TAGS.includes(t as never))
      : [];

    await dbConnect();
    const doc = await Problem.create({
      userId: user.id,
      title: String(body.title).trim(),
      topic: body.topic,
      difficulty: body.difficulty,
      status,
      platform,
      confidence: Math.min(5, Math.max(1, Number(body.confidence) || 3)),
      timeSpentMin: body.timeSpentMin ? Number(body.timeSpentMin) : undefined,
      mistakeTags,
      notes: body.notes ? String(body.notes) : undefined,
      url: body.url ? String(body.url) : undefined,
      solvedAt: body.solvedAt
        ? new Date(body.solvedAt)
        : status === "solved"
          ? new Date()
          : undefined,
    });

    return ok({ problem: serializeProblem(doc) }, 201);
  } catch (err) {
    return fail((err as Error).message || "Could not create problem.", 500);
  }
}
