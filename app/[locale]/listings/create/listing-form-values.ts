export const TITLE_MAX = 90;
export const DESCRIPTION_MAX = 2_000;
export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const LISTING_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function listingCharacterCount(value: string) {
  return [...value.trim()].length;
}

export function parseListingBudget(value: FormDataEntryValue | null): number | undefined {
  if (value === null) return 0;
  if (typeof value !== "string") return;
  const amount = value.trim();
  if (!amount) return 0;
  if (amount.length > 32 || !/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(amount)) return;
  const cents = Math.round(Number(amount.replace(",", ".")) * 100);
  if (cents <= 2_147_483_647) return cents;
}

export function listingImageError(count: number, files: File[]) {
  if (count > MAX_IMAGES) return "imageLimitError";
  for (const file of files) {
    if (!LISTING_IMAGE_TYPES.includes(file.type) || file.size === 0) return "imageFormatError";
    if (file.size > MAX_IMAGE_BYTES) return "imageSizeError";
  }
}
