export function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading weather forecast">
      {/* Current Weather + Metrics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 h-52 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-6 w-44 bg-slate-200 rounded" />
            <div className="h-3.5 w-64 bg-slate-100 rounded" />
          </div>
          <div className="flex items-end justify-between">
            <div className="h-14 w-32 bg-slate-200 rounded" />
            <div className="h-12 w-12 bg-slate-100 rounded-lg" />
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-xl p-5 h-52 flex flex-col justify-between"
            >
              <div className="h-4 w-20 bg-slate-100 rounded" />
              <div className="h-8 w-24 bg-slate-200 rounded" />
              <div className="h-3.5 w-28 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Planning Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-xl p-5 h-44 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 bg-slate-100 rounded-lg" />
              <div className="h-4 w-24 bg-slate-100 rounded" />
            </div>
            <div className="space-y-2">
              <div className="h-5 w-40 bg-slate-200 rounded" />
              <div className="h-3.5 w-full bg-slate-100 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Temperature Trend Chart Skeleton */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 h-80 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="h-5 w-44 bg-slate-200 rounded" />
          <div className="h-8 w-52 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-52 w-full bg-slate-100 rounded-lg" />
      </div>

      {/* 7-Day Forecast Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-xl p-4 h-48 flex flex-col justify-between"
          >
            <div className="h-4 w-16 bg-slate-200 rounded" />
            <div className="h-7 w-7 bg-slate-100 rounded" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-slate-200 rounded" />
              <div className="h-1.5 w-full bg-slate-100 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
