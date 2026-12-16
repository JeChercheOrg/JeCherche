import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SITE_NAME } from "@/lib/constants";
import { openGraphSize, renderOpenGraphImage } from "@/lib/opengraph-image";

export const alt = SITE_NAME;
export const size = openGraphSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return renderOpenGraphImage(locale);
}
