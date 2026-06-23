import { cn } from "@/lib/utils";

/* Brand mark: a 5×5 dot matrix arranged as an ascending staircase — dots that
 * climb left-to-right, reading as growth / rising mastery and nodding to the
 * grid-and-graph world of DSA. The two peak dots are accent-orange. */
export function LogoMark({ size = 28 }: { size?: number }) {
  const cols = [1, 2, 3, 4, 5]; // filled height per column
  const step = 5;
  const start = 2;
  const r = 1.6;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {cols.map((filled, i) =>
        [0, 1, 2, 3, 4].map((j) => {
          const x = start + i * step;
          const y = start + (4 - j) * step; // bottom-up
          const on = j < filled;
          const peak = on && j === filled - 1 && i >= 3; // top of tallest columns
          return (
            <circle
              key={`${i}-${j}`}
              cx={x}
              cy={y}
              r={r}
              fill={
                peak
                  ? "hsl(var(--accent))"
                  : on
                    ? "currentColor"
                    : "currentColor"
              }
              opacity={on ? 1 : 0.18}
            />
          );
        })
      )}
    </svg>
  );
}

export function Logo({
  size = 26,
  className,
  withWordmark = true,
}: {
  size?: number;
  className?: string;
  withWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <LogoMark size={size} />
      {withWordmark ? (
        <span className="font-display text-[0.95rem] font-bold tracking-tight">
          DSA Mentor
          <sup className="ml-0.5 text-[0.5rem] font-normal text-muted-foreground">®</sup>
        </span>
      ) : null}
    </span>
  );
}
