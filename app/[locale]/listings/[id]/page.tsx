import type { Metadata } from "next";
import { cache, Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { getTranslations, getFormatter, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Truck, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ImageGallery } from "@/components/image-gallery";
import { UserAvatar } from "@/components/user-avatar";
import { ResponseForm } from "@/components/response-form";
import { ResponseCard } from "@/components/response-card";
import { ListingActions } from "@/components/listing-actions";
import { ListingModerateActions } from "@/components/listing-moderate-actions";
import { ListingShare } from "@/components/listing-share";
import { ReportLink } from "@/components/report-link";
import { FavoriteButton } from "@/components/favorite-button";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ResponsesSkeleton } from "@/components/listing-detail-skeleton";
import { SITE_URL } from "@/lib/constants";
import { getListingCatalog } from "@/lib/listing-catalog";
import { isProhibitedListing, isPublicListingStatus } from "@/lib/listing-policy";
import { CITY_SEGMENT, getCategorySlug, getLocalizedCategoryName, slugify } from "@/lib/hubs";
import { localizedUrls } from "@/lib/localized-seo";

const getListingDetail = cache(async (id: string) => {
  const supabase = await createClient();
  const [{ data: listing }, { data: { user } }] = await Promise.all([
    supabase.from("listings")
      .select("*, categories(id, name, name_fr, name_es, name_de), listing_images(storage_path, position)")
      .eq("id", id)
      .single(),
    supabase.auth.getUser(),
  ]);

  if (!listing) return null;
  const isOwner = user?.id === listing.user_id;
  const isAdmin = user?.app_metadata?.role === "admin";
  if (!isOwner && !isAdmin &&
      (!isPublicListingStatus(listing.status) || isProhibitedListing(listing))) return null;

  const catalog = await getListingCatalog();
  const isPublicDetail = catalog?.isPublicDetail(listing) ?? false;
  if (!isPublicDetail && !isOwner && !isAdmin) return null;
  const indexable = catalog?.isDiscoverable(listing) ?? false;
  return { listing, user, isOwner, isAdmin, isPublicDetail, indexable, catalog };
});

const getListingResponses = cache(async (listingId: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from("responses")
    .select("*, profiles:responses_user_id_profiles_fkey(display_name, avatar_path), response_images(storage_path, position)")
    .eq("listing_id", listingId)
    .order("price", { ascending: true });
  return data ?? [];
});

async function ResponsesCount({ listingId }: { listingId: string }) {
  const responses = await getListingResponses(listingId);
  if (responses.length === 0) return null;
  return (
    <span className="ml-1.5 text-text-tertiary font-normal">
      ({responses.length})
    </span>
  );
}

