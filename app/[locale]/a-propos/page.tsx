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
    "a-propos",
    "À propos",
    "Découvrez pourquoi VendsMoi propose de publier une demande plutôt que de parcourir des annonces de vente.",
  );
}

export default async function AboutPage(props: TrustPageProps) {
  await requireFrenchTrustPage(props);

  return (
    <TrustPage
      title="À propos de VendsMoi"
      intro="L’idée de VendsMoi est simple : au lieu de parcourir des annonces en espérant trouver le bon objet, dites ce que vous cherchez et laissez les vendeurs vous répondre."
    >
      <TrustSection title="Comment ça marche ?">
        <p>
          Vous publiez une demande en décrivant le bien recherché et votre budget.
          Les vendeurs peuvent répondre avec une offre. Vous pouvez ensuite poser
          vos questions dans la messagerie et décider si vous souhaitez donner suite.
        </p>
        <p>
          VendsMoi facilite la mise en relation. Le site ne traite ni le paiement ni
          la livraison et ne certifie pas les biens ou les offres. Consultez les{" "}
          <Link prefetch={false} href="/fr/cgu">conditions générales d’utilisation</Link> et les{" "}
          <Link prefetch={false} href="/fr/securite">conseils anti-arnaque</Link> avant de conclure.
        </p>
      </TrustSection>
      <TrustSection title="Qui édite le site ?">
        <p>
          Consultez les <Link prefetch={false} href="/fr/mentions-legales">mentions légales</Link>{" "}
          pour connaître l’éditeur du site.
        </p>
        <p>
          Pour une question sur le projet, consultez la <Link prefetch={false} href="/fr/contact">page de contact</Link>.
        </p>
      </TrustSection>
      <TrustSection title="Découvrir les demandes">
        <p>
          <Link prefetch={false} href="/fr/listings">Voir les demandes publiées</Link> ou{" "}
          <Link prefetch={false} href="/fr/listings/create">publier votre propre demande</Link>.
        </p>
      </TrustSection>
    </TrustPage>
  );
}
