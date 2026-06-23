"use client";

import { motion } from "framer-motion";

/* Circular progress ring. `value` is 0–100. Color encodes severity for the
 * weakness/mastery semantic (high mastery = lime/green, low = red). */
export function ScoreRing({
  value,
  size = 56,
  stroke = 5,
  label,
  tone = "accent",
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  tone?: "accent" | "danger" | "warn" | "success";
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - Math.max(0, Math.min(100, value)) / 100);
  const color = `hsl(var(--${tone}))`;

  return (
    <div
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute text-sm font-semibold tabular-nums">
        {label ?? Math.round(value)}
      </span>
    </div>
  );
}
