import { getSession } from "@/lib/auth";
import { isAiConfigured, generateStructured } from "@/lib/gemini";
import { REVIEW_SYSTEM, reviewSchema, type ReviewResult } from "@/lib/ai-prompts";
import { fail, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);
  if (!isAiConfigured()) return fail("AI is not configured. Add GEMINI_API_KEY.", 503);

  try {
    const { problem, approach } = (await req.json()) as {
      problem: string;
      approach: string;
    };
    if (!problem || !approach) {
      return fail("Both the problem and your approach are required.");
    }

    const review = await generateStructured<ReviewResult>({
      system: REVIEW_SYSTEM,
      prompt: `Problem the candidate is solving:\n${problem}\n\nThe candidate's approach / reasoning (and any code):\n${approach}\n\nReview it.`,
      schema: reviewSchema,
    });

    return ok({ review });
  } catch (err) {
    return fail((err as Error).message || "Could not review approach.", 500);
  }
}
