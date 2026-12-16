import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ConversionLink } from "@/components/home/conversion-link";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "fr") notFound();

  const t = await getTranslations({ locale, namespace: "SellersPage" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: { canonical: "/fr/vendeurs" },
  };
}

export default async function SellersPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== "fr") notFound();
  setRequestLocale(locale);

  const t = await getTranslations("SellersPage");
  const steps = ["find", "offer", "followUp"] as const;
  const tips = ["fit", "details", "price", "privacy"] as const;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <header className="rounded-2xl border border-border bg-surface p-6 sm:p-10">
        <h1 className="max-w-3xl text-3xl font-bold text-text-primary sm:text-4xl">{t("title")}</h1>
        <p className="mb-6 mt-4 max-w-2xl text-text-secondary">{t("intro")}</p>
        <ConversionLink href={`/${locale}/listings`}>{t("browse")}</ConversionLink>
      </header>

      <section className="mt-10" aria-labelledby="seller-steps">
        <h2 id="seller-steps" className="mb-4 text-2xl font-semibold text-text-primary">{t("stepsTitle")}</h2>
        <ol className="list-decimal space-y-4 rounded-xl border border-border bg-surface py-5 pl-10 pr-5 marker:font-semibold marker:text-text-primary">
          {steps.map((step) => (
            <li key={step} className="pl-1">
              <h3 className="font-semibold text-text-primary">{t(`steps.${step}.title`)}</h3>
              <p className="mt-1 text-text-secondary">{t(`steps.${step}.description`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10" aria-labelledby="seller-tips">
        <h2 id="seller-tips" className="mb-4 text-2xl font-semibold text-text-primary">{t("tipsTitle")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-text-secondary marker:text-text-primary">
          {tips.map((tip) => <li key={tip}>{t(`tips.${tip}`)}</li>)}
        </ul>
        <p className="mt-5 text-text-secondary">{t("transactionNote")}</p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <ConversionLink href={`/${locale}/listings`}>{t("browse")}</ConversionLink>
        <ConversionLink href={`/${locale}#faq`} secondary>{t("faqLink")}</ConversionLink>
      </div>
    </div>
  );
}
