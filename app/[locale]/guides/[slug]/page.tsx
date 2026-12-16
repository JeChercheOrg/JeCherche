import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { guidePath, guides, guidesPath } from "@/lib/guides";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function getGuide(params: Props["params"]) {
  const { locale, slug } = await params;
  const guide = locale === "fr" ? guides.find((entry) => entry.slug === slug) : undefined;
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description, slug, updatedOn } = await getGuide(params);
  const url = `${SITE_URL}${guidePath(slug)}`;

  return {
    title,
    description,
    authors: [{ name: SITE_NAME }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "fr_FR",
      siteName: SITE_NAME,
      title,
      description,
      url,
      modifiedTime: updatedOn,
    },
  };
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default async function GuidePage({ params }: Props) {
  const guide = await getGuide(params);
  const linkClass = "underline underline-offset-4";
  const links = [
    { href: "/fr/listings/create", label: "Publier une demande d’achat" },
    guide.search
      ? {
          href: `/fr/listings?q=${encodeURIComponent(guide.search.query)}`,
          label: guide.search.label,
        }
      : { href: "/fr/recherche", label: "Explorer les demandes par catégorie" },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <nav aria-label="Guides" className="mb-6">
        <Link prefetch={false} href={guidesPath} className={linkClass}>Tous les guides d’achat</Link>
      </nav>
      <article>
        <header className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{guide.title}</h1>
          <p className="text-sm text-text-secondary">
            Par {SITE_NAME} · Mis à jour le{" "}
            <time dateTime={guide.updatedOn}>{dateFormat.format(new Date(guide.updatedOn))}</time>
          </p>
          <p className="text-lg leading-relaxed">{guide.intro}</p>
        </header>
        {guide.sections.map((section) => (
          <section key={section.title} className="mt-8 space-y-3 leading-relaxed">
            <h2 className="text-2xl font-semibold">{section.title}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.example && (
              <div className="space-y-2 border-l-2 border-border pl-4">
                <h3 className="text-lg font-semibold">{section.example.title}</h3>
                {section.example.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            )}
          </section>
        ))}
      </article>
      <nav aria-label="Parcours d’achat" className="mt-10 border-t border-border pt-6">
        <h2 className="text-xl font-semibold">Mettre ce guide en pratique</h2>
        <ul className="mt-3 space-y-2">
          {links.map(({ href, label }) => (
            <li key={href}><Link prefetch={false} href={href} className={linkClass}>{label}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
