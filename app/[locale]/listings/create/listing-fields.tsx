"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DESCRIPTION_MAX, TITLE_MAX, listingCharacterCount } from "./listing-form-values";

export function ListingTextFields({
  title, description, setTitle, setDescription, errors,
}: {
  title: string;
  description: string;
  setTitle: (value: string) => void;
  setDescription: (value: string) => void;
  errors: Record<string, string>;
}) {
  const t = useTranslations("CreateListing");
  const titleCount = listingCharacterCount(title);
  const descriptionCount = listingCharacterCount(description);

  return (
    <>
      <div>
        <Input
          label={t("title")}
          id="title"
          placeholder={t("titlePlaceholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby="title-count"
        />
        <p id="title-count" className={`mt-1 text-xs ${titleCount > TITLE_MAX ? "text-error" : "text-text-secondary"}`}>
          {t("characterCount", { count: titleCount, min: 8, max: TITLE_MAX })}
        </p>
      </div>
      <div>
        <Textarea
          label={t("description")}
          id="description"
          rows={4}
          placeholder={t("descriptionPlaceholder")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description}
          required
          aria-invalid={Boolean(errors.description)}
          aria-describedby="description-count"
        />
        <p id="description-count" className={`mt-1 text-xs ${descriptionCount > DESCRIPTION_MAX ? "text-error" : "text-text-secondary"}`}>
          {t("characterCount", { count: descriptionCount, min: 30, max: DESCRIPTION_MAX })}
        </p>
      </div>
      <details className="text-sm text-text-secondary">
        <summary className="cursor-pointer font-medium">{t("exampleLabel")}</summary>
        <p className="mt-2 font-medium text-text-primary">{t("titlePlaceholder")}</p>
        <p className="mt-1">{t("descriptionPlaceholder")}</p>
      </details>
    </>
  );
}

export function ListingBudgetField({
  value, onChange, error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const t = useTranslations("CreateListing");
  return (
    <div>
      <Input
        label={t("price")}
        id="price"
        inputMode="decimal"
        placeholder={t("budgetTbd")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        aria-invalid={Boolean(error)}
        aria-describedby="price-help"
      />
      <p id="price-help" className="mt-1 text-xs text-text-secondary">{t("budgetHelp")}</p>
    </div>
  );
}
