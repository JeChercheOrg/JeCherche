import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en", "es", "de"],
  defaultLocale: "fr",
  localePrefix: "always",
  // Page metadata knows which translations and localized slugs actually exist.
  alternateLinks: false,
});
