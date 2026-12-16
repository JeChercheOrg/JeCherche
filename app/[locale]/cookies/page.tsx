import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal-doc";

export const metadata: Metadata = {
  title: "Cookies et stockage local",
  description: "Cookies de session et de langue, stockage des brouillons et outils de mesure de VendsMoi.",
  alternates: { canonical: "/fr/cookies" },
  robots: { index: false, follow: true },
};

export default async function CookiesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <LegalDoc
      locale={locale}
      title="Cookies et stockage local"
      sections={[
        {
          heading: "Connexion, langue et brouillons",
          bullets: [
            "Cookies de connexion Supabase (« sb-…-auth-token ») : ils vous authentifient et maintiennent votre session. Ils sont supprimés à la déconnexion.",
            "Cookie de langue (« NEXT_LOCALE ») : il mémorise la langue choisie le temps de la navigation.",
            "Votre navigateur peut conserver des brouillons sur votre appareil : le texte dans le stockage local et les images dans IndexedDB. Ces brouillons ne sont pas publiés tant que vous n’envoyez pas le formulaire.",
          ],
        },
        {
          heading: "Mesure d’audience et de performance",
          paragraphs: [
            "Le site utilise Vercel Web Analytics pour mesurer la fréquentation et Vercel Speed Insights pour mesurer les performances. Ces outils ne déposent aucun cookie : ils produisent uniquement des statistiques agrégées, sans identifier les visiteurs ni suivre leur navigation sur d’autres sites. L’identifiant technique de visite est effacé après 24 heures.",
            "Les cookies et stockages décrits sur cette page sont nécessaires au fonctionnement du service ou limités à une mesure d’audience anonyme. Ils ne nécessitent donc pas votre consentement. Aucun cookie publicitaire ni de réseau social n’est utilisé.",
          ],
        },
        {
          heading: "Effacer les données du navigateur",
          paragraphs: [
            "Vous pouvez supprimer les cookies et les données du site dans les paramètres de votre navigateur. Vous risquez alors d’être déconnecté et de perdre vos préférences de langue ou vos brouillons locaux.",
            <>Pour en savoir plus sur vos données et vos droits, consultez la <Link prefetch={false} href="/fr/confidentialite">politique de confidentialité</Link>.</>,
          ],
        },
      ]}
    />
  );
}
