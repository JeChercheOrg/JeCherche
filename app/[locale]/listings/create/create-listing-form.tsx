"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { useFormatter, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createListing } from "@/app/actions/listings";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { Camera, X, Trash2 } from "lucide-react";
import { useListingDraft } from "@/lib/use-listing-draft";
import { ListingBudgetField, ListingTextFields } from "./listing-fields";
import { LISTING_IMAGE_TYPES, MAX_IMAGES, listingImageError, parseListingBudget } from "./listing-form-values";

const DRAFT_KEY = "vendsmoi:draft:create-listing";

function trackPublicationEvent(event: "listing_form_started" | "listing_published") {
  try {
    track(event);
  } catch {
    // Analytics must not interfere with publication.
  }
}

interface Category {
  id: string;
  name: string;
}

export default function CreateListingForm({
  locale,
  categories,
}: {
  locale: string;
  categories: Category[];
}) {
  const t = useTranslations("CreateListing");
  const format = useFormatter();
  const router = useRouter();
  const started = useRef(false);
  const published = useRef(false);
  const errorSummary = useRef<HTMLDivElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationVersion, setLocationVersion] = useState(0);
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const { clearDraft, saveDraft } = useListingDraft(
    DRAFT_KEY,
    { title, description, price, categoryId, city, postalCode, latitude, longitude, deliveryAvailable },
    images,
    (savedText, savedImages) => {
      if (savedText) {
        setTitle(savedText.title);
        setDescription(savedText.description);
        setPrice(savedText.price);
        setCategoryId(savedText.categoryId);
        setCity(savedText.city);
        setPostalCode(savedText.postalCode);
        setLatitude(savedText.latitude);
        setLongitude(savedText.longitude);
        setDeliveryAvailable(savedText.deliveryAvailable);
        setLocationVersion((version) => version + 1);
      }
      if (savedImages.length > 0) {
        setImages(savedImages);
        setPreviews(savedImages.map((f) => URL.createObjectURL(f)));
      }
    }
  );

  useEffect(() => () => {
    if (published.current) clearDraft();
  }, [clearDraft]);

  useEffect(() => {
    if (error) errorSummary.current?.focus();
  }, [error]);

  function trackStart() {
    if (started.current) return;
    started.current = true;
    trackPublicationEvent("listing_form_started");
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const imageError = listingImageError(images.length + files.length, files);
    if (imageError) {
      setFieldErrors((prev) => ({ ...prev, images: t(imageError) }));
      return;
    }

    const newImages = [...images, ...files];
    const newPreviews = [
      ...previews,
      ...files.map((f) => URL.createObjectURL(f)),
    ];

    setImages(newImages);
    setPreviews(newPreviews);
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  }

  function removeImage(index: number) {
    URL.revokeObjectURL(previews[index]);
    setImages(images.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    trackStart();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const formData = new FormData();
    formData.set("title", title);
    formData.set("description", description);
    formData.set("price", price);
    formData.set("category_id", categoryId);
    if (city) formData.set("city", city);
    if (postalCode) formData.set("postal_code", postalCode);
    if (latitude !== null) formData.set("latitude", latitude.toString());
    if (longitude !== null) formData.set("longitude", longitude.toString());
    formData.set("delivery_available", deliveryAvailable.toString());
    images.forEach((img) => formData.append("images", img));

    saveDraft();
    try {
      const result = await createListing(formData);
      if (result.listingId) {
        published.current = true;
        clearDraft();
        previews.forEach((src) => URL.revokeObjectURL(src));
        trackPublicationEvent("listing_published");
        router.replace(`/${locale}/listings/create?published=${result.listingId}`);
        return;
      }
      if (result.fieldErrors) {
        setFieldErrors(Object.fromEntries(
          Object.entries(result.fieldErrors).map(([field, key]) => [field, t(key)])
        ));
        setError(t("errorFields"));
      } else {
        setError(t(result.error ?? "errorGeneric"));
      }
    } catch {
      setError(t("errorGeneric"));
    }
    setLoading(false);
  }

  const hasContent =
    title !== "" ||
    description !== "" ||
    price !== "" ||
    categoryId !== "" ||
    city !== "" ||
    postalCode !== "" ||
    latitude !== null ||
    longitude !== null ||
    deliveryAvailable ||
    images.length > 0;

  function resetForm() {
    previews.forEach((src) => URL.revokeObjectURL(src));
    setTitle("");
    setDescription("");
    setPrice("");
    setCategoryId("");
    setImages([]);
    setPreviews([]);
    setCity("");
    setPostalCode("");
    setLatitude(null);
    setLongitude(null);
    setLocationVersion((version) => version + 1);
    setDeliveryAvailable(false);
    setError(null);
    setFieldErrors({});
    clearDraft();
    setConfirmingClear(false);
  }

  const previewBudget = parseListingBudget(price);
  const previewCategory = categories.find((category) => category.id === categoryId)?.name;

  return (
    <form onSubmit={handleSubmit} onFocusCapture={trackStart} noValidate aria-busy={loading}>
      <fieldset disabled={loading} className="space-y-8">
      {error && (
        <div ref={errorSummary} tabIndex={-1} role="alert" className="rounded-md bg-error-light border border-error/20 px-4 py-3">
          <p className="text-sm text-error">{error}</p>
        </div>
      )}

      {/* Details section */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-5">
        <ListingTextFields
          title={title}
          description={description}
          setTitle={setTitle}
          setDescription={setDescription}
          errors={fieldErrors}
        />

        <Select
          label={t("category")}
          id="category"
          required
          aria-invalid={Boolean(fieldErrors.category_id)}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          error={fieldErrors.category_id}
        >
          <option value="">{t("selectCategory")}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>
      </section>

      {/* Location & delivery section */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-5">
        <AddressAutocomplete
          key={locationVersion}
          label={t("city")}
          placeholder={t("cityPlaceholder")}
          defaultCity={city}
          defaultPostalCode={postalCode}
          geolocateLabel={t("geolocate")}
          geolocateMessages={{
            denied: t("geoDenied"),
            unavailable: t("geoUnavailable"),
            noResult: t("geoNoResult"),
            error: t("geoError"),
            locating: t("geoLocating"),
          }}
          noResultLabel={t("cityNoResult")}
          onSelect={(c, p, lat, lng) => { setCity(c); setPostalCode(p); setLatitude(lat); setLongitude(lng); }}
        />
        <p className="text-xs text-text-secondary">{t("cityHelp")}</p>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={deliveryAvailable}
            onChange={(e) => setDeliveryAvailable(e.target.checked)}
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
          />
          <span className="text-sm font-medium text-text-primary">
            {t("deliveryLabel")}
          </span>
        </label>
      </section>

      {/* Budget & Photos section */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-5">
        <ListingBudgetField value={price} onChange={setPrice} error={fieldErrors.price} />

        <div className="space-y-2">
          <label className="text-sm font-medium text-text-primary">
            {t("images")}
          </label>
          <p className="text-xs text-text-tertiary">{t("maxImages")}</p>

          {previews.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {previews.map((src, i) => (
                <div key={i} className="relative shrink-0 group">
                  <Image
                    src={src}
                    alt={t("photoPreview", { number: i + 1 })}
                    width={80}
                    height={80}
                    unoptimized
                    className="w-20 h-20 object-cover rounded-lg border border-border"
                  />
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 bg-primary text-text-primary text-[10px] px-1.5 py-0.5 rounded font-medium">
                      {t("coverLabel")}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={t("removePhoto", { number: i + 1 })}
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 bg-error text-text-inverse rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {images.length < MAX_IMAGES && (
            <label className="flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary hover:bg-primary-light/50 focus-within:ring-2 focus-within:ring-primary transition-colors">
              <Camera className="h-8 w-8 text-text-tertiary mb-2" />
              <span className="text-sm font-medium text-text-secondary">
                {t("addImages")}
              </span>
              <input
                type="file"
                multiple
                accept={LISTING_IMAGE_TYPES.join(",")}
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
          )}

          {fieldErrors.images && (
            <p role="alert" className="text-xs text-error">{fieldErrors.images}</p>
          )}
        </div>
      </section>

      {hasContent && (
        <details className="rounded-xl border border-border bg-surface p-4 sm:p-6">
          <summary className="cursor-pointer font-semibold text-text-primary">{t("previewLabel")}</summary>
          <div className="mt-4 space-y-2 break-words">
            {title.trim() && <p className="font-semibold text-text-primary">{title.trim()}</p>}
            {(previewCategory || city) && (
              <p className="text-sm text-text-secondary">{[previewCategory, city].filter(Boolean).join(" · ")}</p>
            )}
            {previewBudget !== undefined && (
              <p className="text-sm text-text-secondary">
                {t("price")}: {previewBudget === 0 ? t("budgetTbd") : format.number(previewBudget / 100, { style: "currency", currency: "EUR" })}
              </p>
            )}
            {description.trim() && <p className="whitespace-pre-wrap text-sm text-text-primary">{description.trim()}</p>}
          </div>
        </details>
      )}

      {/* Submit */}
      <div className="sticky bottom-4 sm:static space-y-3">
        <Button type="submit" disabled={loading} fullWidth size="lg">
          {loading ? t("submitting") : t("submit")}
        </Button>

        {hasContent &&
          (confirmingClear ? (
            <div className="rounded-lg border border-border bg-surface px-4 py-3 space-y-3">
              <p className="text-sm text-text-secondary">{t("clearConfirm")}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={resetForm}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t("clearYes")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmingClear(false)}
                >
                  {t("clearCancel")}
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="flex items-center justify-center gap-1.5 w-full text-sm text-text-tertiary hover:text-error transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("clearForm")}
            </button>
          ))}
      </div>
      </fieldset>
    </form>
  );
}
