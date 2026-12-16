import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SITE_NAME } from "@/lib/constants";

export type TrustPageProps = { params: Promise<{ locale: string }> };

export async function requireFrenchTrustPage({ params }: TrustPageProps) {
  // The parent loading boundary can commit HTTP 200 before notFound() runs.
  // Use a middleware-level check if a hard 404 is required.
  if ((await params).locale !== "fr") notFound();
}

export async function trustPageMetadata(
  props: TrustPageProps,
  slug: "a-propos" | "contact" | "securite",
  title: string,
  description: string,
): Promise<Metadata> {
  if ((await props.params).locale !== "fr") {
    return {
      alternates: null,
      openGraph: null,
      robots: { index: false },
    };
  }

  const url = `/fr/${slug}`;

  return {
    title,
    description,
    // Replace the layout's HTML alternates. The middleware's Link header
    // is set separately and cannot be changed by page metadata.
    alternates: { canonical: url },
    openGraph: {
      title: `${title} — ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      locale: "fr_FR",
      type: "website",
    },
  };
}

export function TrustPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article lang="fr" className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Link prefetch={false}
        href="/fr"
        className="text-sm text-text-secondary underline underline-offset-2"
      >
        Accueil {SITE_NAME}
      </Link>
      <h1 className="mt-6 text-2xl font-bold text-text-primary">{title}</h1>
      <p className="mt-4 leading-relaxed text-text-secondary">{intro}</p>
      <div className="mt-8 space-y-8 text-text-secondary [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </article>
  );
}

export function TrustSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
      {children}
    </section>
  );
}
