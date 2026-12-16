import { createClient } from "@/utils/supabase/server";
import { getTranslations, getFormatter, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Shield, Search } from "lucide-react";
import type { ComponentProps } from "react";
import { AdminListingCard } from "./admin-listing-card";
import { moderationEnabled } from "@/lib/moderation-server";

type AdminListing = ComponentProps<typeof AdminListingCard>["listing"] & { user_id: string };

export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { status, q } = await searchParams;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    redirect(`/${locale}`);
  }

  const t = await getTranslations("Admin");
  const tMy = await getTranslations("MyListings");
  const format = await getFormatter();

  let query = supabase
    .from("listings")
    .select(
      "id, user_id, title, price, created_at, status, categories(name, name_fr, name_es, name_de), listing_images(storage_path, position), responses(count)"
    )
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  if (q) {
    query = query.ilike("title", `%${q}%`);
  }

  const { data: listings, error } = await query.overrideTypes<AdminListing[], { merge: false }>();
  if (error || !listings) {
    throw new Error("Could not load admin listings");
  }

  const authorIds = [...new Set<string>(listings.map((listing) => listing.user_id))];
  const authorNames = new Map<string, string>();
  const batchSize = 100;
  for (let offset = 0; offset < authorIds.length; offset += batchSize) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", authorIds.slice(offset, offset + batchSize));

    for (const profile of profiles ?? []) {
      if (profile.display_name) authorNames.set(profile.id, profile.display_name);
    }
  }

  const formatPrice = (price: number) =>
    format.number(price / 100, { style: "currency", currency: "EUR" });

  const formatDate = (date: Date) =>
    format.dateTime(date, { day: "numeric", month: "short", year: "numeric" });

  const currentStatus = status || "all";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="h-6 w-6 text-amber-600" />
        <h1 className="text-2xl font-bold text-text-primary">
          {t("pageTitle")}
        </h1>
      </div>

      {moderationEnabled() && (
        <Link prefetch={false} href={`/${locale}/admin/signalements`} className="mb-6 inline-block underline">
          Signalements
        </Link>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form className="relative flex-1" action={`/${locale}/admin`}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-lg border border-border bg-surface pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          {status && status !== "all" && (
            <input type="hidden" name="status" value={status} />
          )}
        </form>

        <div className="flex gap-2">
          {["all", "active", "found"].map((s) => (
            <Link prefetch={false}
              key={s}
              href={`/${locale}/admin?status=${s}${q ? `&q=${q}` : ""}`}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${currentStatus === s
                  ? "bg-primary text-white"
                  : "bg-surface border border-border text-text-secondary hover:bg-background"
                }`}
            >
              {t(`status_${s}`)}
            </Link>
          ))}
        </div>
      </div>

      <p className="text-sm text-text-tertiary mb-4">
        {t("totalListings", { count: listings.length })}
      </p>

      {listings.length === 0 ? (
        <p className="text-text-secondary text-center py-16">
          {t("noListings")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map(({ user_id, ...listing }) => {
            return (
              <AdminListingCard
                key={listing.id}
                listing={listing}
                locale={locale}
                authorName={authorNames.get(user_id) ?? t("unknownAuthor")}
                priceLabel={formatPrice(listing.price)}
                dateLabel={formatDate(new Date(listing.created_at))}
                translations={{
                  edit: tMy("edit"),
                  delete: tMy("delete"),
                  confirmDelete: tMy("confirmDelete"),
                  cancelDelete: tMy("cancelDelete"),
                  deleting: tMy("deleting"),
                  markFound: tMy("markFound"),
                  reopen: tMy("reopen"),
                  found: tMy("found"),
                  author: t("author"),
                  priceTbd: t("priceTbd"),
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
