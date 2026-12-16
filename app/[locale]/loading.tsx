export default function Loading() {
  return (
    <div aria-busy="true" className="h-1 overflow-hidden bg-border">
      <div aria-hidden="true" className="mx-auto h-full w-1/3 rounded-full bg-primary motion-safe:animate-pulse" />
    </div>
  );
}
