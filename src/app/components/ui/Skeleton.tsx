import { cn } from "../../lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Skeleton = ({ className, ...props }: SkeletonProps) => {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
};

export const MonitorCardSkeleton = () => {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-start justify-between">
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
      <Skeleton className="mb-2 h-6 w-3/4" />
      <Skeleton className="mb-4 h-4 w-full" />
      <div className="mb-4 grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-3">
        <div>
          <Skeleton className="mb-1 h-3 w-16" />
          <Skeleton className="h-4 w-12" />
        </div>
        <div>
          <Skeleton className="mb-1 h-3 w-16" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
};

export const StatCardSkeleton = () => {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center justify-between pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-4 rounded" />
      </div>
      <Skeleton className="mb-1 h-8 w-16" />
      <Skeleton className="h-3 w-32" />
    </div>
  );
};
