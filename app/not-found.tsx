import { getLocale, getTranslations } from "next-intl/server";
import { ErrorNavigation } from "@/components/error-navigation";
import "./globals.css";

export default async function RootNotFound() {
  const [locale, t, layout] = await Promise.all([
    getLocale(),
    getTranslations("Errors"),
    getTranslations("Layout"),
  ]);

  return (
    <html lang={locale}>
      <body className="bg-background text-text-primary">
        <main className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">{t("notFoundTitle")}</h1>
          <p className="mt-2 text-sm text-text-secondary">{t("notFoundText")}</p>
          <ErrorNavigation locale={locale} backHome={t("backHome")} search={layout("searchPlaceholder")} />
        </main>
      </body>
    </html>
  );
}
