import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ListingShare } from "@/components/listing-share";
import { isUuid } from "@/lib/action-validation";
import { SITE_URL } from "@/lib/constants";
import CreateListingForm from "./create-listing-form";

function getCategoryName(
  category: { name: string; name_fr: string | null; name_es: string | null; name_de: string | null },
  locale: string
): string {
  if (locale === "fr" && category.name_fr) return category.name_fr;
  if (locale === "es" && category.name_es) return category.name_es;
  if (locale === "de" && category.name_de) return category.name_de;
  return category.name;
}

export default async function CreateListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ published?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations("CreateListing");
  const { published } = await searchParams;

  if (isUuid(published)) {
    const { data: listing } = await supabase.from("listings")
      .select("id, title")
      .eq("id", published)
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (listing) {
      const listingPath = `/${locale}/listings/${listing.id}`;
      return (
        <section className="mx-auto max-w-2xl space-y-4 px-4 py-8">
          <h1 className="text-2xl font-bold text-text-primary">{t("publishedTitle")}</h1>
          <p className="break-words font-medium text-text-primary">{listing.title}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <Link prefetch={false} href={listingPath} className="underline">{t("viewPublished")}</Link>
            <Link prefetch={false} href={`/${locale}/account`} className="underline">{t("notificationSettings")}</Link>
            <Link prefetch={false} href={`/${locale}/listings/create`} className="underline">{t("publishAnother")}</Link>
          </div>
          <ListingShare url={`${SITE_URL}${listingPath}`} />
        </section>
      );
    }

    redirect(`/${locale}/listings/create`);
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, name_fr, name_es, name_de")
    .order("name");

  const localizedCategories = (categories || []).map((cat) => ({
    id: cat.id,
    name: getCategoryName(cat, locale),
  }));

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-text-primary mb-6">
        {t("pageTitle")}
      </h1>
      <CreateListingForm locale={locale} categories={localizedCategories} />
    </div>
  );
}
