import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/constants";

type Locale = (typeof routing.locales)[number];

export const LISTING_FILTER_KEYS = [
  "q", "category", "price_min", "price_max", "sort", "city",
  "delivery", "lat", "lng", "radius", "show_found",
] as const;

export function localizedUrls(path: (locale: Locale) => string) {
  const url = (locale: Locale) => `${SITE_URL}/${locale}${path(locale)}`;
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, url(locale)])),
    "x-default": url(routing.defaultLocale),
  };
}

export function pageSuffix(page: number) {
  return page > 1 ? `?page=${page}` : "";
}

export function parseHubPage(value: unknown) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) ? page : 1;
}
