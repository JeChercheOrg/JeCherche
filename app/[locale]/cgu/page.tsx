import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal-doc";

export const metadata: Metadata = {
  title: "Conditions générales d’utilisation",
  description: "Conditions d’utilisation du service de mise en relation VendsMoi.",
  alternates: { canonical: "/fr/cgu" },
};

export default async function CguPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <LegalDoc
      locale={locale}
      title="Conditions générales d’utilisation"
      intro="Ces conditions décrivent l’utilisation de VendsMoi. L’éditeur et ses coordonnées figurent dans les mentions légales."
      sections={[
        {
          heading: "1. Rôle de VendsMoi",
          paragraphs: [
            <>VendsMoi est un service de mise en relation, édité par la personne ou l’entité indiquée dans les <Link prefetch={false} href="/fr/mentions-legales">mentions légales</Link>. Un acheteur publie une demande, des vendeurs y répondent avec des offres et les utilisateurs peuvent poursuivre l’échange en messagerie.</>,
            "Les demandes et les offres affichées sur leur fiche sont publiques. VendsMoi n’est ni l’acheteur ni le vendeur : le service ne traite ni le paiement ni la livraison. Les utilisateurs conviennent entre eux des modalités de leur éventuelle transaction. Le statut d’une offre sur le site n’atteste ni un paiement ni une livraison.",
            "L’utilisation du service est gratuite. VendsMoi ne facture ni frais d’utilisation ni commission sur les transactions entre utilisateurs.",
          ],
        },
        {
          heading: "2. Compte",
          paragraphs: [
            "La publication, la réponse à une demande et la messagerie nécessitent un compte. À l’inscription, renseignez une adresse e-mail valide, un pseudonyme et un mot de passe. Gardez vos identifiants confidentiels et informez l’éditeur si vous suspectez un accès non autorisé.",
            "VendsMoi ne fixe pas d’âge minimum pour accéder au service. Les mineurs utilisent le service dans le respect des règles relatives à leur capacité juridique, avec l’autorisation de leur représentant légal lorsqu’elle est nécessaire.",
            "Les offres sont réservées aux particuliers. Les offres publiées dans le cadre d’une activité professionnelle ne sont pas autorisées.",
          ],
        },
        {
          heading: "3. Obligations des acheteurs et des vendeurs",
          bullets: [
            "Acheteurs : publiez une demande réelle et précise. Mettez-la à jour ou marquez-la comme trouvée lorsqu’elle n’est plus d’actualité.",
            "Vendeurs particuliers : répondez à une demande pertinente. Présentez fidèlement le bien, son état, ses défauts connus et le prix proposé.",
            "Tous les utilisateurs : échangez de bonne foi. Vérifiez le bien et les conditions de la transaction avant de vous engager. N’utilisez pas les contenus ou coordonnées d’autrui pour du démarchage non sollicité.",
          ],
        },
        {
          heading: "4. Contenus, signalements et modération",
          paragraphs: [
            <>Les <Link prefetch={false} href="/fr/regles-de-publication">règles de publication</Link> précisent les contenus autorisés et interdits. Ne publiez que des contenus que vous avez le droit de diffuser. Le service utilise ces contenus pour les afficher dans les demandes, les offres ou les échanges auxquels ils sont destinés.</>,
            <>Les contenus illicites ou contraires aux règles peuvent être retirés. Vous pouvez <Link prefetch={false} href="/fr/regles-de-publication#signalement">signaler un contenu</Link> à l’éditeur. Pour demander le réexamen d’une décision de modération, contactez l’éditeur en précisant la décision concernée et les raisons de votre demande.</>,
            "L’éditeur examine personnellement les signalements et les demandes de réexamen.",
          ],
        },
        {
          heading: "5. Responsabilité",
          paragraphs: [
            "Les utilisateurs sont responsables des informations qu’ils publient et de l’exécution des transactions qu’ils concluent entre eux. VendsMoi ne certifie pas les biens ou les offres et ne garantit pas qu’une demande aboutisse. Cela ne limite ni les obligations légales de l’éditeur ni les droits impératifs des utilisateurs.",
          ],
        },
        {
          heading: "6. Suppression du compte et données personnelles",
          paragraphs: [
            <>Vous pouvez supprimer votre compte depuis <Link prefetch={false} href={`/${locale}/account`}>Mon compte</Link>. La <Link prefetch={false} href="/fr/confidentialite">politique de confidentialité</Link> explique l’usage des données et la manière d’exercer vos droits. La suppression du compte n’annule pas une transaction déjà conclue avec un autre utilisateur.</>,
          ],
        },
        {
          heading: "7. Droit applicable et litiges",
          paragraphs: [
            <>Ces conditions sont régies par le droit français, sans priver un consommateur des protections impératives qui lui sont applicables. En cas de litige avec VendsMoi, adressez d’abord votre réclamation à l’éditeur via les <Link prefetch={false} href="/fr/mentions-legales">coordonnées de contact</Link>. Si le litige n’est pas résolu et que le dispositif s’applique, le consommateur peut saisir le médiateur de la consommation compétent. Il conserve la possibilité de saisir les juridictions compétentes.</>,
            "VendsMoi n’a pas désigné de médiateur de la consommation à ce jour.",
          ],
        },
      ]}
    />
  );
}
