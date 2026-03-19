export function RequestCardSkeleton() {
  return (
    <div className="bg-card rounded-lg p-4 border border-border animate-pulse">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-16 h-5 bg-muted rounded-full" />
            <div className="w-20 h-3 bg-muted rounded" />
          </div>
          <div className="w-3/4 h-5 bg-muted rounded mb-2" />
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <div className="w-full h-3 bg-muted rounded" />
        <div className="w-4/5 h-3 bg-muted rounded" />
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="w-16 h-3 bg-muted rounded" />
        <div className="w-16 h-3 bg-muted rounded" />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-muted" />
          <div className="space-y-1">
            <div className="w-20 h-3 bg-muted rounded" />
            <div className="w-12 h-3 bg-muted rounded" />
          </div>
        </div>
        <div className="text-right">
          <div className="w-20 h-3 bg-muted rounded mb-1 ml-auto" />
          <div className="w-24 h-5 bg-muted rounded ml-auto" />
        </div>
      </div>
    </div>
  );
}
