"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getListingCatalog } from "@/lib/listing-catalog";
import { isWithinListingValidity } from "@/lib/listing-policy";
import { processUploadedImage } from "@/lib/image-processing.server";
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  listingCharacterCount,
  listingImageError,
  parseListingBudget,
} from "@/app/[locale]/listings/create/listing-form-values";
import {
  notifyFavoritersOfPriceChange,
  notifyFavoritersOfStatusChange,
} from "@/lib/favorite-notifications";

type ListingFormResult = { error?: string; fieldErrors?: Record<string, string> };
type ListingImage = Extract<Awaited<ReturnType<typeof processUploadedImage>>, { ok: true }>;
type ListingImageRow = {
  id: string;
  listing_id: string;
  storage_path: string;
  position: number;
  created_at: string | null;
};
type ListingClient = Awaited<ReturnType<typeof createClient>>;

function getListingText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getListingContent(formData: FormData) {
  return {
    title: getListingText(formData, "title"),
    description: getListingText(formData, "description"),
    category_id: getListingText(formData, "category_id"),
  };
}

function getListingLocation(formData: FormData) {
  const city = getListingText(formData, "city") || null;
  const lat = getListingText(formData, "latitude");
  const lng = getListingText(formData, "longitude");
  const latitude = lat ? Number(lat) : null;
  const longitude = lng ? Number(lng) : null;
  const validCoordinates = city && latitude !== null && longitude !== null &&
    Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  return {
    city,
    postal_code: city ? getListingText(formData, "postal_code") || null : null,
    latitude: validCoordinates ? latitude : null,
    longitude: validCoordinates ? longitude : null,
    delivery_available: formData.get("delivery_available") === "true",
  };
}

function validateListingDetails(
  content: ReturnType<typeof getListingContent>,
  price: number | undefined,
  errors: Record<string, string>,
) {
  if (listingCharacterCount(content.title) > TITLE_MAX) errors.title ??= "listingTitleTooLong";
  if (listingCharacterCount(content.description) > DESCRIPTION_MAX) errors.description ??= "listingDescriptionTooLong";
  if (price === undefined) errors.price = "listingBudgetInvalid";
}

async function prepareListingImages(entries: FormDataEntryValue[], retainedCount = 0) {
  const files = entries.filter((entry): entry is File => typeof entry !== "string");
  if (files.length !== entries.length) return { error: "imageFormatError" };
  const error = listingImageError(retainedCount + files.length, files);
  if (error) return { error };
  const images: ListingImage[] = [];
  for (const file of files) {
    const image = await processUploadedImage(file);
    if (!image.ok) {
      return { error: image.reason === "file-too-large" ? "imageSizeError" : "imageFormatError" };
    }
    images.push(image);
  }
  return { images };
}

async function saveListingImages(
  supabase: ListingClient,
  ownerId: string,
  listingId: string,
  images: ListingImage[],
  firstPosition = 0,
) {
  if (!images.length) return { paths: [] };
  const bucket = supabase.storage.from("listing-images");
  const rows = [];
  for (const [index, { data, contentType, extension }] of images.entries()) {
    const position = firstPosition + index;
    const path = `${ownerId}/${listingId}/${position}_${crypto.randomUUID()}.${extension}`;
    try {
      const { error } = await bucket.upload(path, data, { contentType });
      if (!error) {
        rows.push({ listing_id: listingId, storage_path: path, position });
        continue;
      }
    } catch {
      await removeListingFiles(supabase, [path]);
    }
    await removeListingFiles(supabase, rows.map((row) => row.storage_path));
    return { error: "listingPhotoSaveError" };
  }
  const paths = rows.map((row) => row.storage_path);
  try {
    const { error, status } = await supabase.from("listing_images").insert(rows);
    if (!error) return { paths };
    if (status !== 0 && error.code) {
      await removeListingFiles(supabase, paths);
      return { error: "listingPhotoSaveError" };
    }
  } catch {
    // A lost response does not prove that the database did not insert rows.
  }
  return { error: "listingEditPartialError" };
}

