import { isUuid } from "@/lib/action-validation";

export const reportReasons = ["illegal", "scam", "duplicate", "spam", "other"] as const;
export const reportTypes = ["listing", "offer", "profile"] as const;
export const reportDetailsLimit = 500;

export type ReportType = (typeof reportTypes)[number];
export type ReportResult = "saved" | "duplicate" | "invalid" | "unavailable" | "rejected";

export function isReportType(value: unknown): value is ReportType {
  return reportTypes.some((type) => type === value);
}

export function getReportInput(type: unknown, id: unknown, form: FormData) {
  const reason = form.get("reason");
  const rawDetails = form.get("details");
  if (!isReportType(type) || !isUuid(id) || !reportReasons.some((value) => value === reason)
    || (rawDetails !== null && typeof rawDetails !== "string")) {
    return null;
  }
  const details = rawDetails?.trim() || null;
  if (details && (details.length > reportDetailsLimit || details.includes("\0"))) return null;

  return { target_type: type, target_id: id, reason, details };
}
