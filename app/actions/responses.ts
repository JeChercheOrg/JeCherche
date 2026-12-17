"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { hasLocale } from "next-intl";
import { sendNotificationEmail } from "@/lib/email";
import { notifyFavoritersOfStatusChange } from "@/lib/favorite-notifications";
import { routing } from "@/i18n/routing";
import { isUuid, parseOfferPrice } from "@/lib/action-validation";
import { processUploadedImage } from "@/lib/image-processing.server";
import { isWithinListingValidity } from "@/lib/listing-policy";
import { getOrCreateConversation } from "@/app/actions/messages";
import {
  newOfferEmail,
  listingAcceptedEmail,
  offerAcceptedEmail,
  offerRejectedEmail,
} from "@/lib/email-templates";
import { SITE_URL } from "@/lib/constants";

const MAX_IMAGES = 3;
const MAX_OFFER_MESSAGE_LENGTH = 5000;
const MAX_NEW_OFFER_PRICE_CENTS = 9_999_900;

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

function isOpenForOffers(listing: { status: string; created_at: string }) {
  return listing.status === "active" && isWithinListingValidity(listing.created_at, Date.now());
}

function getOfferFields(formData: FormData, maxPriceCents?: number) {
  const rawMessage = formData.get("message");
  const message = typeof rawMessage === "string" ? rawMessage.trim() : "";
  const price = parseOfferPrice(formData.get("price"), maxPriceCents);
  const fieldErrors: Record<string, string> = {};
  if (!message) fieldErrors.message = "fieldRequired";
  else if (message.length > MAX_OFFER_MESSAGE_LENGTH || message.includes("\0")) {
    fieldErrors.message = "errorGeneric";
  }
  if (price === undefined) fieldErrors.price = "pricePositive";
  return { message, price, fieldErrors };
}

