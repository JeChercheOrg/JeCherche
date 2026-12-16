const block = "rounded bg-border motion-safe:animate-pulse";

export function ResponsesSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="space-y-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-xl border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-border motion-safe:animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className={`h-4 w-1/3 ${block}`} />
              <div className={`h-3 w-1/4 ${block}`} />
            </div>
            <div className={`h-6 w-16 ${block}`} />
          </div>
          <div className={`h-3 w-full ${block}`} />
          <div className={`h-3 w-2/3 ${block}`} />
        </div>
      ))}
    </div>
  );
}

export function ListingDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className="mx-auto max-w-7xl px-3 sm:px-4 py-4 sm:py-6"
    >
      <div className={`h-4 w-48 ${block}`} />

      <div className="mt-4 md:grid md:grid-cols-5 md:gap-6 lg:gap-8">
        <div className="md:col-span-3 mb-6 md:mb-0 space-y-10">
          <div className="aspect-[4/3] rounded-xl bg-background motion-safe:animate-pulse" />
          <div className="space-y-6">
            <div className={`h-6 w-40 ${block}`} />
            <ResponsesSkeleton />
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-4">
            <div className={`h-5 w-24 rounded-full ${block}`} />
            <div className={`h-7 w-4/5 ${block}`} />
            <div className={`h-8 w-28 ${block}`} />
            <div className={`h-4 w-40 ${block}`} />
            <div className={`h-4 w-32 ${block}`} />
            <hr className="border-border" />
            <div className={`h-4 w-24 ${block}`} />
            <div className="space-y-2">
              <div className={`h-3 w-full ${block}`} />
              <div className={`h-3 w-full ${block}`} />
              <div className={`h-3 w-3/4 ${block}`} />
            </div>
            <hr className="border-border" />
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-border motion-safe:animate-pulse" />
              <div className="space-y-2">
                <div className={`h-4 w-28 ${block}`} />
                <div className={`h-3 w-20 ${block}`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
