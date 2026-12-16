import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal-doc";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Données utilisées par VendsMoi, finalités, conservation et droits.",
  alternates: { canonical: "/fr/confidentialite" },
};

export default async function ConfidentialitePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <LegalDoc
      locale={locale}
      title="Politique de confidentialité"
      intro="Cette politique décrit les données utilisées pour faire fonctionner le service VendsMoi et les droits des personnes concernées."
      sections={[
        {
          heading: "Responsable du traitement",
          paragraphs: [
            <>Le responsable du traitement est l’éditeur de VendsMoi, dont l’identité et les coordonnées figurent dans les <Link prefetch={false} href="/fr/mentions-legales">mentions légales</Link>.</>,
          ],
        },
        {
          heading: "Données utilisées",
          bullets: [
            "Compte et profil : adresse e-mail, identifiant de compte, pseudonyme, données d’authentification, avatar et présentation si renseignés, préférences de notification.",
            "Activité : demandes, budgets, offres, prix, photos, messages et favoris.",
            "Localisation : commune, code postal et coordonnées associées. Si vous déclenchez la géolocalisation et l’autorisez dans votre navigateur, les coordonnées sont utilisées pour rechercher la commune.",
            "Navigation et fonctionnement : cookies de session et de langue, brouillons stockés sur votre appareil, données techniques de connexion et de mesure.",
          ],
        },
        {
          heading: "Pourquoi ces données sont utilisées",
          bullets: [
            "Exécution du contrat ou mesures précontractuelles à votre demande : gérer le compte, permettre la publication, la réception d’offres et la messagerie, et envoyer les e-mails nécessaires à l’inscription ou à la récupération du compte.",
            "Intérêt légitime envisagé : protéger le service, prévenir les abus, examiner les signalements et informer des échanges ou suivis associés au compte. Vous pouvez régler les notifications d’activité dans votre compte.",
            "Obligation légale, lorsqu’elle s’applique : répondre aux demandes contraignantes des autorités ou satisfaire aux obligations de conservation.",
            "Intérêt légitime : mesurer de façon anonyme l’audience et les performances du site pour l’améliorer, et conserver des journaux techniques pour sa sécurité. Aucun traitement ne repose sur le consentement.",
          ],
        },
        {
          heading: "Qui peut recevoir les données",
          paragraphs: [
            "Les demandes et les offres affichées sur leurs fiches, ainsi que les éléments publics d’un profil, sont consultables par les visiteurs. Les messages sont destinés aux participants de la conversation. Des personnes autorisées peuvent traiter les données nécessaires à la gestion du service et des signalements. Les autorités peuvent recevoir certaines données lorsqu’un texte ou une demande juridiquement contraignante l’exige.",
            "Ces prestataires agissent comme sous-traitants : Vercel héberge le site et fournit Web Analytics et Speed Insights pour une mesure anonyme de l’audience et des performances. Supabase assure la base de données, l’authentification, l’envoi des e-mails de compte (confirmation, mot de passe) et le stockage des photos. Resend envoie les e-mails de notification d’activité. La recherche de commune transmet la saisie ou les coordonnées à l’API Adresse de l’État (api-adresse.data.gouv.fr), sans données de compte.",
          ],
        },
        {
          heading: "Conservation et suppression",
          paragraphs: [
            <>Vous pouvez déclencher la suppression de votre compte depuis <Link prefetch={false} href={`/${locale}/account`}>Mon compte</Link>. La durée de conservation des données ne se confond pas avec le retrait d’une demande ou la fermeture du compte : certains éléments peuvent subsister, notamment dans les sauvegardes ou pour satisfaire une obligation légale.</>,
            "Les durées de conservation prévues sont de 12 mois après expiration pour les demandes et de 24 mois d’inactivité pour les comptes, sous réserve d’une obligation légale de conservation.",
            "Pour les autres données, le critère de conservation est la durée nécessaire à leur finalité : permettre les échanges, traiter les signalements, assurer la sécurité ou répondre aux obligations légales.",
          ],
        },
        {
          heading: "Transferts hors de l’Espace économique européen",
          paragraphs: [
            "Le projet Supabase qui héberge la base de données, l’authentification et le stockage de fichiers est situé dans la région West EU (Irlande, eu-west-1). Cette localisation concerne le projet principal ; elle ne garantit pas que tous les accès de support, journaux techniques ou traitements des prestataires restent dans l’Espace économique européen. Vercel et Resend peuvent traiter certaines données depuis d’autres pays, notamment les États-Unis. Lorsque des données sont transférées hors de l’Espace économique européen, le transfert repose sur le mécanisme de protection applicable prévu par le prestataire, par exemple une décision d’adéquation ou des clauses contractuelles types. Vous pouvez demander des précisions sur les garanties applicables via le contact indiqué dans les mentions légales.",
          ],
        },
        {
          heading: "Vos droits",
          paragraphs: [
            "Selon les conditions prévues par le RGPD, vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation du traitement ou leur portabilité, et vous opposer à certains traitements. Lorsqu’un traitement repose sur votre consentement, vous pouvez le retirer à tout moment sans remettre en cause le traitement effectué auparavant.",
            <>Pour exercer vos droits, utilisez le contact indiqué dans les <Link prefetch={false} href="/fr/mentions-legales">mentions légales</Link>. Vous pouvez également introduire une réclamation auprès de la <a href="https://www.cnil.fr/">CNIL</a>.</>,
          ],
        },
        {
          heading: "Cookies et stockage dans le navigateur",
          paragraphs: [
            <>La <Link prefetch={false} href="/fr/cookies">page Cookies</Link> détaille les usages du navigateur et les outils de mesure intégrés au site.</>,
          ],
        },
      ]}
    />
  );
}
