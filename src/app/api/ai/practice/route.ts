import { getSession } from "@/lib/auth";
import { isAiConfigured, generateStructured } from "@/lib/gemini";
import {
  PRACTICE_SYSTEM,
  practiceSchema,
  type PracticeProblem,
} from "@/lib/ai-prompts";
import { DIFFICULTIES, TOPICS } from "@/lib/types";
import { fail, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);
  if (!isAiConfigured()) return fail("AI is not configured. Add GEMINI_API_KEY.", 503);

  try {
    const { topic, difficulty } = (await req.json()) as {
      topic: string;
      difficulty: string;
    };
    if (!TOPICS.includes(topic as never)) return fail("Unknown topic.");
    const diff = DIFFICULTIES.includes(difficulty as never) ? difficulty : "medium";

    const problem = await generateStructured<PracticeProblem>({
      system: PRACTICE_SYSTEM,
      prompt: `Create a ${diff} practice problem on the topic "${topic}".`,
      schema: practiceSchema,
      temperature: 0.8,
    });

    return ok({ problem });
  } catch (err) {
    return fail((err as Error).message || "Could not generate problem.", 500);
  }
}
