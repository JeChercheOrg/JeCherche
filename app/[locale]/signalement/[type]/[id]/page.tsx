import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportForm } from "@/components/moderation-forms";
import { isUuid } from "@/lib/action-validation";
import { isReportType } from "@/lib/moderation";
import { canShowReportLink, moderationEnabled } from "@/lib/moderation-server";

export const metadata: Metadata = {
  title: "Signaler un contenu",
  robots: { index: false, follow: false },
};

const titles = {
  listing: "Signaler une demande",
  offer: "Signaler une offre",
  profile: "Signaler un profil",
};

export default async function ReportPage({ params }: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { type, id } = await params;
  if (!moderationEnabled() || !isReportType(type) || !isUuid(id)) notFound();

  return (
    <main className="mx-auto max-w-lg space-y-4 px-4 py-8">
      <h1 className="text-2xl font-bold">{titles[type]}</h1>
      {await canShowReportLink()
        ? <ReportForm type={type} id={id} />
        : <p>Le formulaire est indisponible. Connectez-vous ou réessayez plus tard.</p>}
    </main>
  );
}