async function notifyOwnerOfNewOffer(
  supabase: SupabaseServerClient,
  locale: string,
  listingId: string,
  ownerId: string,
  sellerId: string,
  price: number
) {
  const { data: listingForNotif } = await supabase
    .from("listings")
    .select("title")
    .eq("id", listingId)
    .single();

  if (!listingForNotif) return;

  const { data: sellerProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", sellerId)
    .single();

  const { data: ownerEmail } = await supabase.rpc(
    "get_user_email_for_notification",
    { user_uuid: ownerId }
  );

  if (!ownerEmail) return;

  const listingUrl = `${SITE_URL}/${locale}/listings/${listingId}`;
  const email = newOfferEmail(
    listingForNotif.title,
    price,
    sellerProfile?.display_name || "?",
    listingUrl
  );
  sendNotificationEmail({ to: ownerEmail, ...email });
}

async function notifyOwnerOfAcceptedListing(
  supabase: SupabaseServerClient,
  locale: string,
  listingId: string,
  ownerId: string,
  buyerId: string,
  price: number
) {
  const { data: listingForNotif } = await supabase
    .from("listings")
    .select("title")
    .eq("id", listingId)
    .single();

  if (!listingForNotif) return;

  const { data: buyerProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", buyerId)
    .single();

  const { data: ownerEmail } = await supabase.rpc(
    "get_user_email_for_notification",
    { user_uuid: ownerId }
  );

  if (!ownerEmail) return;

  const listingUrl = `${SITE_URL}/${locale}/listings/${listingId}`;
  const email = listingAcceptedEmail(
    listingForNotif.title,
    price,
    buyerProfile?.display_name || "?",
    listingUrl
  );
  sendNotificationEmail({ to: ownerEmail, ...email });
}

export async function createResponse(
  locale: string,
  listingId: string,
  formData: FormData
): Promise<{ error?: string; fieldErrors?: Record<string, string> }> {
  if (!hasLocale(routing.locales, locale) || !isUuid(listingId) || !(formData instanceof FormData)) {
    return { error: "errorGeneric" };
  }
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("user_id, status, created_at")
    .eq("id", listingId)
    .single();

  if (!listing) {
    return { error: "errorGeneric" };
  }

  if (!isOpenForOffers(listing)) {
    return { error: "errorListingClosed" };
  }

  if (listing.user_id === user.id) {
    return { error: "errorOwnListing" };
  }

  const { data: existing } = await supabase
    .from("responses")
    .select("id")
    .eq("listing_id", listingId)
    .eq("user_id", user.id)
    .single();

  if (existing) {
    return { error: "errorAlreadyResponded" };
  }

  const { message, price, fieldErrors } = getOfferFields(formData, MAX_NEW_OFFER_PRICE_CENTS);
  const uploads = formData.getAll("images").filter((entry) => typeof entry === "string" || entry.size > 0);
  const images: Extract<Awaited<ReturnType<typeof processUploadedImage>>, { ok: true }>[] = [];

  if (uploads.length > MAX_IMAGES) {
    fieldErrors.images = "imageLimitError";
  } else {
    for (const file of uploads) {
      if (typeof file === "string") {
        fieldErrors.images = "imageFormatError";
        break;
      }
      const image = await processUploadedImage(file);
      if (!image.ok) {
        fieldErrors.images = image.reason === "file-too-large" ? "imageSizeError" : "imageFormatError";
        break;
      }
      images.push(image);
    }
  }

  if (price === undefined || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { data: response, error: insertError } = await supabase
    .from("responses")
    .insert({
      listing_id: listingId,
      user_id: user.id,
      price,
      message,
    })
    .select("id")
    .single();

  if (insertError || !response) {
    if (insertError?.code === "23505") {
      return { error: "errorAlreadyResponded" };
    }
    return { error: "errorGeneric" };
  }

  if (images.length > 0) {
    for (let i = 0; i < images.length; i++) {
      const { data: bytes, extension, contentType } = images[i];
      const storagePath = `${user.id}/${response.id}/${i}_${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("response-images")
        .upload(storagePath, bytes, { contentType });

      if (uploadError) continue;

      const { error: imageError } = await supabase.from("response_images").insert({
        response_id: response.id,
        storage_path: storagePath,
        position: i,
      });
      if (imageError) {
        await supabase.storage.from("response-images").remove([storagePath]);
      }
    }
  }

  const conversation = await getOrCreateConversation(locale, response.id);
  if (!conversation.conversationId) {
    console.error("Could not create conversation for new offer");
    revalidatePath(`/${locale}/listings/${listingId}`);
    return { error: "errorGeneric" };
  }

  await notifyOwnerOfNewOffer(
    supabase,
    locale,
    listingId,
    listing.user_id,
    user.id,
    price
  ).catch(() => console.error("Could not prepare new offer notification"));

  revalidatePath(`/${locale}/listings/${listingId}`);
  return {};
}

export async function acceptResponse(
  locale: string,
  listingId: string,
  responseId: string
): Promise<{ error?: string }> {
  if (!hasLocale(routing.locales, locale) || !isUuid(listingId) || !isUuid(responseId)) {
    return { error: "errorGeneric" };
  }
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("user_id")
    .eq("id", listingId)
    .single();

  if (!listing || listing.user_id !== user.id) {
    return { error: "errorNotOwner" };
  }

  const { data: acceptedResponse, error: updateError } = await supabase
    .from("responses")
    .update({ status: "accepted" })
    .eq("id", responseId)
    .eq("listing_id", listingId)
    .eq("status", "pending")
    .select("user_id, price")
    .maybeSingle();

  if (updateError || !acceptedResponse) {
    return { error: "errorGeneric" };
  }

  const { error: rejectOthersError } = await supabase
    .from("responses")
    .update({ status: "rejected" })
    .eq("listing_id", listingId)
    .neq("id", responseId)
    .eq("status", "pending");

  const { data: updatedListing, error: listingError } = await supabase
    .from("listings")
    .update({ status: "found" })
    .eq("id", listingId)
    .eq("user_id", user.id)
    .select("title")
    .maybeSingle();

  revalidatePath(`/${locale}/listings/${listingId}`);
  if (rejectOthersError || listingError || !updatedListing) {
    console.error("Could not complete all offer acceptance updates");
    return { error: "errorGeneric" };
  }

  try {
    const { data: sellerEmail } = await supabase.rpc(
      "get_user_email_for_notification",
      { user_uuid: acceptedResponse.user_id }
    );

    if (sellerEmail) {
      const listingUrl = `${SITE_URL}/${locale}/listings/${listingId}`;
      const email = offerAcceptedEmail(
        updatedListing.title,
        acceptedResponse.price,
        listingUrl
      );
      sendNotificationEmail({ to: sellerEmail, ...email });
    }

    notifyFavoritersOfStatusChange(
      supabase, locale, listingId, user.id,
      updatedListing.title, "found"
    );
  } catch {
    console.error("Could not prepare accepted offer notification");
  }

  return {};
}

export async function rejectResponse(
  locale: string,
  listingId: string,
  responseId: string
): Promise<{ error?: string }> {
  if (!hasLocale(routing.locales, locale) || !isUuid(listingId) || !isUuid(responseId)) {
    return { error: "errorGeneric" };
  }
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("user_id")
    .eq("id", listingId)
    .single();

  if (!listing || listing.user_id !== user.id) {
    return { error: "errorNotOwner" };
  }

  const { data: rejectedResponse, error: updateError } = await supabase
    .from("responses")
    .update({ status: "rejected" })
    .eq("id", responseId)
    .eq("listing_id", listingId)
    .eq("status", "pending")
    .select("user_id")
    .maybeSingle();

  if (updateError || !rejectedResponse) {
    return { error: "errorGeneric" };
  }

  try {
    const { data: listingForNotif } = await supabase
      .from("listings")
      .select("title")
      .eq("id", listingId)
      .single();

    if (listingForNotif) {
      const { data: sellerEmail } = await supabase.rpc(
        "get_user_email_for_notification",
        { user_uuid: rejectedResponse.user_id }
      );

      if (sellerEmail) {
        const listingUrl = `${SITE_URL}/${locale}/listings/${listingId}`;
        const email = offerRejectedEmail(listingForNotif.title, listingUrl);
        sendNotificationEmail({ to: sellerEmail, ...email });
      }
    }
  } catch {
    console.error("Could not prepare rejected offer notification");
  }

  revalidatePath(`/${locale}/listings/${listingId}`);
  return {};
}

export async function deleteResponse(
  locale: string,
  listingId: string,
  responseId: string
): Promise<{ error?: string }> {
  if (!hasLocale(routing.locales, locale) || !isUuid(listingId) || !isUuid(responseId)) {
    return { error: "errorGeneric" };
  }
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  if (user.app_metadata?.role !== "admin") {
    return { error: "errorNotOwner" };
  }

  const { data: response } = await supabase
    .from("responses")
    .select("id, user_id, response_images(storage_path)")
    .eq("id", responseId)
    .eq("listing_id", listingId)
    .single();

  if (!response) {
    return { error: "errorGeneric" };
  }

  const imagePaths = (response.response_images || [])
    .map((img: { storage_path: string }) => img.storage_path)
    .filter((path: string) => {
      const [owner, offer, filename, ...rest] = path.split("/");
      return owner === response.user_id && offer === response.id && rest.length === 0 &&
        Boolean(filename) && filename !== "." && filename !== "..";
    });

  const { data: deleted, error: deleteError } = await supabase
    .from("responses")
    .delete()
    .eq("id", responseId)
    .eq("listing_id", listingId)
    .select("id")
    .maybeSingle();

  if (deleteError || !deleted) {
    return { error: "errorGeneric" };
  }

  if (imagePaths.length > 0) {
    const { error } = await supabase.storage.from("response-images").remove(imagePaths);
    if (error) console.error("Could not clean up deleted offer images");
  }

  revalidatePath(`/${locale}/listings/${listingId}`);
  return {};
}

export async function updateResponse(
  locale: string,
  responseId: string,
  formData: FormData
): Promise<{ error?: string; fieldErrors?: Record<string, string> }> {
  if (!hasLocale(routing.locales, locale) || !isUuid(responseId) || !(formData instanceof FormData)) {
    return { error: "errorGeneric" };
  }
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: response } = await supabase
    .from("responses")
    .select("id, user_id, status, listing_id")
    .eq("id", responseId)
    .eq("user_id", user.id)
    .single();

  if (!response || response.user_id !== user.id) {
    return { error: "errorGeneric" };
  }

  if (response.status !== "pending") {
    return { error: "errorNotPending" };
  }

  const { message, price, fieldErrors } = getOfferFields(formData);
  if (price === undefined || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { data: updated, error: updateError } = await supabase
    .from("responses")
    .update({
      price,
      message,
    })
    .eq("id", responseId)
    .eq("user_id", user.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (updateError) return { error: "errorGeneric" };
  if (!updated) return { error: "errorNotPending" };

  revalidatePath(`/${locale}/listings/${response.listing_id}`);
  return {};
}

const ACCEPT_MESSAGES: Record<string, string> = {
  fr: "J'accepte votre prix.",
  en: "I accept your price.",
  es: "Acepto tu precio.",
  de: "Ich akzeptiere Ihren Preis.",
};

export async function acceptListing(
  locale: string,
  listingId: string
): Promise<{ error?: string }> {
  if (!hasLocale(routing.locales, locale) || !isUuid(listingId)) {
    return { error: "errorGeneric" };
  }
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "errorAuth" };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("user_id, price, status, created_at")
    .eq("id", listingId)
    .single();

  if (!listing) {
    return { error: "errorGeneric" };
  }

  if (!isOpenForOffers(listing)) {
    return { error: "errorListingClosed" };
  }

  if (listing.user_id === user.id) {
    return { error: "errorOwnListing" };
  }

  if (!Number.isInteger(listing.price) || listing.price <= 0) {
    return { error: "errorNoFixedBudget" };
  }

  const { data: response, error: insertError } = await supabase
    .from("responses")
    .insert({
      listing_id: listingId,
      user_id: user.id,
      price: listing.price,
      message: ACCEPT_MESSAGES[locale] || ACCEPT_MESSAGES.en,
    })
    .select("id")
    .single();

  if (insertError || !response) {
    if (insertError?.code === "23505") {
      return { error: "errorAlreadyResponded" };
    }
    return { error: "errorGeneric" };
  }

  const conversation = await getOrCreateConversation(locale, response.id);
  if (!conversation.conversationId) {
    console.error("Could not create conversation for accepted listing");
    revalidatePath(`/${locale}/listings/${listingId}`);
    return { error: "errorGeneric" };
  }

  await notifyOwnerOfAcceptedListing(
    supabase,
    locale,
    listingId,
    listing.user_id,
    user.id,
    listing.price
  ).catch(() => console.error("Could not prepare accepted listing notification"));

  revalidatePath(`/${locale}/listings/${listingId}`);
  return {};
}
