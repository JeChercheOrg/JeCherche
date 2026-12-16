import Link from "next/link";
import {
  requireFrenchTrustPage,
  TrustPage,
  trustPageMetadata,
  type TrustPageProps,
  TrustSection,
} from "@/components/trust-page";

export function generateMetadata(props: TrustPageProps) {
  return trustPageMetadata(
    props,
    "securite",
    "Sécurité et conseils anti-arnaque",
    "Repérez les demandes de paiement suspectes, vérifiez une offre et sachez quoi faire en cas d’arnaque sur VendsMoi.",
  );
}

export default async function SafetyPage(props: TrustPageProps) {
  await requireFrenchTrustPage(props);

  return (
    <TrustPage
      title="Sécurité et conseils anti-arnaque"
      intro="Que vous achetiez ou vendiez, prenez le temps de vérifier l’offre et les modalités convenues. VendsMoi ne traite ni le paiement ni la livraison."
    >
      <TrustSection title="Repérer les signaux d’alerte">
        <ul className="list-disc space-y-2 pl-5">
          <li>Méfiez-vous d’un prix anormalement bas, d’un acompte exigé dans l’urgence ou d’une personne qui refuse de vous laisser vérifier le bien.</li>
          <li>N’utilisez pas les liens ou QR codes reçus pour « encaisser » un paiement, régler une assurance ou débloquer une livraison.</li>
          <li>N’envoyez jamais de code reçu par SMS, de mot de passe ou de données de carte bancaire. Une demande de ces informations au nom de VendsMoi est suspecte.</li>
        </ul>
      </TrustSection>
      <TrustSection title="Avant de payer ou de remettre un bien">
        <ul className="list-disc space-y-2 pl-5">
          <li>Gardez la conversation dans la messagerie du site et demandez des précisions sur le bien, son état et ses défauts.</li>
          <li>Pour une remise en main propre, choisissez un lieu public et fréquenté. Examinez et, si possible, testez le bien avant de payer.</li>
          <li>Pour un envoi, convenez par écrit du prix total, du mode de paiement et du suivi. Évitez les moyens de paiement difficiles à contester, comme les coupons prépayés.</li>
          <li>Si vous vendez, vérifiez l’encaissement auprès de votre banque ou de votre prestataire de paiement, sans vous fier à une capture d’écran ou à un lien envoyé par l’acheteur.</li>
        </ul>
      </TrustSection>
      <TrustSection title="Que faire si vous suspectez une arnaque ?">
        <p id="apres-une-arnaque">
          Interrompez l’échange et ne versez plus d’argent. Conservez les liens,
          messages et justificatifs. Si vous avez payé ou communiqué des données
          bancaires, contactez rapidement votre banque par ses coordonnées habituelles.
        </p>
        <p>
          Signalez le contenu via le bouton « Signaler » s’il est disponible
          ou suivez les <Link prefetch={false} href="/fr/regles-de-publication#signalement">règles de signalement</Link>.
          Un signalement sur VendsMoi ne remplace pas une démarche auprès des autorités.
          Le site <a href="https://www.cybermalveillance.gouv.fr/">Cybermalveillance.gouv.fr</a>{" "}
          propose des conseils et une orientation.
        </p>
      </TrustSection>
    </TrustPage>
  );
}
