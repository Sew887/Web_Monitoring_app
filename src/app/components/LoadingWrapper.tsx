import { useState, useEffect, type ReactNode } from "react";
import { StatCardSkeleton } from "./ui/Skeleton";

interface LoadingWrapperProps {
  children: ReactNode;
  delay?: number;
}

export const LoadingWrapper = ({ children, delay = 800 }: LoadingWrapperProps) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-muted" />
          <div className="h-5 w-96 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
