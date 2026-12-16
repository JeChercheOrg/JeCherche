import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { fetchListingCards, getListingCatalog } from "@/lib/listing-catalog";
import { createClient } from "@/utils/supabase/server";
import { getTranslations, getFormatter, setRequestLocale } from "next-intl/server";
import { HeroSection } from "@/components/hero-section";
import { BuyerSellerHero, BuyerSellerPaths, HomeBenefitsAndFaq } from "@/components/home/home-conversion";
import { ListingCard } from "@/components/listing-card";
import { ListingGridSkeleton } from "@/components/listing-card-skeleton";
import { JsonLd } from "@/components/json-ld";
import { ArrowRight, Search, MessageSquare, CheckCircle } from "lucide-react";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { localizedUrls } from "@/lib/localized-seo";
import { getFavoriteIds } from "@/app/actions/favorites";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SEO" });
  return {
    title: t("homeTitle"),
    description: t("homeDescription"),
    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: localizedUrls(() => ""),
    },
    openGraph: {
      title: t("homeTitle"),
      description: t("homeDescription"),
      url: `${SITE_URL}/${locale}`,
      type: "website",
    },
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tH, tSeo, supabase] = await Promise.all([
    getTranslations("HomePage"),
    getTranslations("HowItWorks"),
    getTranslations("SEO"),
    createClient(),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isFrenchHome = locale === "fr";
  const publicationHref = `/${locale}/listings/create`;
  const publishHref = user
    ? publicationHref
    : `/${locale}/login?redirectTo=${encodeURIComponent(publicationHref)}`;

  const steps = [
    { icon: Search, title: tH("step1Title"), description: tH("step1Description") },
    { icon: MessageSquare, title: tH("step2Title"), description: tH("step2Description") },
    { icon: CheckCircle, title: tH("step3Title"), description: tH("step3Description") },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${SITE_URL}/${locale}`,
          description: tSeo("homeDescription"),
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_URL}/${locale}/listings?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />

      {isFrenchHome ? (
        <BuyerSellerHero locale={locale} authenticated={!!user} publishHref={publishHref} />
      ) : (
        <HeroSection
          locale={locale}
          translations={{
            title: t("heroTitle"),
            subtitle: t("heroSubtitle"),
            cta: t("heroCta"),
            viewAll: t("viewAll"),
          }}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 py-6">
        <section aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="text-lg font-semibold text-text-primary mb-6 text-center">
            {tH("title")}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-12">
            {steps.map((step, index) => (
              <div key={index} className="text-center p-4">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <step.icon className={`h-6 w-6 ${isFrenchHome ? "text-text-primary" : "text-primary"}`} aria-hidden />
                </div>
                <h3 className="font-medium text-text-primary mb-1">{step.title}</h3>
                <p className="text-sm text-text-secondary">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {isFrenchHome && <BuyerSellerPaths locale={locale} publishHref={publishHref} />}

        <section aria-labelledby="latest-listings">
          <div className="flex items-center justify-between mb-4">
            <h2 id="latest-listings" className="text-lg font-semibold text-text-primary">
              {t("title")}
            </h2>
            <Link prefetch={false}
              href={`/${locale}/listings`}
              className={`inline-flex items-center gap-1 text-sm font-medium hover:underline ${isFrenchHome ? "text-text-primary underline" : "text-primary-text"}`}
            >
              {t("viewAll")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <Suspense
            fallback={<ListingGridSkeleton count={6} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" />}
          >
            <LatestListings locale={locale} isAuthenticated={!!user} noListingsLabel={t("noListings")} />
          </Suspense>
        </section>

        {isFrenchHome && <HomeBenefitsAndFaq locale={locale} publishHref={publishHref} />}
      </div>
    </>
  );
}

async function LatestListings({
  locale,
  isAuthenticated,
  noListingsLabel,
}: {
  locale: string;
  isAuthenticated: boolean;
  noListingsLabel: string;
}) {
  const [tListings, format, supabase, catalog] = await Promise.all([
    getTranslations("Listings"),
    getFormatter(),
    createClient(),
    getListingCatalog(),
  ]);
  const listings = await fetchListingCards(supabase,
    catalog?.publicRows.slice(0, 6).map((row) => row.id) ?? []);
  const listingIds = listings?.map((l) => l.id) ?? [];
  const favoritedIds = isAuthenticated ? await getFavoriteIds(listingIds) : [];

  const formatPrice = (price: number) =>
    format.number(price / 100, { style: "currency", currency: "EUR" });

  const formatDate = (date: Date) =>
    format.dateTime(date, { day: "numeric", month: "short" });

  if (!listings || listings.length === 0) {
    return (
      <p className="text-text-secondary text-center py-16">
        {noListingsLabel}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          locale={locale}
          formatPrice={formatPrice}
          formatDate={formatDate}
          priceTbdLabel={tListings("priceTbd")}
          isFavorited={favoritedIds.includes(listing.id)}
          isAuthenticated={isAuthenticated}
        />
      ))}
    </div>
  );
}
