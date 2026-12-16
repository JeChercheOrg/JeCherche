import { createClient } from "@/utils/supabase/server";
import { fetchListingCards, getListingCatalog } from "@/lib/listing-catalog";

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default async function Home() {
  const supabase = await createClient();

  const catalog = await getListingCatalog();
  const listings = await fetchListingCards(supabase, catalog?.publicRows.map((row) => row.id) ?? []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Latest listings
      </h1>

      {!listings || listings.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No listings yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <div
              key={listing.id}
              className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 mb-3">
                {listing.categories?.name}
              </span>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                {listing.title}
              </h2>
              {listing.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {listing.description}
                </p>
              )}
              <div className="flex items-center justify-between mt-auto">
                <span className="text-lg font-bold text-green-700">
                  {formatPrice(listing.price)}
                </span>
                <span className="text-xs text-gray-400">
                  {formatDate(listing.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
