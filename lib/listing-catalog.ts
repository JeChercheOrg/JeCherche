import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import { createListingPolicy, type CatalogListing, type ModerationCategory } from "@/lib/listing-policy";

const BATCH_SIZE = 500;
const CATALOG_SELECT = "id, title, description, category_id, status, created_at, updated_at, city, user_id";
export const LISTING_CARD_SELECT =
  "*, categories(name, name_fr, name_es, name_de), listing_images(storage_path, position), responses(count)";

type ListingCardRow = CatalogListing & {
  price: number;
  postal_code: string | null;
  categories: Omit<ModerationCategory, "id"> | null;
  listing_images: { storage_path: string; position: number }[];
  responses: { count: number }[];
};

export const getListingCatalog = cache(async () => {
  const supabase = await createClient();
  const [categories, rows] = await Promise.all([
    readBatches<ModerationCategory>((cursor) => {
      const query = supabase.from("categories").select("id, name, name_fr, name_es, name_de",
        cursor === undefined ? { count: "exact" } : undefined)
        .order("id").limit(BATCH_SIZE);
      return cursor ? query.gt("id", cursor) : query;
    }),
    readBatches<CatalogListing>((cursor) => {
      const query = supabase.from("listings").select(CATALOG_SELECT,
        cursor === undefined ? { count: "exact" } : undefined).order("id").limit(BATCH_SIZE);
      return cursor ? query.gt("id", cursor) : query;
    }),
  ]);
  if (!rows || !categories) return null;

  const policy = createListingPolicy(rows, categories, Date.now());
  let publicRows: CatalogListing[] | undefined;
  return {
    ...policy,
    rows,
    categories,
    get publicRows() {
      return publicRows ??= rows.filter((row) => policy.isDiscoverable(row)).sort(
        (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || a.id.localeCompare(b.id)
      );
    },
  };
});

async function readBatches<T extends { id: string }>(
  query: (cursor: string | undefined) => PromiseLike<{ data: T[] | null; error: unknown; count: number | null }>
) {
  const rows: T[] = [];
  let cursor: string | undefined;
  while (true) {
    const { data, error, count } = await query(cursor);
    if (error || !data) return null;
    if (!data.length) return rows;
    rows.push(...data);
    // The exact count is from this first page, so this is safe even if PostgREST caps it below BATCH_SIZE.
    if (cursor === undefined && count === rows.length) return rows;
    cursor = data.at(-1)!.id;
  }
}

export async function fetchListingCards(supabase: SupabaseClient, ids: string[], showFound = false) {
  if (!ids.length) return [];
  const catalog = await getListingCatalog();
  if (!catalog) return [];
  const rows = new Map<string, ListingCardRow>();
  for (let offset = 0; offset < ids.length; offset += 100) {
    const { data } = await supabase.from("listings").select(LISTING_CARD_SELECT)
      .in("id", ids.slice(offset, offset + 100));
    for (const row of (data ?? []) as unknown as ListingCardRow[]) {
      if (catalog.isDiscoverable(row, showFound)) rows.set(row.id, row);
    }
  }
  return ids.flatMap((id) => {
    const row = rows.get(id);
    return row ? [row] : [];
  });
}
