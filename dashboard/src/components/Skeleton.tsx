export function DashboardSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 bg-white px-4 py-8 sm:px-6 lg:px-8"
      aria-label="Loading dashboard"
    >
      <div className="h-20 animate-pulse rounded-xl border border-[#E5EAF2] bg-white motion-reduce:animate-none" />
      <div className="h-32 animate-pulse rounded-xl border border-[#E5EAF2] bg-white motion-reduce:animate-none" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl border border-[#E5EAF2] bg-white motion-reduce:animate-none" />
        <div className="h-80 animate-pulse rounded-xl border border-[#E5EAF2] bg-white motion-reduce:animate-none" />
      </div>
    </div>
  );
}
