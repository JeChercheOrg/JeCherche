export function isUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}

export function isMessageCursor(value: unknown): value is string {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) ||
      !Number.isFinite(Date.parse(value))) return false;
  const date = value.slice(0, 10);
  return new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
}

export function isMessageLimit(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 100;
}

export function parseOfferPrice(value: unknown, maxCents = 2_147_483_647): number | undefined {
  if (typeof value !== "string" || value.length > 32 ||
      !/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(value.trim())) return;
  const cents = Math.round(Number(value.trim().replace(",", ".")) * 100);
  if (cents > 0 && cents <= maxCents) return cents;
}

const imageExtensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export async function offerImageExtension(file: File) {
  if (!Object.hasOwn(imageExtensions, file.type)) return;
  const type = file.type as keyof typeof imageExtensions;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (signature: number[], offset = 0) =>
    signature.every((byte, index) => bytes[offset + index] === byte);

  if (type === "image/jpeg" && matches([0xff, 0xd8, 0xff]) ||
      type === "image/png" && matches([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
      type === "image/webp" && matches([0x52, 0x49, 0x46, 0x46]) && matches([0x57, 0x45, 0x42, 0x50], 8)) {
    return imageExtensions[type];
  }
}
