import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { createClient } from "@/utils/supabase/server";
import { HubView, type HubLinkSection } from "@/components/hub-view";
import { SITE_URL } from "@/lib/constants";
import { localizedUrls, pageSuffix, parseHubPage } from "@/lib/localized-seo";
import {
  HUB_PAGE_SIZE,
  CITY_SEGMENT,
  fetchCategories,
  resolveCategoryBySlug,
  getCategorySlug,
  getHubRows,
  getLocalizedCategoryName,
  queryHubListings,
  getCityHubs,
  getCategoryCityHubs,
} from "@/lib/hubs";

type Params = Promise<{ locale: string; category: string }>;
type Search = Promise<{ page?: string }>;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}): Promise<Metadata> {
  const { locale, category: slug } = await params;
  if (slug === CITY_SEGMENT) return {};

  const supabase = await createClient();
  const category = await resolveCategoryBySlug(supabase, slug, locale);
  if (!category) return {};

  const t = await getTranslations({ locale, namespace: "SEO" });
  const name = getLocalizedCategoryName(category, locale);
  const page = parseHubPage((await searchParams).page);
  const suffix = pageSuffix(page);
  const rows = await getHubRows({ categoryId: category.id });
  const indexable = rows.length > (page - 1) * HUB_PAGE_SIZE;

  const title = t("categoryHubTitle", { category: name });
  const description = t("categoryHubDescription", { category: name });

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/recherche/${slug}${suffix}`,
      ...(indexable && { languages: localizedUrls((l) => `/recherche/${getCategorySlug(category, l)}${suffix}`) }),
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${locale}/recherche/${slug}${suffix}`,
      type: "website",
    },
    robots: indexable ? undefined : { index: false, follow: true },
  };
}

export default async function CategoryHubPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale, category: slug } = await params;
  const { page } = await searchParams;
  setRequestLocale(locale);

  if (slug === CITY_SEGMENT) notFound();

  const supabase = await createClient();
  const category = await resolveCategoryBySlug(supabase, slug, locale);
  if (!category) notFound();

  const currentPage = parseHubPage(page);
  const name = getLocalizedCategoryName(category, locale);

  const { listings, count } = await queryHubListings(supabase, {
    categoryId: category.id,
    page: currentPage,
  });
  const totalPages = Math.max(1, Math.ceil(count / HUB_PAGE_SIZE));
  if (currentPage > totalPages) notFound();

  const t = await getTranslations("Hub");

  const [categories, cityHubs, catCityHubs] = await Promise.all([
    fetchCategories(supabase),
    getCityHubs(),
    getCategoryCityHubs(),
  ]);

  const otherCategories = categories
    .filter((c) => c.id !== category.id)
    .slice(0, 12)
    .map((c) => ({
      label: getLocalizedCategoryName(c, locale),
      href: `/${locale}/recherche/${getCategorySlug(c, locale)}`,
    }));

  const categoryInCities = catCityHubs
    .filter((h) => h.categoryId === category.id)
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)
    .map((h) => ({
      label: `${name} · ${h.cityName}`,
      href: `/${locale}/recherche/${slug}/${h.citySlug}`,
    }));

  const popularCities = cityHubs.slice(0, 12).map((c) => ({
    label: c.name,
    href: `/${locale}/recherche/villes/${c.slug}`,
  }));

  const relatedSections: HubLinkSection[] = [
    { title: t("otherCategoriesTitle"), links: otherCategories },
    { title: t("categoryInCitiesTitle", { category: name }), links: categoryInCities },
    { title: t("popularCitiesTitle"), links: popularCities },
  ];

  const faq = [
    {
      question: t("categoryFaqQ1", { category: name }),
      answer: t("categoryFaqA1", { category: name }),
    },
    { question: t("faqQ2"), answer: t("faqA2") },
  ];

  return (
    <HubView
      locale={locale}
      breadcrumbItems={[
        { label: "VendsMoi", href: "" },
        { label: t("breadcrumbSearch"), href: "/recherche" },
        { label: name },
      ]}
      heading={t("categoryHeading", { category: name })}
      intro={t("categoryIntro", { count, category: name })}
      sellerCta={t("categorySeller", { category: name })}
      listings={listings}
      totalCount={count}
      currentPage={currentPage}
      totalPages={totalPages}
      basePath={`/recherche/${slug}`}
      emptyText={t("categoryEmpty", { category: name })}
      relatedSections={relatedSections}
      faq={faq}
    />
  );
}
