import { cn } from "@core/lib/cn";
import * as React from "react";

export type BadgeVariant =
  | "default"
  | "secondary"
  | "outline"
  | "verified"
  | "warning"
  | "destructive";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "border-transparent bg-primary text-primary-foreground",
  secondary: "border-transparent bg-secondary text-secondary-foreground",
  outline: "border-border bg-transparent text-foreground",
  verified: "border-[var(--status-ok)] bg-transparent text-[var(--status-ok)]",
  warning:
    "border-[var(--status-warn)] bg-transparent text-[var(--status-warn)]",
  destructive:
    "border-[var(--status-alert)] bg-transparent text-[var(--status-alert)]",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-[var(--radius-stamp)] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.08em]",
          variantClasses[variant],
          className,
        )}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";