async function ListingResponses({
  listingId,
  locale,
  listingPrice,
  supabaseUrl,
  userId,
  isOwner,
  isAdmin,
}: {
  listingId: string;
  locale: string;
  listingPrice: number;
  supabaseUrl: string;
  userId?: string;
  isOwner: boolean;
  isAdmin: boolean;
}) {
  const [responses, tR, format] = await Promise.all([
    getListingResponses(listingId),
    getTranslations("Responses"),
    getFormatter(),
  ]);

  if (responses.length === 0) {
    return (
      <p className="text-sm text-text-tertiary text-center py-8">
        {tR("noResponses")}
      </p>
    );
  }

  const translations = {
    yourOffer: tR("yourOffer"),
    offeredPrice: tR("offeredPrice"),
    statusPending: tR("statusPending"),
    statusAccepted: tR("statusAccepted"),
    statusRejected: tR("statusRejected"),
  };
  const formatPrice = (price: number) =>
    format.number(price / 100, { style: "currency", currency: "EUR" });
  const formatDate = (dateStr: string) =>
    format.dateTime(new Date(dateStr), { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="space-y-4">
      {responses.map((response) => (
        <ResponseCard
          key={response.id}
          response={response}
          locale={locale}
          listingId={listingId}
          listingPrice={listingPrice}
          formatPrice={formatPrice}
          formatDate={formatDate}
          supabaseUrl={supabaseUrl}
          isOwn={response.user_id === userId}
          isListingOwner={isOwner}
          isAdmin={isAdmin}
          translations={translations}
        />
      ))}
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const detail = await getListingDetail(id);
  if (!detail) notFound();
  if (!detail.indexable) {
    return { robots: { index: false, follow: true }, alternates: null, openGraph: null, twitter: null };
  }

  const { listing } = detail;
  const t = await getTranslations({ locale, namespace: "SEO" });
  const description = t("listingDetailDescription", {
    title: listing.title,
    price: `${(listing.price / 100).toFixed(0)}€`,
    description: (listing.description || "").slice(0, 120),
  });

  return {
    title: listing.title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: `${SITE_URL}/${locale}/listings/${id}`,
      languages: localizedUrls(() => `/listings/${id}`),
    },
    openGraph: {
      title: listing.title,
      description,
      url: `${SITE_URL}/${locale}/listings/${id}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: listing.title,
      description,
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  // Start fetching responses early; the result is streamed via Suspense.
  void getListingResponses(id);

  const [detail, supabase, t, tR, tMy, tHub, format] = await Promise.all([
    getListingDetail(id),
    createClient(),
    getTranslations("ListingDetail"),
    getTranslations("Responses"),
    getTranslations("MyListings"),
    getTranslations("Hub"),
    getFormatter(),
  ]);
  if (!detail) notFound();
  const { listing, user, isOwner, isAdmin, isPublicDetail, indexable, catalog } = detail;
  const category = listing.categories as Parameters<typeof getCategorySlug>[0] | null;
  const categorySlug = category && getCategorySlug(category, locale);
  const citySlug = listing.city && slugify(listing.city);
  const related = catalog?.publicRows.filter((row) =>
    row.category_id === listing.category_id && row.id !== id
  ).slice(0, 3) ?? [];
  const hasCityHub = citySlug && catalog?.publicRows.some((row) => row.city && slugify(row.city) === citySlug);

  const [{ data: author }, { data: favorite }, { data: existingResponse }] = await Promise.all([
    supabase.from("profiles").select("display_name, avatar_path").eq("id", listing.user_id).single(),
    user
      ? supabase.from("favorites").select("id").eq("user_id", user.id).eq("listing_id", id).maybeSingle()
      : { data: null },
    user && !isOwner
      ? supabase.from("responses").select("id").eq("listing_id", id).eq("user_id", user.id).maybeSingle()
      : { data: null },
  ]);

  const authorName = author?.display_name || t("postedBy");
  const authorAvatarUrl = author?.avatar_path
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${author.avatar_path}`
    : null;

  const images = listing.listing_images || [];
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

  const canModerate = isOwner || isAdmin;
  const isFavorited = !!favorite;
  const hasResponded = !!existingResponse;
  const canRespond = !!user && !isOwner && !isAdmin && !hasResponded && indexable;

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-4 py-4 sm:py-6">
      {indexable && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: listing.title,
          description: listing.description || undefined,
          about: { "@type": "Thing", name: listing.title },
        }}
      />}

      <Breadcrumbs
        locale={locale}
        items={[
          { label: t("backToListings"), href: "/listings" },
          { label: listing.title },
        ]}
      />

      <div className="mt-4 md:grid md:grid-cols-5 md:gap-6 lg:gap-8">
        {/* Left column — gallery + responses */}
        <div className="md:col-span-3 mb-6 md:mb-0 space-y-10">
          <ImageGallery
            images={images}
            alt={listing.title}
            supabaseUrl={supabaseUrl}
          />

          <section aria-labelledby="responses-title">
            <h2 id="responses-title" className="text-lg font-semibold text-text-primary mb-6">
              {tR("sectionTitle")}
              <Suspense fallback={null}>
                <ResponsesCount listingId={id} />
              </Suspense>
            </h2>

            {canRespond && (
              <div className="mb-8">
                <ResponseForm locale={locale} listingId={id} listingPrice={listing.price} />
              </div>
            )}

            {user && isOwner && (
              <p className="text-sm text-text-tertiary italic mb-6">
                {tR("ownListing")}
              </p>
            )}

            <Suspense fallback={<ResponsesSkeleton />}>
              <ListingResponses
                listingId={id}
                locale={locale}
                listingPrice={listing.price}
                supabaseUrl={supabaseUrl}
                userId={user?.id}
                isOwner={isOwner}
                isAdmin={!!isAdmin}
              />
            </Suspense>
          </section>
        </div>

        {/* Right column — sticky info card */}
        <div className="md:col-span-2">
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-4 md:sticky md:top-20">
            {category && (
              <Badge variant="secondary">
                {categorySlug && categorySlug !== CITY_SEGMENT && (indexable || related.length > 0) ? (
                  <Link href={`/${locale}/recherche/${categorySlug}`} prefetch={false}>
                    {getLocalizedCategoryName(category, locale)}
                  </Link>
                ) : getLocalizedCategoryName(category, locale)}
              </Badge>
            )}

            {listing.status === "found" && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-3">
                <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                <p className="text-sm font-medium text-green-800">
                  {t("listingFound")}
                </p>
              </div>
            )}

            <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
              {listing.title}
            </h1>

            <div className="flex items-baseline gap-2">
              {listing.price === 0 ? (
                <span className="text-lg font-semibold text-text-secondary">
                  {t("priceTbd")}
                </span>
              ) : (
                <>
                  <span className="text-2xl font-bold text-primary-text">
                    {format.number(listing.price / 100, {
                      style: "currency",
                      currency: "EUR",
                    })}
                  </span>
                  <span className="text-xs text-text-tertiary uppercase tracking-wide">
                    {t("budget")}
                  </span>
                </>
              )}
              <div className="ml-auto">
                <FavoriteButton
                  listingId={id}
                  initialFavorited={isFavorited}
                  isAuthenticated={!!user}
                  locale={locale}
                  variant="detail"
                />
              </div>
            </div>

            <p className="text-sm text-text-tertiary">
              {t("postedOn")}{" "}
              <time dateTime={listing.created_at}>
                {format.dateTime(new Date(listing.created_at), {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </time>
            </p>

            {(listing.city || listing.delivery_available) && (
              <div className="flex flex-wrap items-center gap-2">
                {listing.city && (
                  <span className="inline-flex items-center gap-1 text-sm text-text-secondary">
                    <MapPin className="h-3.5 w-3.5" />
                    {hasCityHub ? (
                      <Link href={`/${locale}/recherche/villes/${citySlug}`} prefetch={false}>{listing.city}</Link>
                    ) : listing.city} {listing.postal_code}
                  </span>
                )}
                {listing.delivery_available && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary-text">
                    <Truck className="h-3 w-3" />
                    {t("deliveryAvailable")}
                  </span>
                )}
              </div>
            )}

            <hr className="border-border" />

            <div>
              <h2 className="text-sm font-semibold text-text-primary mb-2">
                {t("description")}
              </h2>
              {listing.description ? (
                <p className="text-sm text-text-secondary whitespace-pre-line leading-relaxed">
                  {listing.description}
                </p>
              ) : (
                <p className="text-sm text-text-tertiary italic">
                  {t("noDescription")}
                </p>
              )}
            </div>

            {indexable && <ListingShare url={`${SITE_URL}/${locale}/listings/${id}`} />}
            {user && !isOwner && isPublicDetail && (listing.status === "active" || listing.status === "found") && (
              <Suspense fallback={null}>
                <ReportLink locale={locale} type="listing" id={id} />
              </Suspense>
            )}

            <hr className="border-border" />

            <Link
              href={`/${locale}/users/${listing.user_id}`}
              prefetch={false}
              className="flex items-center gap-3 group"
            >
              <UserAvatar
                displayName={authorName}
                avatarUrl={authorAvatarUrl}
                size="md"
              />
              <div>
                <p className="text-sm font-medium text-text-primary group-hover:underline">
                  {authorName}
                </p>
                <p className="text-xs text-text-tertiary">
                  {t("viewProfile")}
                </p>
              </div>
            </Link>

            {canModerate && (
              <>
                <hr className="border-border" />
                <ListingModerateActions
                  locale={locale}
                  listingId={id}
                  isFound={listing.status === "found"}
                  isAdmin={!isOwner && !!isAdmin}
                  translations={{
                    edit: tMy("edit"),
                    delete: tMy("delete"),
                    confirmDelete: tMy("confirmDelete"),
                    cancelDelete: tMy("cancelDelete"),
                    deleting: tMy("deleting"),
                    markFound: tMy("markFound"),
                    reopen: tMy("reopen"),
                    adminBadge: t("adminAction"),
                  }}
                />
              </>
            )}

            {canRespond && (
              <>
                <hr className="border-border" />
                <ListingActions locale={locale} listingId={id} canAcceptPrice={listing.price > 0} />
              </>
            )}

            {!user && indexable && (
              <>
                <hr className="border-border" />
                <Link
                  href={`/${locale}/login?redirectTo=/${locale}/listings/${id}`}
                  prefetch={false}
                  className="block rounded-lg border border-primary/30 bg-primary-light/30 px-4 py-3 text-center hover:bg-primary-light/50 transition-colors"
                >
                  <p className="text-sm font-medium text-primary-text">
                    {tR("loginToOffer")}
                  </p>
                </Link>
              </>
            )}

            {user && hasResponded && (
              <>
                <hr className="border-border" />
                <div className="rounded-lg border border-primary/30 bg-primary-light/30 px-4 py-3 text-center">
                  <p className="text-sm font-medium text-primary-text">
                    {tR("alreadyResponded")}
                  </p>
                </div>
                {related.length > 0 && (
                  <section className="mt-8 space-y-3">
                    <h2 className="text-lg font-semibold">{tHub("similarListings")}</h2>
                    <ul className="space-y-2">
                      {related.map((row) => (
                        <li key={row.id}>
                          <Link className="underline" href={`/${locale}/listings/${row.id}`} prefetch={false}>{row.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
