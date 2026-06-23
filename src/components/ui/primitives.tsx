import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/* Card */
export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card text-card-foreground shadow-card",
        className
      )}
      {...props}
    />
  );
}

/* Badge with severity variants */
type BadgeVariant = "neutral" | "accent" | "danger" | "warn" | "success";
const badgeVariants: Record<BadgeVariant, string> = {
  neutral: "bg-muted text-muted-foreground",
  accent: "bg-accent/15 text-accent border border-accent/25",
  danger: "bg-danger/15 text-danger border border-danger/25",
  warn: "bg-warn/15 text-warn border border-warn/25",
  success: "bg-success/15 text-success border border-success/25",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  );
}

/* Input */
export const Input = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-xl border border-border bg-input/40 px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent/60",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

/* Textarea */
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-xl border border-border bg-input/40 px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent/60",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

/* Label */
export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-xs font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

/* Native select, styled */
export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-10 w-full appearance-none rounded-xl border border-border bg-input/40 px-3 text-sm outline-none transition-colors focus:border-accent/60",
      "bg-[length:12px] bg-[right_0.75rem_center] bg-no-repeat",
      className
    )}
    style={{
      backgroundImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
    }}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