async function removeListingFiles(supabase: ListingClient, paths: string[]) {
  if (!paths.length) return;
  try {
    const { error } = await supabase.storage.from("listing-images").remove(paths);
    if (!error) return;
  } catch {
    // The logical edit is independent of deleting unreferenced objects.
  }
  console.warn("Could not clean up unreferenced listing images.");
}

async function rollbackListingImages(
  supabase: ListingClient,
  listingId: string,
  removedRows: ListingImageRow[],
  newPaths: string[],
) {
  let restored = true;
  if (newPaths.length) {
    try {
      const { data: removedNewRows, error } = await supabase.from("listing_images")
        .delete().eq("listing_id", listingId).in("storage_path", newPaths)
        .select("storage_path");
      const removedPaths = (removedNewRows ?? []).map((row) => row.storage_path);
      restored = !error && removedPaths.length === newPaths.length;
      await removeListingFiles(supabase, removedPaths);
    } catch {
      restored = false;
    }
  }
  if (removedRows.length) {
    try {
      const { error } = await supabase.from("listing_images").insert(removedRows);
      restored = restored && !error;
    } catch {
      restored = false;
    }
  }
  if (!restored) console.warn("Could not fully roll back listing image references.");
  return restored;
}

export async function createListing(
  formData: FormData
): Promise<ListingFormResult & { listingId?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const content = getListingContent(formData);
  const price = parseListingBudget(formData.get("price"));
  const catalog = await getListingCatalog();
  if (!catalog) return { error: "errorGeneric" };
  const fieldErrors = catalog.errorsFor(content);
  validateListingDetails(content, price, fieldErrors);
  const { images, error: imageError } = await prepareListingImages(formData.getAll("images"));
  if (imageError) fieldErrors.images = imageError;

  if (!images || price === undefined || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { data: listing, error: insertError } = await supabase
    .from("listings")
    .insert({
      ...content,
      price,
      user_id: user.id,
      ...getListingLocation(formData),
    })
    .select("id")
    .single();

  if (insertError || !listing) {
    return { error: "errorGeneric" };
  }

  const { error: photoError } = await saveListingImages(supabase, user.id, listing.id, images);
  if (photoError) {
    await supabase.from("listings").delete().eq("id", listing.id);
    return { error: "errorGeneric" };
  }

  return { listingId: listing.id };
}

export async function deleteListing(
  locale: string,
  listingId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("id, user_id, listing_images(storage_path)")
    .eq("id", listingId)
    .single();

  if (!listing || (listing.user_id !== user.id && user.app_metadata?.role !== "admin")) {
    return { error: "errorGeneric" };
  }

  const imagePaths = (listing.listing_images || []).map(
    (img: { storage_path: string }) => img.storage_path
  );

  if (imagePaths.length > 0) {
    await supabase.storage.from("listing-images").remove(imagePaths);
  }

  const { error: deleteError } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId);

  if (deleteError) {
    return { error: "errorGeneric" };
  }

  redirect(`/${locale}/listings`);
}

