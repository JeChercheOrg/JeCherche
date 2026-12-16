"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearDraftText, loadDraftImages, loadDraftText, saveDraftText } from "@/lib/draft-storage";

const PENDING_KEY = "vendsmoi:draft:express-request";
// The existing publication form restores this key, including all its fields.
const PUBLICATION_KEY = "vendsmoi:draft:create-listing";
const PENDING_UPDATED = "express-request-updated";

type ExpressDraft = { title: string; price: string };
const EMPTY_DRAFT: ExpressDraft = { title: "", price: "" };

function subscribe(callback: () => void) {
  window.addEventListener(PENDING_UPDATED, callback);
  return () => window.removeEventListener(PENDING_UPDATED, callback);
}

function hasPending() {
  try {
    return window.sessionStorage.getItem(PENDING_KEY) !== null;
  } catch {
    return false;
  }
}

function hasPublicationDraft() {
  const draft = loadDraftText<Record<string, unknown>>(PUBLICATION_KEY);
  return draft !== null && Object.values(draft).some(
    (value) => typeof value === "string" ? value.trim() !== "" : value !== null && value !== false
  );
}

function savePending(draft: ExpressDraft) {
  try {
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(draft));
    window.dispatchEvent(new Event(PENDING_UPDATED));
    return true;
  } catch {
    return false;
  }
}

function clearPending() {
  try {
    window.sessionStorage.removeItem(PENDING_KEY);
    window.dispatchEvent(new Event(PENDING_UPDATED));
    return true;
  } catch {
    return false;
  }
}

export function ExpressRequest({
  locale,
  authenticated,
}: {
  locale: string;
  authenticated: boolean;
}) {
  const t = useTranslations("HomeConversion.express");
  const router = useRouter();
  const [error, setError] = useState<"missingTitle" | "storageError" | "existingDraft" | null>(null);
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState(EMPTY_DRAFT);
  const pending = useSyncExternalStore(subscribe, () => authenticated && hasPending(), () => false);
  const publicationHref = `/${locale}/listings/create`;

  useEffect(() => {
    // Remove legacy shared drafts without restoring their contents.
    clearDraftText(PENDING_KEY);
  }, []);

  function resumePending() {
    if (!authenticated) return;

    try {
      const saved = JSON.parse(window.sessionStorage.getItem(PENDING_KEY) ?? "null");
      if (typeof saved?.title === "string" && saved.title.trim() && typeof saved.price === "string") {
        setFields({ title: saved.title, price: saved.price });
        setError(null);
        return;
      }
    } catch {
      // An unreadable draft cannot be resumed.
    }

    clearPending();
    setError("storageError");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { price } = fields;
    const title = fields.title.trim();

    if (!title) {
      setError("missingTitle");
      return;
    }

    setError(null);
    const draft = { title, price };

    if (!authenticated) {
      if (savePending(draft)) {
        setFields(EMPTY_DRAFT);
        router.push(`/${locale}/signup`);
      } else {
        setError("storageError");
      }
      return;
    }

    setBusy(true);
    try {
      const savedImages = await loadDraftImages(PUBLICATION_KEY);
      if (hasPublicationDraft() || savedImages.length > 0) {
        setError(savePending(draft) ? "existingDraft" : "storageError");
        return;
      }

      const publication = {
        title,
        price: price || "0",
        description: "",
        categoryId: "",
        city: "",
        postalCode: "",
        latitude: null,
        longitude: null,
        deliveryAvailable: false,
      };
      saveDraftText(PUBLICATION_KEY, publication);
      if (JSON.stringify(loadDraftText(PUBLICATION_KEY)) !== JSON.stringify(publication)) {
        setError("storageError");
        return;
      }

      clearPending();
      setFields(EMPTY_DRAFT);
      router.push(publicationHref);
    } catch {
      setError("storageError");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      autoComplete="off"
      method="post"
      onSubmit={handleSubmit}
      className="mx-auto mt-8 max-w-3xl rounded-xl border border-border bg-background p-4 text-left sm:p-5"
      aria-labelledby="express-request-title"
    >
      <h2 id="express-request-title" className="font-semibold text-text-primary">
        {t("title")}
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        {authenticated ? t("signedInHint") : t("guestHint")}
      </p>
      {pending && !fields.title && !fields.price && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={resumePending}>
            {t("resumeDraft")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setError(clearPending() ? null : "storageError")}
          >
            {t("discardDraft")}
          </Button>
        </div>
      )}
      <div className="mt-4 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
        <Input
          id="express-title"
          name="title"
          label={t("subject")}
          value={fields.title}
          onChange={(event) => setFields((current) => ({ ...current, title: event.target.value }))}
          maxLength={90}
          required
          className="border-text-secondary! focus:ring-text-secondary!"
        />
        <Input
          id="express-budget"
          name="price"
          type="number"
          min="0"
          step="0.01"
          label={t("budget")}
          value={fields.price}
          onChange={(event) => setFields((current) => ({ ...current, price: event.target.value }))}
          className="border-text-secondary! focus:ring-text-secondary!"
        />
        <Button type="submit" className="min-h-11" disabled={busy}>
          {t(authenticated ? "continue" : "signup")}
        </Button>
      </div>
      {error && (
        <div className="mt-3 text-sm text-text-primary" role="alert">
          {t(error)}
          {error === "existingDraft" && (
            <>
              {" "}
              <Link prefetch={false} href={publicationHref} className="font-semibold text-text-primary underline">
                {t("openDraft")}
              </Link>
            </>
          )}
        </div>
      )}
    </form>
  );
}
