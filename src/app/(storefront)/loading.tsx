/** Instant skeleton while a storefront route loads — keeps navigation feeling smooth. */
export default function StorefrontLoading() {
  return (
    <main className="container-custom py-12" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-64 animate-pulse rounded-xl bg-neutral-200" />
      <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-lg bg-neutral-100" />
      <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-neutral-100 bg-white">
            <div className="aspect-[4/5] animate-pulse bg-neutral-100" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-200" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-neutral-100" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
