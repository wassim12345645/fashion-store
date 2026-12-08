/** Instant skeleton while the admin dashboard loads. */
export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-8" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-72 rounded-xl bg-neutral-200" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl border border-neutral-200/80 bg-white p-6">
            <div className="h-8 w-8 rounded-lg bg-neutral-100" />
            <div className="mt-4 h-3 w-1/2 rounded bg-neutral-200" />
            <div className="mt-2 h-6 w-2/3 rounded bg-neutral-100" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="h-80 rounded-2xl border border-neutral-200/80 bg-white lg:col-span-2" />
        <div className="h-80 rounded-2xl border border-neutral-200/80 bg-white" />
      </div>
    </div>
  );
}
