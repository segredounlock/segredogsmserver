import { Skeleton } from '@/shared/components/ui/skeleton';

export const ServicesSkeleton = () => (
  <div className="h-screen flex w-full overflow-hidden bg-background">
    <div className="hidden md:flex w-56 flex-col border-r bg-card p-4 gap-3">
      <Skeleton className="h-8 w-32 mb-4" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-full rounded-lg" />
      ))}
    </div>

    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      {/* Mobile header */}
      <div className="md:hidden bg-card border-b p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>

      <div className="flex-1 p-3 md:p-6 space-y-4 overflow-y-auto pb-20 md:pb-6">
        {/* Page title */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>

        {/* Search bar */}
        <Skeleton className="h-10 w-full rounded-lg" />

        {/* Category tabs */}
        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-8 w-20 rounded-full shrink-0" />
          ))}
        </div>

        {/* Service cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="p-4 rounded-xl border border-border/30 space-y-3">
              <div className="flex items-start gap-3">
                <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-8 w-20 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
