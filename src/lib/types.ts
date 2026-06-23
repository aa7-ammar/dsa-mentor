/* ============================================================================
 *  DOMAIN TYPES & CONSTANTS  (shared by client, server, and the AI layer)
 * ========================================================================== */

export const TOPICS = [
  "Arrays",
  "Strings",
  "Hashing",
  "Two Pointers",
  "Sliding Window",
  "Stack",
  "Queue",
  "Linked List",
  "Binary Search",
  "Sorting",
  "Recursion",
  "Backtracking",
  "Trees",
  "Binary Search Tree",
  "Heap / Priority Queue",
  "Graphs",
  "BFS / DFS",
  "Dynamic Programming",
  "Greedy",
  "Bit Manipulation",
  "Tries",
  "Math",
  "Intervals",
  "Matrix",
  "Union Find",
] as const;

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export const STATUSES = ["solved", "attempted", "todo"] as const;
export const PLATFORMS = [
  "LeetCode",
  "Codeforces",
  "GeeksforGeeks",
  "HackerRank",
  "Other",
] as const;

export const MISTAKE_TAGS = [
  "Wrong approach",
  "Edge case missed",
  "Off-by-one",
  "TLE (too slow)",
  "Stuck on idea",
  "Syntax / bug",
  "Forgot the pattern",
  "Misread problem",
] as const;

export type Topic = (typeof TOPICS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type Status = (typeof STATUSES)[number];
export type Platform = (typeof PLATFORMS)[number];
export type MistakeTag = (typeof MISTAKE_TAGS)[number];

export interface ProblemInput {
  title: string;
  topic: Topic;
  difficulty: Difficulty;
  status: Status;
  platform: Platform;
  /** self-rated confidence 1 (shaky) – 5 (solid) */
  confidence: number;
  timeSpentMin?: number;
  mistakeTags?: MistakeTag[];
  notes?: string;
  url?: string;
  /** ISO date — when it was solved/attempted */
  solvedAt?: string;
}

export interface Problem extends ProblemInput {
  _id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

/* ---- Analytics shapes (output of computeAnalytics) ---- */

export interface TopicMastery {
  topic: Topic;
  /** 0–100, higher = stronger */
  mastery: number;
  /** 0–100, higher = weaker (100 - mastery) */
  weakness: number;
  total: number;
  solved: number;
  attempted: number;
  avgConfidence: number;
  lastPracticedDays: number | null;
}

export interface Analytics {
  totals: {
    solved: number;
    attempted: number;
    todo: number;
    all: number;
    solvedThisWeek: number;
    avgConfidence: number;
    streak: number;
  };
  byDifficulty: { difficulty: Difficulty; solved: number; total: number }[];
  topicMastery: TopicMastery[];
  weakTopics: TopicMastery[];
  strongTopics: TopicMastery[];
  activity: { date: string; count: number }[];
}

export const severityFor = (weakness: number): "danger" | "warn" | "success" => {
  if (weakness >= 60) return "danger";
  if (weakness >= 35) return "warn";
  return "success";
};
