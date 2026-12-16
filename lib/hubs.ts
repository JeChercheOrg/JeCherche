import type { SupabaseClient } from "@supabase/supabase-js";
import { getListingCatalog, fetchListingCards } from "@/lib/listing-catalog";
import type { CatalogListing, ModerationCategory } from "@/lib/listing-policy";

/**
 * Shared building blocks for the programmatic SEO "hub" pages
 * (category, city and category x city landing pages under /recherche).
 *
 * These helpers are read-only: they never mutate Supabase. Category slugs are
 * derived from the localized category names (no DB column is required), so the
 * database schema stays untouched.
 */

export const HUB_PAGE_SIZE = 24;
export const CATEGORY_CITY_MIN_LISTINGS = 3;

// Static path segment that disambiguates city hubs from category hubs.
// `/recherche/villes/[city]` (static "villes" wins) vs `/recherche/[category]`.
export const CITY_SEGMENT = "villes";

export type CategoryRow = ModerationCategory;

export type HubListing = {
  id: string;
  title: string;
  price: number;
  created_at: string;
  city?: string | null;
  postal_code?: string | null;
  status?: string;
  listing_images?: { storage_path: string; position: number }[];
  categories?: {
    name: string;
    name_fr: string | null;
    name_es: string | null;
    name_de: string | null;
  } | null;
  responses?: { count: number }[];
};

export type CityHub = { slug: string; name: string; count: number };

/** Turn any label into a URL-safe, accent-free, lowercase slug. */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getLocalizedCategoryName(
  category: CategoryRow,
  locale: string
): string {
  if (locale === "fr" && category.name_fr) return category.name_fr;
  if (locale === "es" && category.name_es) return category.name_es;
  if (locale === "de" && category.name_de) return category.name_de;
  return category.name;
}

export function getCategorySlug(category: CategoryRow, locale: string): string {
  return slugify(getLocalizedCategoryName(category, locale));
}

export async function fetchCategories(
  supabase: SupabaseClient
): Promise<CategoryRow[]> {
  const { data } = await supabase
    .from("categories")
    .select("id, name, name_fr, name_es, name_de")
    .order("name");
  return (data ?? []) as CategoryRow[];
}

export async function resolveCategoryBySlug(
  supabase: SupabaseClient,
  slug: string,
  locale: string
): Promise<CategoryRow | null> {
  const categories = await fetchCategories(supabase);
  return categories.find((c) => getCategorySlug(c, locale) === slug) ?? null;
}

/**
 * Distinct cities that currently have at least one active listing, grouped by
 * slug. The canonical display name is the most frequent raw spelling.
 */
export function groupCityHubs(rows: CatalogListing[]): CityHub[] {
  const groups = new Map<
    string,
    { count: number; spellings: Map<string, number> }
  >();

  for (const row of rows) {
    const raw = row.city?.trim();
    if (!raw) continue;
    const slug = slugify(raw);
    if (!slug) continue;
    const group = groups.get(slug) ?? { count: 0, spellings: new Map() };
    group.count += 1;
    group.spellings.set(raw, (group.spellings.get(raw) ?? 0) + 1);
    groups.set(slug, group);
  }

  const hubs: CityHub[] = [];
  for (const [slug, group] of groups) {
    let name = slug;
    let best = -1;
    for (const [spelling, freq] of group.spellings) {
      if (freq > best) {
        best = freq;
        name = spelling;
      }
    }
    hubs.push({ slug, name, count: group.count });
  }

  hubs.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  return hubs;
}

export async function getCityHubs() {
  const catalog = await getListingCatalog();
  return groupCityHubs(catalog?.publicRows ?? []);
}

export async function resolveCityBySlug(slug: string): Promise<CityHub | null> {
  const hubs = await getCityHubs();
  return hubs.find((h) => h.slug === slug) ?? null;
}

export type HubListingQuery = {
  categoryId?: string;
  citySlug?: string;
  page: number;
};

export async function getHubRows({ categoryId, citySlug }: Omit<HubListingQuery, "page">) {
  const catalog = await getListingCatalog();
  return (catalog?.publicRows ?? []).filter((row) =>
    (!categoryId || row.category_id === categoryId) &&
    (!citySlug || (row.city && slugify(row.city) === citySlug))
  );
}

export async function queryHubListings(
  supabase: SupabaseClient,
  { page, ...filters }: HubListingQuery
): Promise<{ listings: HubListing[]; count: number }> {
  const from = (page - 1) * HUB_PAGE_SIZE;
  const rows = await getHubRows(filters);
  const listings = await fetchListingCards(supabase, rows.slice(from, from + HUB_PAGE_SIZE).map((row) => row.id));
  return { listings, count: rows.length };
}

/** Distinct (category, city) pairs that currently have active listings. */
export function groupCategoryCityHubs(rows: CatalogListing[]) {
  const groups = new Map<
    string,
    { categoryId: string; citySlug: string; spellings: Map<string, number>; count: number }
  >();

  for (const row of rows) {
    const raw = row.city?.trim();
    const categoryId = row.category_id;
    if (!raw || !categoryId) continue;
    const citySlug = slugify(raw);
    if (!citySlug) continue;
    const key = `${categoryId}::${citySlug}`;
    const group =
      groups.get(key) ?? { categoryId, citySlug, spellings: new Map(), count: 0 };
    group.count += 1;
    group.spellings.set(raw, (group.spellings.get(raw) ?? 0) + 1);
    groups.set(key, group);
  }

  return [...groups.values()].map((group) => {
    let cityName = group.citySlug;
    let best = -1;
    for (const [spelling, freq] of group.spellings) {
      if (freq > best) {
        best = freq;
        cityName = spelling;
      }
    }
    return {
      categoryId: group.categoryId,
      citySlug: group.citySlug,
      cityName,
      count: group.count,
    };
  });
}

export async function getCategoryCityHubs() {
  const catalog = await getListingCatalog();
  return groupCategoryCityHubs(catalog?.publicRows ?? []);
}
