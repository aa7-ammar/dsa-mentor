import "server-only";
import { dbConnect } from "@/lib/db";
import { Problem } from "@/models/Problem";
import { serializeProblem } from "@/lib/api";
import { computeAnalytics } from "@/lib/analytics";
import { buildLearnerProfile } from "@/lib/ai-prompts";
import type { Analytics, Problem as ProblemT } from "@/lib/types";

export async function getLearnerContext(userId: string): Promise<{
  problems: ProblemT[];
  analytics: Analytics;
  profile: string;
}> {
  await dbConnect();
  const docs = await Problem.find({ userId })
    .sort({ solvedAt: -1, createdAt: -1 })
    .limit(300)
    .lean();
  const problems = docs.map((d) => serializeProblem(d as never));
  const analytics = computeAnalytics(problems);
  const profile = buildLearnerProfile(analytics, problems);
  return { problems, analytics, profile };
}
