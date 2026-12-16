"use client";

import { useLocale, useTranslations } from "next-intl";
import { FileQuestion } from "lucide-react";
import { ErrorNavigation } from "@/components/error-navigation";

export default function NotFound() {
  const t = useTranslations("Errors");
  const search = useTranslations("Layout")("searchPlaceholder");
  const locale = useLocale();

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <FileQuestion className="h-12 w-12 text-text-tertiary" />
      <h1 className="mt-6 text-2xl font-bold text-text-primary">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-2 text-sm text-text-secondary">{t("notFoundText")}</p>
      <ErrorNavigation locale={locale} backHome={t("backHome")} search={search} />
    </div>
  );
}
