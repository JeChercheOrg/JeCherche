import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { guidePath, guides, guidesPath } from "@/lib/guides";

const title = "Guides pour mieux acheter d’occasion";
const description =
  "Préparer une demande, fixer un budget et tester un objet avant de l’acheter : des guides pratiques pour les achats d’occasion.";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if ((await params).locale !== "fr") notFound();

  const url = `${SITE_URL}${guidesPath}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "fr_FR", siteName: SITE_NAME, title, description, url },
  };
}

export default async function GuidesPage({ params }: Props) {
  if ((await params).locale !== "fr") notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-text-secondary">{description}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {guides.map((guide) => (
          <li key={guide.slug} className="rounded-xl border border-border p-5">
            <h2 className="text-lg font-semibold">
              <Link prefetch={false} href={guidePath(guide.slug)} className="underline underline-offset-4">
                {guide.title}
              </Link>
            </h2>
            <p className="mt-2 leading-relaxed text-text-secondary">{guide.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
