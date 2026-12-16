import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal-doc";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, hébergement et contact du site VendsMoi.",
  alternates: { canonical: "/fr/mentions-legales" },
};

export default async function MentionsLegalesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <LegalDoc
      locale={locale}
      title="Mentions légales"
      intro="VendsMoi (vendsmoi.fr) met en relation des acheteurs qui publient une demande et des vendeurs qui y répondent."
      sections={[
        {
          heading: "Éditeur du site",
          paragraphs: ["VendsMoi est édité à titre individuel par Antony Lefevre."],
        },
        {
          heading: "Contact et signalements",
          paragraphs: [
            <>Adresse publiée : <a href="mailto:contact@vendsmoi.fr">contact@vendsmoi.fr</a>.</>,
            "Cette adresse est réservée à la réception des messages adressés à VendsMoi.",
            <>Pour signaler un contenu, consultez la procédure dans les <Link prefetch={false} href="/fr/regles-de-publication#signalement">règles de publication</Link>.</>,
          ],
        },
        {
          heading: "Hébergeur",
          paragraphs: [
            <>Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis — <a href="https://vercel.com/contact">vercel.com/contact</a>.</>,
          ],
        },
        {
          heading: "Propriété intellectuelle",
          paragraphs: [
            "Les textes, visuels et autres éléments du site sont protégés dans les conditions prévues par la loi. Les droits sur les contenus publiés par les utilisateurs sont abordés dans les CGU.",
          ],
        },
        {
          heading: "Autres documents",
          paragraphs: [
            <>Consultez les <Link prefetch={false} href="/fr/cgu">conditions générales d’utilisation</Link> et la <Link prefetch={false} href="/fr/confidentialite">politique de confidentialité</Link>.</>,
            "Entrée en vigueur : 16 décembre 2026 — version 1.0.",
          ],
        },
      ]}
    />
  );
}
