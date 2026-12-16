"use client";

import { useActionState } from "react";
import { markModerationReportReviewed, submitModerationReport } from "@/app/actions/moderation";
import { reportDetailsLimit, reportReasons, type ReportResult, type ReportType } from "@/lib/moderation";
import { Button } from "@/components/ui/button";

const reasons = {
  illegal: "Contenu illégal",
  scam: "Arnaque",
  duplicate: "Doublon",
  spam: "Spam",
  other: "Autre",
};

const statuses: Record<ReportResult, string> = {
  saved: "Signalement enregistré.",
  duplicate: "Vous avez déjà signalé ce contenu.",
  invalid: "Vérifiez le motif et la longueur du commentaire.",
  rejected: "Ce contenu ne peut pas être signalé avec ce compte.",
  unavailable: "Le signalement n’a pas pu être enregistré. Réessayez plus tard.",
};

export function ReportForm({ type, id }: { type: ReportType; id: string }) {
  const [result, action, pending] = useActionState(submitModerationReport.bind(null, type, id), null);

  if (result === "saved" || result === "duplicate") return <p role="status">{statuses[result]}</p>;

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        Motif
        <select name="reason" required defaultValue="" className="block w-full rounded border p-2">
          <option value="" disabled>Choisir un motif</option>
          {reportReasons.map((reason) => <option key={reason} value={reason}>{reasons[reason]}</option>)}
        </select>
      </label>
      <label className="block">
        Commentaire facultatif — n’indiquez aucune donnée personnelle.
        <textarea name="details" maxLength={reportDetailsLimit} className="block w-full rounded border p-2" />
      </label>
      {result && <p role="status">{statuses[result]}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Envoi…" : "Envoyer le signalement"}</Button>
    </form>
  );
}

export function ReviewReportForm({ id }: { id: string }) {
  const [result, action, pending] = useActionState<"failed" | null, FormData>(
    markModerationReportReviewed.bind(null, id), null,
  );
  return (
    <form action={action}>
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? "Mise à jour…" : "Marquer comme examiné"}
      </Button>
      {result && <p role="status">Impossible de mettre à jour ce signalement.</p>}
    </form>
  );
}
