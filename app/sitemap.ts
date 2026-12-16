import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/constants";
import { CATEGORY_CITY_MIN_LISTINGS, CITY_SEGMENT, getCategorySlug, groupCategoryCityHubs, groupCityHubs } from "@/lib/hubs";
import { guides, guidePath, guidesPath } from "@/lib/guides";
import { getListingCatalog } from "@/lib/listing-catalog";
import { localizedUrls } from "@/lib/localized-seo";

type Locale = (typeof routing.locales)[number];

function localizedEntries(
  path: (locale: Locale) => string,
  lastModified?: Date
): MetadataRoute.Sitemap {
  const languages = localizedUrls(path);
  return routing.locales.map((locale) => ({
    url: `${SITE_URL}/${locale}${path(locale)}`,
    alternates: { languages },
    lastModified,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getListingCatalog();
  const rows = catalog?.publicRows ?? [];
  const cities = groupCityHubs(rows);
  const combinations = groupCategoryCityHubs(rows);
  const categoriesById = new Map(catalog?.categories.map((category) => [category.id, category]));
  const activeCategoryIds = new Set(rows.map((row) => row.category_id));
  const canLinkCategory = (category: NonNullable<typeof catalog>["categories"][number]) =>
    routing.locales.every((locale) => {
      const slug = getCategorySlug(category, locale);
      return slug && slug !== CITY_SEGMENT;
    });

  return [
    ...["", "/listings", "/recherche"].flatMap((path) => localizedEntries(() => path)),
    ...["/fr/mentions-legales", "/fr/cgu", "/fr/confidentialite", "/fr/regles-de-publication", "/fr/vendeurs", "/fr/a-propos", "/fr/contact", "/fr/securite", guidesPath]
      .map((path) => ({ url: `${SITE_URL}${path}` })),
    ...guides.map((guide) => ({
      url: `${SITE_URL}${guidePath(guide.slug)}`,
      lastModified: guide.updatedOn,
    })),
    ...rows.flatMap((row) =>
      localizedEntries(() => `/listings/${row.id}`, new Date(row.updated_at ?? row.created_at))
    ),
    ...(catalog?.categories ?? [])
      .filter((category) => activeCategoryIds.has(category.id) && canLinkCategory(category))
      .flatMap((category) => localizedEntries((locale) => `/recherche/${getCategorySlug(category, locale)}`)),
    ...cities.flatMap((city) => localizedEntries(() => `/recherche/villes/${city.slug}`)),
    ...combinations.flatMap((hub) => {
      const category = categoriesById.get(hub.categoryId);
      if (!category || !canLinkCategory(category) || hub.count < CATEGORY_CITY_MIN_LISTINGS) return [];
      return localizedEntries((locale) => `/recherche/${getCategorySlug(category, locale)}/${hub.citySlug}`);
    }),
  ];
}
