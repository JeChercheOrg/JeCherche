import type { Metadata } from "next";
import { cache, Suspense } from "react";
import { fetchListingCards, getListingCatalog } from "@/lib/listing-catalog";
import { createClient } from "@/utils/supabase/server";
import { getTranslations, getFormatter, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { UserAvatar } from "@/components/user-avatar";
import { ListingCard } from "@/components/listing-card";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ReportLink } from "@/components/report-link";
import { SITE_URL } from "@/lib/constants";
import { routing } from "@/i18n/routing";
import { getFavoriteIds } from "@/app/actions/favorites";

const getPublicProfile = cache(async (id: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("display_name, avatar_path, created_at")
    .eq("id", id)
    .single();
  return data;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const [profile, t, tP] = await Promise.all([
    getPublicProfile(id),
    getTranslations({ locale, namespace: "SEO" }),
    getTranslations({ locale, namespace: "PublicProfile" }),
  ]);

  const name = profile?.display_name || tP("anonymousUser");
  const title = t("profileTitle", { name });
  const description = t("profileDescription", { name });

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/users/${id}`,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `${SITE_URL}/${l}/users/${id}`])
      ),
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${locale}/users/${id}`,
      type: "profile",
    },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const [profile, { data: { user } }, t, format] = await Promise.all([
    getPublicProfile(id),
    createClient().then(supabase => supabase.auth.getUser()),
    getTranslations("PublicProfile"),
    getFormatter(),
  ]);

  if (!profile) {
    notFound();
  }

  const displayName = profile.display_name || t("anonymousUser");
  const avatarUrl = profile.avatar_path
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${profile.avatar_path}`
    : null;

  const memberSinceDate = format.dateTime(new Date(profile.created_at), {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: displayName,
            url: `${SITE_URL}/${locale}/users/${id}`,
            ...(avatarUrl && { image: avatarUrl }),
          },
        }}
      />

      <Breadcrumbs
        locale={locale}
        items={[
          { label: "VendsMoi", href: "" },
          { label: displayName },
        ]}
      />

      <div className="flex items-center gap-5 mb-8 mt-4">
        <UserAvatar
          displayName={displayName}
          avatarUrl={avatarUrl}
          size="lg"
        />
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {displayName}
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            {t("memberSince", { date: memberSinceDate })}
          </p>
          {user && user.id !== id.toLowerCase() && (
            <Suspense fallback={null}>
              <ReportLink locale={locale} type="profile" id={id} />
            </Suspense>
          )}
        </div>
      </div>

      <Suspense fallback={
        <div aria-busy="true">
          <h2 className="text-lg font-semibold text-text-primary mb-4">{t("listings")}</h2>
          <div aria-hidden="true" className="h-1 w-24 rounded bg-border motion-safe:animate-pulse" />
        </div>
      }>
        <ProfileListings id={id} locale={locale} isAuthenticated={!!user} />
      </Suspense>
    </div>
  );
}

async function ProfileListings({
  id, locale, isAuthenticated,
}: {
  id: string;
  locale: string;
  isAuthenticated: boolean;
}) {
  const [catalog, supabase, t, tListings, format] = await Promise.all([
    getListingCatalog(),
    createClient(),
    getTranslations("PublicProfile"),
    getTranslations("Listings"),
    getFormatter(),
  ]);
  const listings = await fetchListingCards(supabase,
    catalog?.publicRows.filter((row) => row.user_id === id).map((row) => row.id) ?? []);
  const favoritedIds = isAuthenticated ? await getFavoriteIds(listings.map((listing) => listing.id)) : [];
  const formatPrice = (price: number) =>
    format.number(price / 100, { style: "currency", currency: "EUR" });
  const formatDate = (date: Date) =>
    format.dateTime(date, { day: "numeric", month: "short" });

  return (
    <>
      <h2 className="text-lg font-semibold text-text-primary mb-4">
        {t("listings")}
        {listings.length > 0 && (
          <span className="ml-1.5 text-text-tertiary font-normal">({listings.length})</span>
        )}
      </h2>

      {listings.length === 0 ? (
        <p className="text-text-secondary text-center py-16">
          {t("noListings")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              locale={locale}
              formatPrice={formatPrice}
              formatDate={formatDate}
              foundLabel={t("found")}
              priceTbdLabel={tListings("priceTbd")}
              isFavorited={favoritedIds.includes(listing.id)}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>
      )}
    </>
  );
}
