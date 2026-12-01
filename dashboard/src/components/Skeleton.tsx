export function DashboardSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8"
      aria-label="Loading dashboard"
    >
      <div className="h-20 animate-pulse rounded-[20px] border border-[#EAE9F2] bg-white motion-reduce:animate-none" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 animate-pulse rounded-[20px] border border-[#EAE9F2] bg-white motion-reduce:animate-none"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-[20px] border border-[#EAE9F2] bg-white motion-reduce:animate-none" />
        <div className="h-72 animate-pulse rounded-[20px] border border-[#EAE9F2] bg-white motion-reduce:animate-none" />
      </div>
    </div>
  );
}
