import { createClient } from "@supabase/supabase-js";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { routing } from "@/i18n/routing";
import { SITE_NAME } from "@/lib/constants";
import { createListingPolicy, listingContentKey, type CatalogListing, type ModerationCategory } from "@/lib/listing-policy";
import { formatOpenGraphBudget, openGraphSize, renderOpenGraphImage } from "@/lib/opengraph-image";

export const alt = SITE_NAME;
export const size = openGraphSize;
export const contentType = "image/png";

const NO_STORE = { "Cache-Control": "private, no-store, max-age=0" };
const UUID = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

// Keep user text in the bundled font's Latin repertoire; OG can fetch external glyphs otherwise.
function imageText(value: string, limit: number) {
  const text = value.normalize("NFC").replace(/\s+/g, " ").replace(/[^ -~À-ÖØ-öø-ÿŒœ’–—]/g, "").trim();
  return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text;
}

function isPublicKey(key: string) {
  if (key.startsWith("sb_publishable_")) return true;
  const [, payload] = key.split(".");
  return !!payload && JSON.parse(Buffer.from(payload, "base64url").toString("utf8")).role === "anon";
}

async function getPublicListing(id: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !UUID.test(id) || !isPublicKey(key)) return null;

  // An owner or moderator must receive exactly the same image as an anonymous crawler.
  const deadline = AbortSignal.timeout(3000);
  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: deadline }) },
  });
  const readListing = () => supabase.from("listings")
    .select("id, title, description, category_id, status, created_at, city, price, categories(id, name, name_fr, name_es, name_de)")
    .eq("id", id).eq("status", "active")
    .maybeSingle()
    .overrideTypes<(Omit<CatalogListing, "user_id" | "updated_at"> & {
      price: number;
      categories: ModerationCategory | null;
    }) | null, { merge: false }>();

  const { data: listing, error } = await readListing();
  if (error || !listing?.categories) return null;
  const isAdmitted = (row: typeof listing) => {
    const policyRow = { ...row, user_id: "", updated_at: null };
    const policy = createListingPolicy([policyRow], row.categories ? [row.categories] : [], Date.now());
    return policy.isPublicDetail(policyRow) && policy.isDiscoverable(policyRow);
  };
  if (!isAdmitted(listing)) return null;

  // The catalogue checks duplicates using normalized text. Check the same anonymous rows,
  // and serve the generic image if the check cannot finish within the read budget.
  const contentKey = listingContentKey(listing);
  let cursor: string | undefined;
  for (let batch = 0; batch < 10; batch++) {
    const query = supabase.from("listings").select("id, title, description, category_id")
      .neq("id", id).order("id").limit(500);
    const { data: rows, error: batchError } = await (cursor ? query.gt("id", cursor) : query);
    if (batchError || !rows || rows.some((row) => listingContentKey(row) === contentKey)) return null;
    if (!rows.length) {
      const { data: fresh, error: freshError } = await readListing();
      return !freshError && fresh && listingContentKey(fresh) === contentKey && isAdmitted(fresh)
        ? fresh
        : null;
    }
    cursor = rows.at(-1)?.id;
  }
  return null;
}

export default async function Image({ params }: { params: Promise<{ locale: string; id: string }> }) {
  await connection();
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const listing = await getPublicListing(id).catch(() => null);
  if (listing && Number.isSafeInteger(listing.price) && listing.price >= 0) {
    const title = imageText(listing.title, 100);
    if (title) {
      return renderOpenGraphImage(locale, {
        title,
        budget: formatOpenGraphBudget(locale, listing.price),
        city: imageText(listing.city ?? "", 42),
      }, NO_STORE);
    }
  }

  return renderOpenGraphImage(locale, undefined, NO_STORE);
}
