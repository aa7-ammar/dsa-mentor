import { Type, type Schema } from "@google/genai";
import type { Analytics, Problem } from "@/lib/types";

/* ----------------------------------------------------------------------------
 *  CONTEXT ENGINEERING
 *  We don't fine-tune a model — instead we compress the learner's real data
 *  (computed analytics + recent problems) into a compact text "profile" and
 *  inject it into the prompt. The model then personalizes its answers to the
 *  user's actual weak spots. This is retrieval-style grounding: the structured
 *  facts live in our DB, we fetch + summarize them at request time.
 * -------------------------------------------------------------------------- */

export function buildLearnerProfile(
  analytics: Analytics,
  recent: Problem[]
): string {
  const { totals, weakTopics, strongTopics } = analytics;

  const weak =
    weakTopics.length > 0
      ? weakTopics
          .map(
            (t) =>
              `- ${t.topic}: mastery ${t.mastery}/100 (solved ${t.solved}, attempted ${t.attempted}, avg confidence ${t.avgConfidence}/5)`
          )
          .join("\n")
      : "- Not enough data yet to identify weak topics.";

  const strong =
    strongTopics.length > 0
      ? strongTopics.map((t) => `${t.topic} (${t.mastery})`).join(", ")
      : "none established yet";

  const recentLines =
    recent.length > 0
      ? recent
          .slice(0, 8)
          .map(
            (p) =>
              `- "${p.title}" [${p.topic}, ${p.difficulty}] -> ${p.status}` +
              (p.mistakeTags && p.mistakeTags.length
                ? ` (mistakes: ${p.mistakeTags.join(", ")})`
                : "")
          )
          .join("\n")
      : "- No recent problems logged.";

  return [
    `LEARNER PROFILE`,
    `Totals: ${totals.solved} solved, ${totals.attempted} attempted, ${totals.solvedThisWeek} this week, current streak ${totals.streak} days, avg confidence ${totals.avgConfidence}/5.`,
    ``,
    `Weakest topics (focus here):`,
    weak,
    ``,
    `Strong topics: ${strong}`,
    ``,
    `Recent activity:`,
    recentLines,
  ].join("\n");
}

/* ------------------------------- System prompts ----------------------------- */

export const TUTOR_SYSTEM = `You are "DSA Mentor", a sharp, encouraging data-structures-and-algorithms coach.
Rules:
- Personalize advice to the learner's profile when provided.
- Teach the underlying pattern, not just the answer. Prefer hints and Socratic nudges.
- NEVER dump a full solution unless the user explicitly asks for one. If they do, explain the intuition first, then the approach, then complexity.
- Be concise and practical. Use small examples. Reference complexity (Big-O) when relevant.
- Use plain Markdown. Keep code minimal and well-commented.`;

export const PLAN_SYSTEM = `You are a DSA study planner. Given a learner's profile, produce a focused, realistic plan that targets their weakest topics first. Be specific and motivating. Respond ONLY with JSON matching the schema.`;

export const REVIEW_SYSTEM = `You are a senior engineer reviewing a candidate's approach to a coding problem. Be honest but constructive. Give hints that guide without spoiling, identify concrete issues, and state time/space complexity. Respond ONLY with JSON matching the schema.`;

export const PRACTICE_SYSTEM = `You are a DSA problem author. Generate ONE original practice problem (do not copy famous problems verbatim) targeting the requested topic and difficulty. Include clear examples, constraints, escalating hints, and a high-level solution approach (no full code). Respond ONLY with JSON matching the schema.`;

/* ----------------------------- Structured schemas --------------------------- */

export interface StudyPlan {
  summary: string;
  weeklyGoal: string;
  estimatedDays: number;
  focusTopics: {
    topic: string;
    why: string;
    targetPerDay: number;
    exampleProblemTypes: string[];
  }[];
}

export const studyPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    weeklyGoal: { type: Type.STRING },
    estimatedDays: { type: Type.INTEGER },
    focusTopics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          why: { type: Type.STRING },
          targetPerDay: { type: Type.INTEGER },
          exampleProblemTypes: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["topic", "why", "targetPerDay", "exampleProblemTypes"],
      },
    },
  },
  required: ["summary", "weeklyGoal", "estimatedDays", "focusTopics"],
};

export interface ReviewResult {
  verdict: string;
  correctness: string;
  issues: string[];
  hints: string[];
  betterApproach: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export const reviewSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING },
    correctness: { type: Type.STRING },
    issues: { type: Type.ARRAY, items: { type: Type.STRING } },
    hints: { type: Type.ARRAY, items: { type: Type.STRING } },
    betterApproach: { type: Type.STRING },
    timeComplexity: { type: Type.STRING },
    spaceComplexity: { type: Type.STRING },
  },
  required: [
    "verdict",
    "correctness",
    "issues",
    "hints",
    "betterApproach",
    "timeComplexity",
    "spaceComplexity",
  ],
};

export interface PracticeProblem {
  title: string;
  topic: string;
  difficulty: string;
  statement: string;
  examples: { input: string; output: string; explanation: string }[];
  constraints: string[];
  hints: string[];
  solutionApproach: string;
}

export const practiceSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    topic: { type: Type.STRING },
    difficulty: { type: Type.STRING },
    statement: { type: Type.STRING },
    examples: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          input: { type: Type.STRING },
          output: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
        required: ["input", "output", "explanation"],
      },
    },
    constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
    hints: { type: Type.ARRAY, items: { type: Type.STRING } },
    solutionApproach: { type: Type.STRING },
  },
  required: [
    "title",
    "topic",
    "difficulty",
    "statement",
    "examples",
    "constraints",
    "hints",
    "solutionApproach",
  ],
};
