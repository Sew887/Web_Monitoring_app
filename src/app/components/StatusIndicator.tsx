import { cn } from "../lib/utils";

interface StatusIndicatorProps {
  status: "up" | "down" | "degraded";
  size?: "sm" | "md" | "lg";
  showPulse?: boolean;
}

export const StatusIndicator = ({ status, size = "md", showPulse = true }: StatusIndicatorProps) => {
  const sizeClasses = {
    sm: "h-2 w-2",
    md: "h-3 w-3",
    lg: "h-4 w-4",
  };

  const colorClasses = {
    up: "bg-emerald-500",
    degraded: "bg-amber-500",
    down: "bg-red-500",
  };

  return (
    <div className="relative flex items-center justify-center">
      <div className={cn("rounded-full", sizeClasses[size], colorClasses[status])} />
      {showPulse && status === "up" && (
        <div
          className={cn(
            "absolute rounded-full bg-emerald-500 opacity-75 animate-ping",
            sizeClasses[size]
          )}
        />
      )}
      {showPulse && status === "degraded" && (
        <div
          className={cn(
            "absolute rounded-full bg-amber-500 opacity-75 animate-ping",
            sizeClasses[size]
          )}
        />
      )}
      {showPulse && status === "down" && (
        <div
          className={cn(
            "absolute rounded-full bg-red-500 opacity-75 animate-ping",
            sizeClasses[size]
          )}
        />
      )}
    </div>
  );
};
