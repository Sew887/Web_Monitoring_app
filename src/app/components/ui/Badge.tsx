import { type HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warning" | "destructive" | "outline";
}

export const Badge = ({ className, variant = "default", ...props }: BadgeProps) => {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium transition-all border",
        {
          "bg-primary text-primary-foreground border-transparent": variant === "default",
          "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400": variant === "success",
          "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400": variant === "warning",
          "bg-destructive/10 text-destructive border-destructive/20": variant === "destructive",
          "border-border bg-transparent": variant === "outline",
        },
        className
      )}
      {...props}
    />
  );
};
