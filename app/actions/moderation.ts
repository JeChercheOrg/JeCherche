"use server";

import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/action-validation";
import { getReportInput, type ReportResult } from "@/lib/moderation";
import { getModerationSession, moderationEnabled } from "@/lib/moderation-server";

export async function submitModerationReport(
  type: unknown, id: unknown, _previous: ReportResult | null, form: FormData,
): Promise<ReportResult> {
  if (!moderationEnabled()) return "unavailable";
  const report = getReportInput(type, id, form);
  if (!report) return "invalid";

  const { supabase, user } = await getModerationSession();
  if (!user) return "unavailable";

  const { error } = await supabase.from("moderation_reports").insert(report);
  if (!error) return "saved";
  if (error.code === "23505") return "duplicate";
  if (error.code === "42501") return "rejected";
  return "unavailable";
}

export async function markModerationReportReviewed(id: unknown): Promise<"failed" | null> {
  if (!moderationEnabled() || !isUuid(id)) return "failed";
  const { supabase, user } = await getModerationSession();
  if (user?.app_metadata?.role !== "admin") return "failed";

  const { data, error } = await supabase.from("moderation_reports").update({ reviewed: true })
    .eq("id", id).eq("reviewed", false).select("id").maybeSingle();
  revalidatePath("/[locale]/admin/signalements", "page");
  return error || !data ? "failed" : null;
}
