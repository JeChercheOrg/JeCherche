import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal-doc";

export const metadata: Metadata = {
  title: "Règles de publication",
  description: "Comment publier une demande ou une offre et signaler un contenu sur VendsMoi.",
  alternates: { canonical: "/fr/regles-de-publication" },
};

export default async function ReglesDePublicationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <LegalDoc
      locale={locale}
      title="Règles de publication"
      intro="VendsMoi sert à publier une recherche réelle et à recevoir des offres qui y répondent. Ces règles concernent le texte et les photos des demandes et des offres, ainsi que les échanges sur le site."
      sections={[
        {
          heading: "Ce que vous pouvez publier",
          bullets: [
            "Une demande réelle pour un bien licite : par exemple, « Recherche vélo de ville taille M », avec l’état recherché, votre budget et la commune souhaitée.",
            "Une offre qui répond à une demande : indiquez le bien, son prix, son état et ses défauts connus. Ajoutez uniquement des photos que vous avez le droit de diffuser.",
            "Rédigez un titre d’au moins 8 caractères et une description d’au moins 30 caractères. Choisissez la bonne catégorie et évitez les doublons. Mettez votre demande à jour ou marquez-la comme trouvée lorsqu’elle n’est plus d’actualité.",
          ],
        },
        {
          heading: "Ce qui est interdit",
          bullets: [
            "Comptes de réseaux sociaux ou de jeux vidéo (y compris les comptes monétisés), identifiants, données personnelles et documents d’identité.",
            "Contrefaçons, biens volés et contenus portant atteinte aux droits d’autrui.",
            "Armes et munitions, drogues et substances interdites, médicaments, produits dangereux et êtres vivants, notamment les animaux.",
            "Contenus pour adultes, services illégaux et tout contenu, bien ou service dont la recherche, la vente ou la diffusion enfreint la loi française.",
            "Publications trompeuses, arnaques, spam, propos haineux ou discriminatoires, menaces et harcèlement.",
          ],
        },
        {
          heading: "Protégez vos informations",
          paragraphs: [
            "Les demandes et les offres affichées sur leur fiche sont publiques. Indiquez une commune plutôt qu’une adresse précise. N’y publiez ni adresse, ni numéro de téléphone, ni e-mail personnel, ni coordonnées bancaires. Vérifiez aussi que vos photos ne révèlent pas ces informations. Utilisez la messagerie pour échanger sans exposer vos coordonnées publiquement.",
          ],
        },
        {
          id: "signalement",
          heading: "Signaler un contenu",
          paragraphs: [
            <>Écrivez à l’adresse de contact indiquée dans les <Link prefetch={false} href="/fr/mentions-legales">mentions légales</Link>. Ajoutez le lien exact de la page, identifiez le contenu concerné et expliquez pourquoi il est illicite ou contraire aux règles. Ne joignez pas de données personnelles inutiles et ne recopiez pas de contenu illicite.</>,
            <>Un contenu contraire aux règles peut être retiré. Pour en savoir plus sur la modération ou demander le réexamen d’une décision, consultez les <Link prefetch={false} href="/fr/cgu">CGU</Link>.</>,
          ],
        },
        {
          heading: "Publier ou répondre",
          paragraphs: [
            <><Link prefetch={false} href={`/${locale}/listings/create`}>Publier une demande</Link> ou <Link prefetch={false} href={`/${locale}/listings`}>consulter les demandes</Link>.</>,
          ],
        },
      ]}
    />
  );
}
