import { cache } from "react";
import { createClient } from "@/utils/supabase/server";

export function moderationEnabled() {
  return process.env.MODERATION_REPORTS_ENABLED === "true";
}

export async function getModerationSession() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return { supabase, user: error || user?.is_anonymous ? null : user };
}

export const canShowReportLink = cache(async () => {
  if (!moderationEnabled()) return false;
  const { supabase, user } = await getModerationSession();
  if (!user) return false;
  const { error, status } = await supabase.from("moderation_reports").select("id", { head: true }).limit(1);
  // PostgREST-js can normalize a bodyless HEAD 404 to 204 without an error.
  return !error && status === 200;
});
