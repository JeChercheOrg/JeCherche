import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/json-ld";
import { ConversionLink } from "./conversion-link";
import { ExpressRequest } from "./express-request";

export async function BuyerSellerHero({
  locale,
  authenticated,
  publishHref,
}: {
  locale: string;
  authenticated: boolean;
  publishHref: string;
}) {
  const t = await getTranslations("HomeConversion");
  const tHome = await getTranslations("HomePage");
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 text-center sm:py-14">
        <h1 className="mx-auto max-w-3xl text-3xl font-bold text-text-primary sm:text-5xl">
          {tHome("heroTitle")}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-text-secondary sm:text-lg">
          {tHome("heroSubtitle")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ConversionLink href={publishHref} eventName="publish_clicked">{tHome("heroCta")}</ConversionLink>
          <ConversionLink href={`/${locale}/listings`} secondary>{t("browse")}</ConversionLink>
        </div>
        <ExpressRequest key={authenticated ? "signed-in" : "signed-out"} locale={locale} authenticated={authenticated} />
      </div>
    </section>
  );
}

export async function BuyerSellerPaths({
  locale,
  publishHref,
}: {
  locale: string;
  publishHref: string;
}) {
  const t = await getTranslations("HomeConversion");

  return (
    <section className="mb-12 grid gap-4 sm:grid-cols-2" aria-label={t("pathsLabel")}>
      <div className="flex flex-col items-start rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-text-primary">{t("buyerTitle")}</h2>
        <p className="mb-4 mt-2 flex-1 text-text-secondary">{t("buyerDescription")}</p>
        <ConversionLink href={publishHref} eventName="publish_clicked">{t("buyerCta")}</ConversionLink>
      </div>
      <div className="flex flex-col items-start rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-text-primary">{t("sellerTitle")}</h2>
        <p className="mb-4 mt-2 flex-1 text-text-secondary">{t("sellerDescription")}</p>
        <ConversionLink href={`/${locale}/vendeurs`} secondary>{t("sellerCta")}</ConversionLink>
      </div>
    </section>
  );
}

export async function HomeBenefitsAndFaq({ locale, publishHref }: { locale: string; publishHref: string }) {
  const t = await getTranslations("HomeConversion");
  const faq = [
    { key: "model" },
    { key: "pricing" },
    { key: "publish", href: publishHref, label: "buyerCta" },
    { key: "offers", href: `/${locale}/vendeurs`, label: "sellerCta" },
    { key: "privacy" },
    { key: "safety" },
    { key: "noOffers" },
    { key: "rules", href: `/${locale}/regles-de-publication`, label: "rulesLink" },
    { key: "report", href: `/${locale}/regles-de-publication#signalement`, label: "reportLink" },
    { key: "delete", href: `/${locale}/account`, label: "accountLink" },
  ].map(({ key, href, label }) => ({
    question: t(`faq.${key}.question`),
    answer: t(`faq.${key}.answer`),
    href,
    link: label && t(label),
  }));

  return (
    <>
      <section className="mt-12" aria-labelledby="home-benefits">
        <h2 id="home-benefits" className="mb-4 text-xl font-semibold text-text-primary">
          {t("benefitsTitle")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {["budget", "comparison", "requests"].map((item) => (
            <li key={item} className="rounded-xl border border-border bg-surface p-4 text-text-primary">
              {t(`benefits.${item}`)}
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" className="my-12 scroll-mt-24" aria-labelledby="home-faq-title">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }} />
        <h2 id="home-faq-title" className="mb-4 text-xl font-semibold text-text-primary">
          {t("faqTitle")}
        </h2>
        <div className="divide-y divide-border rounded-xl border border-border bg-surface">
          {faq.map(({ question, answer, href, link }) => (
            <details key={question} className="px-4 sm:px-5">
              <summary className="cursor-pointer rounded-sm py-4 font-medium text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary">
                {question}
              </summary>
              <p className="max-w-3xl pb-4 text-text-secondary">
                {answer}
                {href && link && (
                  <>
                    {" "}
                    <Link prefetch={false} href={href} className="font-semibold text-text-primary underline">{link}</Link>
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
