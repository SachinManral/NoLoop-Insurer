export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-slate-200/70 rounded-xl ${className}`}
      aria-hidden="true"
    />
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
      <Skeleton className="w-10 h-10 rounded-xl mb-3" />
      <Skeleton className="w-16 h-8 rounded-lg mb-2" />
      <Skeleton className="w-24 h-4 rounded-md" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
      <div className="p-4 border-b border-slate-100 bg-[#F8FAFF] flex items-center justify-between">
        <Skeleton className="w-32 h-4" />
        <Skeleton className="w-20 h-4" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <Skeleton className="w-1/3 h-4" />
            <Skeleton className="w-1/4 h-4" />
            <Skeleton className="w-1/6 h-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
