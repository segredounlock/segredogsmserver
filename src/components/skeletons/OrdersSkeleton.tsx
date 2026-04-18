import { Skeleton } from '@/shared/components/ui/skeleton';

export const OrdersSkeleton = () => (
  <div className="h-screen flex w-full overflow-hidden bg-background">
    <div className="hidden md:flex w-56 flex-col border-r bg-card p-4 gap-3">
      <Skeleton className="h-8 w-32 mb-4" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-full rounded-lg" />
      ))}
    </div>

    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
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
        {/* Title + filter */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>

        {/* Status tabs */}
        <div className="flex gap-2">
          {['Todos', 'Pendente', 'Processando', 'Concluído'].map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-full" />
          ))}
        </div>

        {/* Order list */}
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border/30">
              <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <div className="text-right space-y-1">
                <Skeleton className="h-5 w-20 rounded-full ml-auto" />
                <Skeleton className="h-3 w-14 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
