import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { Problem } from "@/models/Problem";
import { sampleProblems } from "@/lib/sample-data";
import { fail, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);

  await dbConnect();
  const count = await Problem.countDocuments({ userId: user.id });
  if (count > 0) {
    return fail("You already have problems logged. Clear them first to seed.", 409);
  }

  const docs = sampleProblems().map((p) => ({ ...p, userId: user.id }));
  await Problem.insertMany(docs);

  return ok({ inserted: docs.length }, 201);
}