export async function updateListing(
  locale: string,
  listingId: string,
  formData: FormData
): Promise<ListingFormResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: existing } = await supabase
    .from("listings")
    .select("id, user_id, updated_at, price, title, listing_images(id, storage_path, position)")
    .eq("id", listingId)
    .single();

  if (!existing || (existing.user_id !== user.id && user.app_metadata?.role !== "admin")) {
    return { error: "errorGeneric" };
  }

  const content = getListingContent(formData);
  const price = parseListingBudget(formData.get("price"));
  const requestedDeletions = new Set(formData.getAll("images_to_delete"));
  const existingImages = existing.listing_images ?? [];
  const imagesToDelete = existingImages
    .filter(({ storage_path }) => requestedDeletions.has(storage_path));
  const catalog = await getListingCatalog();
  if (!catalog) return { error: "errorGeneric" };
  const fieldErrors = catalog.errorsFor(content, listingId);
  validateListingDetails(content, price, fieldErrors);
  const { images: newImages, error: imageError } = await prepareListingImages(
    formData.getAll("new_images"),
    existingImages.length - imagesToDelete.length,
  );
  if (imageError) fieldErrors.images = imageError;

  if (!newImages || price === undefined || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const firstPosition = existingImages.reduce((max, image) => Math.max(max, image.position), -1) + 1;
  const { paths: newPaths, error: photoError } = await saveListingImages(
    supabase, existing.user_id, listingId, newImages, firstPosition,
  );
  if (!newPaths) return { error: photoError };

  // PostgREST calls are separate transactions: keep the old files for rollback.
  // A lost response or failed compensation can still leave a partial edit.
  let removedRows: ListingImageRow[] = [];
  const abortEdit = async (error: string) => {
    const restored = await rollbackListingImages(supabase, listingId, removedRows, newPaths);
    return { error: restored ? error : "listingEditPartialError" };
  };

  try {
    if (imagesToDelete.length) {
      const { data, error, status } = await supabase.from("listing_images")
        .delete().eq("listing_id", listingId).in("id", imagesToDelete.map((image) => image.id))
        .select("id, listing_id, storage_path, position, created_at");
      removedRows = data ?? [];
      if (error || removedRows.length !== imagesToDelete.length) {
        return abortEdit(status === 0 || (error && !error.code) ? "listingEditPartialError" : "listingPhotoSaveError");
      }
    }

    const { data: updated, error: updateError, status } = await supabase
      .from("listings")
      .update({
        ...content,
        price,
        ...getListingLocation(formData),
      })
      .eq("id", listingId)
      .eq("user_id", existing.user_id)
      .eq("updated_at", existing.updated_at)
      .select("id")
      .maybeSingle();

    if (updateError || !updated) {
      return abortEdit(status === 0 || (updateError && !updateError.code) ? "listingEditPartialError" : "errorGeneric");
    }
  } catch {
    return abortEdit("listingEditPartialError");
  }

  await removeListingFiles(supabase, removedRows.map((row) => row.storage_path));

  if (existing.price !== null && price !== existing.price) {
    notifyFavoritersOfPriceChange(
      supabase, locale, listingId, user.id,
      existing.title, existing.price, price
    );
  }

  redirect(`/${locale}/listings/${listingId}`);
}

export async function toggleListingStatus(
  locale: string,
  listingId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("user_id, status, title, description, category_id, created_at")
    .eq("id", listingId)
    .single();

  if (!listing || (listing.user_id !== user.id && user.app_metadata?.role !== "admin")) {
    return { error: "errorGeneric" };
  }

  if (listing.status !== "active" && listing.status !== "found") {
    return { error: "listingReopenInvalid" };
  }
  const newStatus = listing.status === "active" ? "found" : "active";
  if (newStatus === "active") {
    const catalog = await getListingCatalog();
    if (!catalog ||
        !isWithinListingValidity(listing.created_at, Date.now()) ||
        Object.keys(catalog.errorsFor(listing, listingId)).length > 0) {
      return { error: "listingReopenInvalid" };
    }
  }

  const { error: updateError } = await supabase
    .from("listings")
    .update({ status: newStatus })
    .eq("id", listingId)
    .eq("status", listing.status)
    .eq("title", listing.title)
    .filter("description", listing.description === null ? "is" : "eq", listing.description)
    .filter("category_id", listing.category_id === null ? "is" : "eq", listing.category_id)
    .select("id")
    .single();

  if (updateError) {
    return { error: "errorGeneric" };
  }

  notifyFavoritersOfStatusChange(
    supabase, locale, listingId, user.id,
    listing.title, newStatus as "found" | "active"
  );

  revalidatePath(`/${locale}/my-listings`);
  revalidatePath(`/${locale}/listings/${listingId}`);
  return {};
}
