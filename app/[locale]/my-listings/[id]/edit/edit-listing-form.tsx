"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { updateListing } from "@/app/actions/listings";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { Camera, X } from "lucide-react";
import { ListingBudgetField, ListingTextFields } from "@/app/[locale]/listings/create/listing-fields";
import { LISTING_IMAGE_TYPES, MAX_IMAGES, listingImageError } from "@/app/[locale]/listings/create/listing-form-values";

interface ExistingImage {
  id: string;
  storage_path: string;
  position: number;
}

interface Category {
  id: string;
  name: string;
}

interface Listing {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category_id: string;
  city?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  delivery_available?: boolean;
  listing_images?: ExistingImage[];
}

export default function EditListingForm({
  locale,
  listing,
  categories,
}: {
  locale: string;
  listing: Listing;
  categories: Category[];
}) {
  const t = useTranslations("CreateListing");
  const tMy = useTranslations("MyListings");
  const errorSummary = useRef<HTMLDivElement>(null);

  const [title, setTitle] = useState(listing.title);
  const [description, setDescription] = useState(listing.description || "");
  const [price, setPrice] = useState(listing.price === 0 ? "" : (listing.price / 100).toString());
  const [categoryId, setCategoryId] = useState(listing.category_id);
  const [city, setCity] = useState(listing.city || "");
  const [postalCode, setPostalCode] = useState(listing.postal_code || "");
  const [latitude, setLatitude] = useState<number | null>(listing.latitude ?? null);
  const [longitude, setLongitude] = useState<number | null>(listing.longitude ?? null);
  const [deliveryAvailable, setDeliveryAvailable] = useState(listing.delivery_available || false);

  const [existingImages] = useState<ExistingImage[]>(
    () => [...(listing.listing_images ?? [])].sort((a, b) => a.position - b.position)
  );
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (error) errorSummary.current?.focus();
  }, [error]);

  const totalImages =
    existingImages.length - imagesToDelete.length + newImages.length;
  const coverImage = existingImages.find((img) => !imagesToDelete.includes(img.storage_path));

  function handleRemoveExisting(storagePath: string) {
    setImagesToDelete((prev) => [...prev, storagePath]);
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  }

  function handleRestoreExisting(storagePath: string) {
    if (totalImages >= MAX_IMAGES) {
      setFieldErrors((prev) => ({ ...prev, images: t("imageLimitError") }));
      return;
    }
    setImagesToDelete((prev) => prev.filter((p) => p !== storagePath));
  }

  function handleNewImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const imageError = listingImageError(totalImages + files.length, files);
    if (imageError) {
      setFieldErrors((prev) => ({ ...prev, images: t(imageError) }));
      return;
    }

    setNewImages((prev) => [...prev, ...files]);
    setNewPreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  }

  function removeNewImage(index: number) {
    URL.revokeObjectURL(newPreviews[index]);
    setNewImages(newImages.filter((_, i) => i !== index));
    setNewPreviews(newPreviews.filter((_, i) => i !== index));
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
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
    imagesToDelete.forEach((path) =>
      formData.append("images_to_delete", path)
    );
    newImages.forEach((img) => formData.append("new_images", img));

    const result = await updateListing(locale, listing.id, formData);

    if (result?.fieldErrors) {
      const translated: Record<string, string> = {};
      for (const [key, val] of Object.entries(result.fieldErrors)) {
        translated[key] = t(val);
      }
      setFieldErrors(translated);
      setError(t("errorFields"));
      setLoading(false);
      return;
    }

    if (result?.error) {
      setError(t(result.error));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
      <fieldset disabled={loading} className="space-y-8">
      {error && (
        <div ref={errorSummary} tabIndex={-1} role="alert" className="rounded-md bg-error-light border border-error/20 px-4 py-3">
          <p className="text-sm text-error">{error}</p>
        </div>
      )}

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

      <section className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-5">
        <AddressAutocomplete
          label={t("city")}
          placeholder={t("cityPlaceholder")}
          defaultCity={listing.city || undefined}
          defaultPostalCode={listing.postal_code || undefined}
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

      <section className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-5">
        <ListingBudgetField value={price} onChange={setPrice} error={fieldErrors.price} />

        <div className="space-y-2">
          <label className="text-sm font-medium text-text-primary">
            {t("images")}
          </label>
          <p className="text-xs text-text-tertiary">{t("maxImages")}</p>

          {existingImages.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {existingImages.map((img, i) => {
                const isMarkedForDelete = imagesToDelete.includes(
                  img.storage_path
                );
                return (
                  <div key={img.id} className="relative shrink-0 group">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-images/${img.storage_path}`}
                      alt={t("photoPreview", { number: i + 1 })}
                      width={80}
                      height={80}
                      className={`w-20 h-20 object-cover rounded-lg border border-border ${isMarkedForDelete ? "opacity-30" : ""
                        }`}
                    />
                    {img === coverImage && (
                      <span className="absolute bottom-1 left-1 bg-primary text-text-primary text-[10px] px-1.5 py-0.5 rounded font-medium">
                        {t("coverLabel")}
                      </span>
                    )}
                    {isMarkedForDelete ? (
                      <button
                        type="button"
                        onClick={() => handleRestoreExisting(img.storage_path)}
                        className="absolute inset-0 flex items-center justify-center text-xs font-medium text-text-secondary bg-surface/60 rounded-lg"
                      >
                        {t("restorePhoto")}
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={t("removePhoto", { number: i + 1 })}
                        onClick={() => handleRemoveExisting(img.storage_path)}
                        className="absolute -top-1.5 -right-1.5 bg-error text-text-inverse rounded-full w-5 h-5 flex items-center justify-center"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {newPreviews.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {newPreviews.map((src, i) => (
                <div key={`new-${i}`} className="relative shrink-0 group">
                  <Image
                    src={src}
                    alt={t("photoPreview", { number: existingImages.length + i + 1 })}
                    width={80}
                    height={80}
                    unoptimized
                    className="w-20 h-20 object-cover rounded-lg border border-border"
                  />
                  {!coverImage && i === 0 && (
                    <span className="absolute bottom-1 left-1 bg-primary text-text-primary text-[10px] px-1.5 py-0.5 rounded font-medium">
                      {t("coverLabel")}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={t("removePhoto", { number: existingImages.length + i + 1 })}
                    onClick={() => removeNewImage(i)}
                    className="absolute -top-1.5 -right-1.5 bg-error text-text-inverse rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {totalImages < MAX_IMAGES && (
            <label className="flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary hover:bg-primary-light/50 focus-within:ring-2 focus-within:ring-primary transition-colors">
              <Camera className="h-8 w-8 text-text-tertiary mb-2" />
              <span className="text-sm font-medium text-text-secondary">
                {t("addImages")}
              </span>
              <input
                type="file"
                multiple
                accept={LISTING_IMAGE_TYPES.join(",")}
                onChange={handleNewImageChange}
                className="sr-only"
              />
            </label>
          )}

          {fieldErrors.images && (
            <p role="alert" className="text-xs text-error">{fieldErrors.images}</p>
          )}
        </div>
      </section>

      <div className="sticky bottom-4 sm:static">
        <Button type="submit" disabled={loading} fullWidth size="lg">
          {loading ? tMy("saving") : tMy("save")}
        </Button>
      </div>
      </fieldset>
    </form>
  );
}
