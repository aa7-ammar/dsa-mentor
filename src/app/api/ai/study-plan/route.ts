import { getSession } from "@/lib/auth";
import { isAiConfigured, generateStructured } from "@/lib/gemini";
import { getLearnerContext } from "@/lib/ai-context";
import { PLAN_SYSTEM, studyPlanSchema, type StudyPlan } from "@/lib/ai-prompts";
import { fail, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);
  if (!isAiConfigured()) return fail("AI is not configured. Add GEMINI_API_KEY.", 503);

  try {
    const { profile, analytics } = await getLearnerContext(user.id);
    if (analytics.totals.all === 0) {
      return fail("Log a few problems first so I can build a plan.", 400);
    }

    const plan = await generateStructured<StudyPlan>({
      system: PLAN_SYSTEM,
      prompt: `${profile}\n\nBuild a 1-week focused study plan that prioritizes the weakest topics. Keep targets realistic for a student.`,
      schema: studyPlanSchema,
    });

    return ok({ plan });
  } catch (err) {
    return fail((err as Error).message || "Could not generate plan.", 500);
  }
}
