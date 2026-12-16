"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function ListingShare({ url }: { url: string }) {
  const t = useTranslations("ListingShare");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const encoded = encodeURIComponent(url);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <div className="space-y-2 border-t border-border pt-3">
      <p className="text-sm font-semibold">{t("label")}</p>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Button type="button" size="sm" variant="secondary" onClick={copyLink}>{t("copy")}</Button>
        <a className="underline" href={`https://wa.me/?text=${encoded}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="underline" href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      </div>
      {copyState === "copied" && <p role="status" className="text-sm">{t("copied")}</p>}
      {copyState === "manual" && (
        <input
          aria-label={t("manual")}
          className="w-full rounded border border-border px-2 py-1 text-sm"
          value={url}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
