import { getSession } from "@/lib/auth";
import { isAiConfigured, streamText, type ChatTurn } from "@/lib/gemini";
import { getLearnerContext } from "@/lib/ai-context";
import { TUTOR_SYSTEM } from "@/lib/ai-prompts";
import { fail } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return fail("Not authenticated.", 401);
  if (!isAiConfigured()) return fail("AI is not configured. Add GEMINI_API_KEY.", 503);

  try {
    const { messages } = (await req.json()) as { messages: ChatTurn[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return fail("messages[] is required.");
    }

    // Ground the tutor in the learner's actual stats.
    const { profile } = await getLearnerContext(user.id);
    const system = `${TUTOR_SYSTEM}\n\n---\nUse this context about the learner when relevant:\n${profile}`;

    const stream = await streamText({ system, history: messages });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    return fail((err as Error).message || "Chat failed.", 500);
  }
}
