const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://vendsmoi.fr";

export const SITE_URL = configuredSiteUrl
  .replace(/^https?:\/\/(?:www\.)?vendsmoi\.fr(?=\/|$)/i, "https://vendsmoi.fr")
  .replace(/\/+$/, "");

export const SITE_NAME = "VendsMoi";
