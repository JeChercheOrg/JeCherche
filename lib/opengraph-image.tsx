import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/constants";
import type { routing } from "@/i18n/routing";

type Locale = (typeof routing.locales)[number];
type ListingImageText = { title: string; budget: string; city: string };

const copy = {
  fr: { headline: "Les acheteurs publient. Les vendeurs répondent.", request: "Demande d’achat", budget: "Budget à définir" },
  en: { headline: "Buyers post. Sellers reply.", request: "Buying request", budget: "Budget to be agreed" },
  es: { headline: "Los compradores publican. Los vendedores responden.", request: "Solicitud de compra", budget: "Presupuesto por definir" },
  de: { headline: "Käufer suchen. Verkäufer antworten.", request: "Kaufgesuch", budget: "Budget nach Vereinbarung" },
} satisfies Record<Locale, { headline: string; request: string; budget: string }>;

export const openGraphSize = { width: 1200, height: 630 };

export function formatOpenGraphBudget(locale: Locale, price: number) {
  return price === 0
    ? copy[locale].budget
    : new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(price / 100);
}

export function renderOpenGraphImage(
  locale: Locale,
  listing?: ListingImageText,
  headers?: Record<string, string>,
) {
  const { headline, request } = copy[locale];

  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "space-between",
      width: "100%", height: "100%", padding: "64px 80px", borderBottom: "18px solid #FFD700",
      background: "#FFFBEB", color: "#1A1A1A",
    }}>
      <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
        {SITE_NAME.slice(0, -3)}<span style={{ color: "#9A4D06" }}>{SITE_NAME.slice(-3)}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {listing && <div style={{ fontSize: 28, color: "#9A4D06" }}>{request}</div>}
        <div style={{
          fontSize: listing ? 62 : 76, fontWeight: 700, lineHeight: 1.1,
          wordBreak: "break-word", lineClamp: 3,
        }}>
          {listing?.title ?? headline}
        </div>
      </div>
      {listing ? (
        <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 30 }}>
          <div style={{ background: "#FFD700", borderRadius: 16, padding: "12px 24px" }}>{listing.budget}</div>
          {listing.city && <div style={{ maxWidth: 620, wordBreak: "break-word", lineClamp: 1 }}>{listing.city}</div>}
        </div>
      ) : <div style={{ fontSize: 30, color: "#9A4D06" }}>vendsmoi.fr</div>}
    </div>,
    { ...openGraphSize, headers },
  );
}
