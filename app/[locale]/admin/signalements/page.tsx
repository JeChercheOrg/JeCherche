import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getFormatter } from "next-intl/server";
import { ReviewReportForm } from "@/components/moderation-forms";
import { getModerationSession, moderationEnabled } from "@/lib/moderation-server";

export const metadata: Metadata = {
  title: "Signalements",
  robots: { index: false, follow: false },
};

export default async function ModerationQueue({ params }: { params: Promise<{ locale: string }> }) {
  if (!moderationEnabled()) notFound();
  const { locale } = await params;
  const { supabase, user } = await getModerationSession();
  if (user?.app_metadata?.role !== "admin") redirect(`/${locale}`);

  const { data: reports, error } = await supabase.from("moderation_reports")
    .select("id, target_type, target_id, reason, details, created_at")
    .eq("reviewed", false).order("created_at").order("id").limit(50);
  const format = await getFormatter({ locale });

  const offerIds = [...new Set(reports?.filter((report) => report.target_type === "offer")
    .map((report) => report.target_id))];
  const offerListings = new Map<string, string>();
  if (offerIds.length) {
    const { data: offers } = await supabase.from("responses").select("id, listing_id").in("id", offerIds);
    for (const offer of offers ?? []) offerListings.set(offer.id, offer.listing_id);
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
      <Link prefetch={false} href={`/${locale}/admin`} className="underline">Retour à l’administration</Link>
      <h1 className="text-2xl font-bold">Signalements à examiner</h1>
      {error ? <p>La file de modération est indisponible.</p>
        : !reports?.length ? <p>Aucun signalement en attente.</p>
          : <ul className="space-y-3">
            {reports.map((report) => {
              const listingId = report.target_type === "listing" ? report.target_id : offerListings.get(report.target_id);
              const href = report.target_type === "profile" ? `/${locale}/users/${report.target_id}`
                : listingId ? `/${locale}/listings/${listingId}` : null;
              return (
                <li key={report.id} className="space-y-2 rounded border border-border p-3 break-words">
                  <p>{report.target_type} · <code>{report.target_id}</code> · {report.reason}</p>
                  {href && <Link prefetch={false} href={href} className="underline">
                    {report.target_type === "offer" ? "Ouvrir la demande liée" : "Ouvrir le contenu"}
                  </Link>}
                  <p>{format.dateTime(new Date(report.created_at), { dateStyle: "medium", timeStyle: "short" })}</p>
                  {report.details && <p className="whitespace-pre-wrap">{report.details}</p>}
                  <ReviewReportForm id={report.id} />
                </li>
              );
            })}
          </ul>}
    </main>
  );
}
