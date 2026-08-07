import { Skeleton } from "@/components/ui/skeleton";

/** Grid of 4 pulsing cards shown while dashboard analytics load. */
export function DashboardStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-xl border border-border/40 bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-10" />
          </div>
          <Skeleton className="h-8 w-20 mb-2" />
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-10 w-full mt-6" />
          <div className="mt-auto border-t border-border/10 pt-3 mt-5">
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Pulsing "Continue Working" header + project-card placeholders while projects load. */
export function ContinueWorkingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-3 w-28" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col rounded-xl border border-border/40 bg-card p-6 shadow-sm"
          >
            <Skeleton className="h-4 w-16 mb-4" />
            <Skeleton className="h-5 w-3/4 mb-1" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-2 w-full mt-6" />
            <Skeleton className="h-8 w-full mt-4" />
            <div className="flex items-center justify-between mt-5 pt-4 border-t border-border/10">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}