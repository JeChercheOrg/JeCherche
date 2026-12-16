import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { LISTING_FILTER_KEYS } from "@/lib/localized-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin",
          "/*/admin",
          "/*/account",
          "/*/favorites",
          "/*/my-listings",
          "/*/messages",
          "/*/login",
          "/*/signup",
          "/*/forgot-password",
          "/*/reset-password",
          "/*/auth/",
          "/*/listings/create",
          ...LISTING_FILTER_KEYS.flatMap((key) => [
            `/*/listings?${key}=`,
            `/*/listings?*&${key}=`,
          ]),
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
