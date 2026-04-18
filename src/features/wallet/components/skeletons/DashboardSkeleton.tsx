import { Skeleton } from '@/shared/components/ui/skeleton';

export const DashboardSkeleton = () => (
  <div className="h-screen flex w-full overflow-hidden bg-background">
    {/* Sidebar — desktop */}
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
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <Skeleton className="h-5 w-full mt-3 rounded" />
      </div>

      {/* Desktop header */}
      <div className="hidden md:flex h-11 border-b items-center px-4 gap-2">
        <Skeleton className="h-5 flex-1" />
        <Skeleton className="h-7 w-7 rounded" />
        <Skeleton className="h-7 w-7 rounded" />
        <Skeleton className="h-7 w-7 rounded-full" />
      </div>

      {/* Content */}
      <div className="flex-1 p-3 md:p-6 space-y-4 overflow-y-auto pb-20 md:pb-6">
        {/* Banner */}
        <Skeleton className="h-28 w-full rounded-xl" />

        {/* Greeting */}
        <div className="space-y-1">
          <Skeleton className="h-5 w-48" />
        </div>

        {/* Balance card */}
        <Skeleton className="h-24 w-full rounded-xl" />

        {/* 2-col cards */}
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>

        {/* 3-col stats */}
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex flex-col items-center gap-2 p-4">
              <Skeleton className="h-12 w-12 rounded-xl" />
              <Skeleton className="h-5 w-10" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))}
        </div>

        {/* Quick actions 2x2 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex flex-col items-center gap-3 p-6">
              <Skeleton className="h-16 w-16 rounded-2xl" />
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>

        {/* Chart + orders */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-5 w-32 mb-3" />
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center gap-3 py-2">
                <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);
