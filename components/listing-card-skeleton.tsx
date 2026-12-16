function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="aspect-[4/3] bg-background motion-safe:animate-pulse" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="h-5 w-20 rounded bg-border motion-safe:animate-pulse" />
        <div className="h-4 w-3/4 rounded bg-border motion-safe:animate-pulse" />
        <div className="h-3 w-1/2 rounded bg-border motion-safe:animate-pulse" />
        <div className="mt-auto h-3 w-12 rounded bg-border motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count, className }: { count: number; className: string }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className={className}>
      {Array.from({ length: count }, (_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  );
}
