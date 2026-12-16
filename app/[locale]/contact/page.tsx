import Link from "next/link";
import {
  requireFrenchTrustPage,
  TrustPage,
  trustPageMetadata,
  type TrustPageProps,
  TrustSection,
} from "@/components/trust-page";

const publishedEmail = "contact@vendsmoi.fr";

export function generateMetadata(props: TrustPageProps) {
  return trustPageMetadata(
    props,
    "contact",
    "Contact",
    "Retrouvez l’adresse publiée par VendsMoi, la procédure de signalement et les informations sur vos droits.",
  );
}

export default async function ContactPage(props: TrustPageProps) {
  await requireFrenchTrustPage(props);

  return (
    <TrustPage
      title="Contacter VendsMoi"
      intro="Cette page n’envoie pas de message. Pour écrire au sujet du site, utilisez votre propre messagerie."
    >
      <TrustSection title="Question sur le site">
        <p>
          Adresse publiée dans les <Link prefetch={false} href="/fr/mentions-legales">mentions légales</Link> :{" "}
          <a href={`mailto:${publishedEmail}`}>{publishedEmail}</a>.
          Cette adresse sert uniquement à recevoir vos messages. VendsMoi ne l’utilise pas pour envoyer des e-mails.
        </p>
        <p>
          Indiquez le sujet et, si nécessaire, le lien de la page concernée.
          N’envoyez ni mot de passe, ni code de vérification, ni coordonnées bancaires.
        </p>
      </TrustSection>
      <TrustSection title="Signaler un contenu suspect">
        <p>
          Utilisez le bouton « Signaler » s’il est disponible sur le contenu concerné
          ou suivez la{" "}
          <Link prefetch={false} href="/fr/regles-de-publication#signalement">procédure de signalement</Link>.
          Si vous pensez avoir été victime d’une arnaque, consultez les{" "}
          <Link prefetch={false} href="/fr/securite#apres-une-arnaque">démarches à suivre</Link>.
        </p>
      </TrustSection>
      <TrustSection title="Données personnelles">
        <p>
          La <Link prefetch={false} href="/fr/confidentialite">politique de confidentialité</Link>{" "}
          explique comment exercer vos droits sur vos données.
        </p>
        <p>
          Pour adresser une demande concernant vos données, écrivez à{" "}
          <a href={`mailto:${publishedEmail}`}>{publishedEmail}</a>.
        </p>
      </TrustSection>
    </TrustPage>
  );
}
