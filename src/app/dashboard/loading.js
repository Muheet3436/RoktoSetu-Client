export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8" aria-label="Loading dashboard">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-[#DCE3EA]" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#E9EEF4]" />)}
      </div>
      <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[#E9EEF4]" />
    </div>
  );
}
