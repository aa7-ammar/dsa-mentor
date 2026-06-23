import type { ProblemInput } from "@/lib/types";

/* Generates a realistic spread of logged problems relative to "now" so the
 * dashboard, streaks, and weakness model all have something to chew on. */

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
};

export function sampleProblems(): ProblemInput[] {
  return [
    // Strong: Arrays / Hashing (high confidence, recent, solved)
    { title: "Two Sum", topic: "Arrays", difficulty: "easy", status: "solved", platform: "LeetCode", confidence: 5, timeSpentMin: 8, solvedAt: daysAgo(0) },
    { title: "Group Anagrams", topic: "Hashing", difficulty: "medium", status: "solved", platform: "LeetCode", confidence: 5, timeSpentMin: 18, solvedAt: daysAgo(0) },
    { title: "Top K Frequent Elements", topic: "Hashing", difficulty: "medium", status: "solved", platform: "LeetCode", confidence: 4, timeSpentMin: 22, solvedAt: daysAgo(1) },
    { title: "Contains Duplicate", topic: "Arrays", difficulty: "easy", status: "solved", platform: "LeetCode", confidence: 5, timeSpentMin: 5, solvedAt: daysAgo(1) },
    { title: "Product of Array Except Self", topic: "Arrays", difficulty: "medium", status: "solved", platform: "LeetCode", confidence: 4, timeSpentMin: 25, solvedAt: daysAgo(2) },

    // Two pointers / sliding window — decent
    { title: "Valid Palindrome", topic: "Two Pointers", difficulty: "easy", status: "solved", platform: "LeetCode", confidence: 4, timeSpentMin: 10, solvedAt: daysAgo(3) },
    { title: "Longest Substring Without Repeating", topic: "Sliding Window", difficulty: "medium", status: "solved", platform: "LeetCode", confidence: 3, timeSpentMin: 30, solvedAt: daysAgo(4) },
    { title: "Minimum Window Substring", topic: "Sliding Window", difficulty: "hard", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 45, mistakeTags: ["Stuck on idea", "TLE (too slow)"], solvedAt: daysAgo(4) },

    // Binary search — okay
    { title: "Binary Search", topic: "Binary Search", difficulty: "easy", status: "solved", platform: "LeetCode", confidence: 4, timeSpentMin: 9, solvedAt: daysAgo(6) },
    { title: "Search in Rotated Sorted Array", topic: "Binary Search", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 35, mistakeTags: ["Off-by-one", "Edge case missed"], solvedAt: daysAgo(7) },

    // Trees — mixed
    { title: "Invert Binary Tree", topic: "Trees", difficulty: "easy", status: "solved", platform: "LeetCode", confidence: 4, timeSpentMin: 7, solvedAt: daysAgo(8) },
    { title: "Binary Tree Level Order Traversal", topic: "BFS / DFS", difficulty: "medium", status: "solved", platform: "LeetCode", confidence: 3, timeSpentMin: 20, solvedAt: daysAgo(9) },
    { title: "Validate Binary Search Tree", topic: "Binary Search Tree", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 28, mistakeTags: ["Edge case missed"], solvedAt: daysAgo(10) },

    // WEAK: Dynamic Programming (many attempts, low confidence, older)
    { title: "Climbing Stairs", topic: "Dynamic Programming", difficulty: "easy", status: "solved", platform: "LeetCode", confidence: 3, timeSpentMin: 15, solvedAt: daysAgo(12) },
    { title: "House Robber", topic: "Dynamic Programming", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 40, mistakeTags: ["Forgot the pattern", "Wrong approach"], solvedAt: daysAgo(13) },
    { title: "Longest Increasing Subsequence", topic: "Dynamic Programming", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 1, timeSpentMin: 50, mistakeTags: ["Stuck on idea", "TLE (too slow)"], solvedAt: daysAgo(15) },
    { title: "Coin Change", topic: "Dynamic Programming", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 42, mistakeTags: ["Wrong approach"], solvedAt: daysAgo(18) },

    // WEAK: Graphs (few, low confidence)
    { title: "Number of Islands", topic: "Graphs", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 38, mistakeTags: ["Stuck on idea"], solvedAt: daysAgo(20) },
    { title: "Course Schedule", topic: "Graphs", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 1, timeSpentMin: 55, mistakeTags: ["Forgot the pattern", "Wrong approach"], solvedAt: daysAgo(22) },

    // WEAK: Backtracking
    { title: "Subsets", topic: "Backtracking", difficulty: "medium", status: "attempted", platform: "LeetCode", confidence: 2, timeSpentMin: 33, mistakeTags: ["Stuck on idea"], solvedAt: daysAgo(24) },

    // To-do (not yet attempted) — won't affect mastery, shows in backlog
    { title: "Word Ladder", topic: "Graphs", difficulty: "hard", status: "todo", platform: "LeetCode", confidence: 3 },
    { title: "Edit Distance", topic: "Dynamic Programming", difficulty: "hard", status: "todo", platform: "LeetCode", confidence: 3 },
  ];
}
