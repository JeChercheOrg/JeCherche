import Link from "next/link";

export function ErrorNavigation({
  locale,
  backHome,
  search,
}: {
  locale: string;
  backHome: string;
  search: string;
}) {
  return (
    <div className="mt-6 flex w-full max-w-sm flex-col items-center gap-4">
      <form method="get" action={`/${locale}/listings`} className="flex w-full gap-2">
        <input
          type="search"
          name="q"
          aria-label={search}
          placeholder={search}
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-text">
          <span aria-hidden="true">→</span>
          <span className="sr-only">{search}</span>
        </button>
      </form>
      <Link prefetch={false} href={`/${locale}`} className="text-sm text-text-primary underline">
        {backHome}
      </Link>
    </div>
  );
}
