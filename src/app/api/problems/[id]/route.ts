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

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);

  try {
    const body = await req.json();
    const update: Record<string, unknown> = {};

    if (typeof body.title === "string") update.title = body.title.trim();
    if (TOPICS.includes(body.topic)) update.topic = body.topic;
    if (DIFFICULTIES.includes(body.difficulty)) update.difficulty = body.difficulty;
    if (STATUSES.includes(body.status)) update.status = body.status;
    if (PLATFORMS.includes(body.platform)) update.platform = body.platform;
    if (body.confidence != null)
      update.confidence = Math.min(5, Math.max(1, Number(body.confidence)));
    if (body.timeSpentMin != null) update.timeSpentMin = Number(body.timeSpentMin);
    if (Array.isArray(body.mistakeTags))
      update.mistakeTags = body.mistakeTags.filter((t: string) =>
        MISTAKE_TAGS.includes(t as never)
      );
    if (typeof body.notes === "string") update.notes = body.notes;
    if (typeof body.url === "string") update.url = body.url;
    if (body.solvedAt) update.solvedAt = new Date(body.solvedAt);

    await dbConnect();
    const doc = await Problem.findOneAndUpdate(
      { _id: params.id, userId: user.id }, // ownership enforced in the query
      update,
      { new: true }
    );
    if (!doc) return fail("Problem not found.", 404);

    return ok({ problem: serializeProblem(doc) });
  } catch (err) {
    return fail((err as Error).message || "Could not update problem.", 500);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);

  await dbConnect();
  const res = await Problem.deleteOne({ _id: params.id, userId: user.id });
  if (res.deletedCount === 0) return fail("Problem not found.", 404);

  return ok({ success: true });
}
