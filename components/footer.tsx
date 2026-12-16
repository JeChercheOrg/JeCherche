import Link from "next/link";

interface FooterProps {
  locale: string;
  translations: {
    listings: string;
    publish: string;
    legalNotice: string;
    privacy: string;
    terms: string;
    cookies: string;
  };
}

export function Footer({ locale, translations }: FooterProps) {
  const linkClass =
    "text-sm text-text-tertiary hover:text-text-primary transition-colors py-1";
  const legalBase = locale === "fr" ? "/fr" : `/${locale}/legal`;

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:py-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs sm:text-sm text-text-tertiary">
          © {new Date().getFullYear()} VendsMoi
        </p>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5">
          <Link href={`/${locale}/listings`} prefetch={false} className={linkClass}>
            {translations.listings}
          </Link>
          <Link href={`/${locale}/listings/create`} prefetch={false} className={linkClass}>
            {translations.publish}
          </Link>
          <Link href={`${legalBase}/mentions-legales`} prefetch={false} className={linkClass}>
            {translations.legalNotice}
          </Link>
          <Link href={`${legalBase}/confidentialite`} prefetch={false} className={linkClass}>
            {translations.privacy}
          </Link>
          <Link href={`${legalBase}/cgu`} prefetch={false} className={linkClass}>
            {translations.terms}
          </Link>
          <Link href={`${legalBase}/cookies`} prefetch={false} className={linkClass}>
            {translations.cookies}
          </Link>
          <Link href={`/${locale}/regles-de-publication`} prefetch={false} className={linkClass} lang="fr">
            Règles de publication
          </Link>
          <Link href="/fr/a-propos" prefetch={false} className={linkClass} lang="fr">
            À propos
          </Link>
          <Link href="/fr/contact" prefetch={false} className={linkClass} lang="fr">
            Contact
          </Link>
          <Link href="/fr/securite" prefetch={false} className={linkClass} lang="fr">
            Sécurité
          </Link>
          <Link href="/fr#faq" prefetch={false} className={linkClass} lang="fr">
            FAQ
          </Link>
        </nav>
      </div>
    </footer>
  );
}
