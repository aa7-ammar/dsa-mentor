import {
  Analytics,
  Difficulty,
  DIFFICULTIES,
  Problem,
  Topic,
  TopicMastery,
} from "@/lib/types";
import { daysBetween, startOfDay } from "@/lib/utils";

/* ----------------------------------------------------------------------------
 *  MASTERY MODEL
 *  Each topic gets a 0–100 mastery score from four signals:
 *    - solve rate        (did you actually solve what you attempted?)   40%
 *    - confidence        (how solid did it feel, self-rated 1–5)        30%
 *    - difficulty solved (harder problems count for more)               20%
 *    - recency           (skills decay; recent practice counts more)    10%
 *
 *  The raw score is then shrunk toward a neutral prior using additive
 *  smoothing, so a topic with only 1–2 problems can't look "mastered".
 *  This is the same idea as Bayesian average ratings / Laplace smoothing.
 * -------------------------------------------------------------------------- */

const DIFF_WEIGHT: Record<Difficulty, number> = {
  easy: 0.5,
  medium: 0.8,
  hard: 1.0,
};

const PRIOR_MEAN = 0.45; // a topic with no evidence is assumed slightly weak
const PRIOR_WEIGHT = 4; // worth ~4 imaginary "average" problems

const dateOf = (p: Problem) => new Date(p.solvedAt ?? p.createdAt);

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function masteryForTopic(topic: Topic, problems: Problem[], now: Date): TopicMastery {
  const engaged = problems.filter(
    (p) => p.status === "solved" || p.status === "attempted"
  );
  const solved = engaged.filter((p) => p.status === "solved");
  const attempted = engaged.filter((p) => p.status === "attempted");
  const n = engaged.length;

  const solveRate = n > 0 ? solved.length / n : 0;

  const avgConfidence =
    n > 0 ? engaged.reduce((s, p) => s + (p.confidence || 0), 0) / n : 0;
  const confScore = clamp01((avgConfidence - 1) / 4); // 1..5 -> 0..1

  const diffScore =
    solved.length > 0
      ? solved.reduce((s, p) => s + DIFF_WEIGHT[p.difficulty], 0) / solved.length
      : 0;

  const lastDate =
    engaged.length > 0
      ? new Date(Math.max(...engaged.map((p) => dateOf(p).getTime())))
      : null;
  const lastPracticedDays = lastDate ? Math.max(0, daysBetween(now, lastDate)) : null;
  const recencyScore =
    lastPracticedDays === null ? 0 : clamp01(1 - lastPracticedDays / 60);

  const core =
    0.4 * solveRate + 0.3 * confScore + 0.2 * diffScore + 0.1 * recencyScore;

  // additive smoothing toward the prior
  const mastery01 =
    (core * n + PRIOR_MEAN * PRIOR_WEIGHT) / (n + PRIOR_WEIGHT);

  const mastery = Math.round(clamp01(mastery01) * 100);

  return {
    topic,
    mastery,
    weakness: 100 - mastery,
    total: problems.length,
    solved: solved.length,
    attempted: attempted.length,
    avgConfidence: Math.round(avgConfidence * 10) / 10,
    lastPracticedDays,
  };
}

function computeStreak(problems: Problem[], now: Date): number {
  const solvedDays = new Set(
    problems
      .filter((p) => p.status === "solved")
      .map((p) => startOfDay(dateOf(p)).getTime())
  );
  if (solvedDays.size === 0) return 0;

  const today = startOfDay(now).getTime();
  const oneDay = 86_400_000;

  // streak counts only if you solved today or yesterday
  let cursor = solvedDays.has(today)
    ? today
    : solvedDays.has(today - oneDay)
      ? today - oneDay
      : null;
  if (cursor === null) return 0;

  let streak = 0;
  while (solvedDays.has(cursor)) {
    streak += 1;
    cursor -= oneDay;
  }
  return streak;
}

export function computeAnalytics(problems: Problem[], now: Date = new Date()): Analytics {
  const solved = problems.filter((p) => p.status === "solved");
  const attempted = problems.filter((p) => p.status === "attempted");
  const todo = problems.filter((p) => p.status === "todo");

  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const solvedThisWeek = solved.filter((p) => dateOf(p) >= weekAgo).length;

  const engaged = [...solved, ...attempted];
  const avgConfidence =
    engaged.length > 0
      ? Math.round(
          (engaged.reduce((s, p) => s + (p.confidence || 0), 0) / engaged.length) *
            10
        ) / 10
      : 0;

  // group by topic
  const byTopic = new Map<Topic, Problem[]>();
  for (const p of problems) {
    const arr = byTopic.get(p.topic) ?? [];
    arr.push(p);
    byTopic.set(p.topic, arr);
  }

  const topicMastery: TopicMastery[] = [];
  for (const [topic, ps] of byTopic.entries()) {
    const engagedCount = ps.filter(
      (p) => p.status === "solved" || p.status === "attempted"
    ).length;
    if (engagedCount === 0) continue; // only score topics you've actually touched
    topicMastery.push(masteryForTopic(topic, ps, now));
  }
  topicMastery.sort((a, b) => b.weakness - a.weakness);

  const weakTopics = topicMastery.filter((t) => t.weakness >= 35).slice(0, 6);
  const strongTopics = [...topicMastery]
    .filter((t) => t.mastery >= 65)
    .sort((a, b) => b.mastery - a.mastery)
    .slice(0, 6);

  const byDifficulty = DIFFICULTIES.map((difficulty) => {
    const all = problems.filter((p) => p.difficulty === difficulty);
    return {
      difficulty,
      solved: all.filter((p) => p.status === "solved").length,
      total: all.filter((p) => p.status !== "todo").length,
    };
  });

  // last 14 days activity (solved per day)
  const activity: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = startOfDay(new Date(now.getTime() - i * 86_400_000));
    const count = solved.filter(
      (p) => startOfDay(dateOf(p)).getTime() === day.getTime()
    ).length;
    activity.push({ date: day.toISOString().slice(0, 10), count });
  }

  return {
    totals: {
      solved: solved.length,
      attempted: attempted.length,
      todo: todo.length,
      all: problems.length,
      solvedThisWeek,
      avgConfidence,
      streak: computeStreak(problems, now),
    },
    byDifficulty,
    topicMastery,
    weakTopics,
    strongTopics,
    activity,
  };
}
