import Link from "next/link";
import type { ReportType } from "@/lib/moderation";
import { canShowReportLink } from "@/lib/moderation-server";

export async function ReportLink({ locale, type, id }: { locale: string; type: ReportType; id: string }) {
  if (!(await canShowReportLink())) return null;

  return (
    <Link href={`/${locale}/signalement/${type}/${id}`} prefetch={false} className="text-sm underline">
      Signaler
    </Link>
  );
}
