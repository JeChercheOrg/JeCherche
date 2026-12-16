import "server-only";
import { Buffer } from "node:buffer";
import sharp from "sharp";

export const MAX_IMAGE_INPUT_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_INPUT_PIXELS = 25_000_000;
const MAX_IMAGE_SIDE = 1920;

const imageFormats = {
  jpeg: { extension: "jpg", contentType: "image/jpeg" },
  png: { extension: "png", contentType: "image/png" },
  webp: { extension: "webp", contentType: "image/webp" },
} as const;

type ImageFormat = keyof typeof imageFormats;
type ImageProcessingResult =
  | ({ ok: true; data: Buffer } & (typeof imageFormats)[ImageFormat])
  | { ok: false; reason: "file-too-large" | "invalid-image" };

const pngSignature = Buffer.from("89504e470d0a1a0a", "hex");
const pngEnd = Buffer.from("0000000049454e44ae426082", "hex");

function identifyImage(data: Buffer): ImageFormat | undefined {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpeg";
  // The decoder can return pixels even if the final PNG chunk was truncated.
  if (data.subarray(0, 8).equals(pngSignature) && data.subarray(-12).equals(pngEnd)) return "png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") {
    return "webp";
  }
}

/** Call on Node.js before uploading; use only the returned bytes, extension and content type. */
export async function processUploadedImage(file: Blob): Promise<ImageProcessingResult> {
  if (file.size > MAX_IMAGE_INPUT_BYTES) return { ok: false, reason: "file-too-large" };
  if (file.size === 0) return { ok: false, reason: "invalid-image" };

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const format = identifyImage(bytes);
    if (!format || file.type !== imageFormats[format].contentType) {
      return { ok: false, reason: "invalid-image" };
    }

    const image = sharp(bytes, { failOn: "warning", limitInputPixels: MAX_IMAGE_INPUT_PIXELS });
    const metadata = await image.metadata();
    if (metadata.format !== format || (metadata.pages ?? 1) > 1) {
      return { ok: false, reason: "invalid-image" };
    }

    // Sharp strips EXIF (including GPS), ICC, IPTC and XMP by default when encoding.
    const data = await image
      .autoOrient()
      .resize(MAX_IMAGE_SIDE, MAX_IMAGE_SIDE, { fit: "inside", withoutEnlargement: true })
      .toFormat(format)
      .toBuffer();

    return { ok: true, data, ...imageFormats[format] };
  } catch {
    return { ok: false, reason: "invalid-image" };
  }
}
