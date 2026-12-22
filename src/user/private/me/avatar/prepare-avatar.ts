/**
 * Client-side preparation and validation for profile avatar uploads.
 *
 * Phone cameras produce 6-15 MB photos that exceed the 5 MB avatar upload
 * limit (prod kXQWY5BU78aenwUI: 12.76 MB mobile upload from /user/settings
 * rejected with 400 validation error while the widget kept the local preview
 * and showed no error). Downscaling non-GIF images to AVATAR_MAX_EDGE_PX
 * shrinks multi-megabyte photos to tens of kilobytes before upload, and
 * client-side validation catches oversized GIFs or unsupported formats before
 * sending a doomed multipart request.
 */

import { createElement } from "next-vibe/ui/lib/dom";

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_MAX_EDGE_PX = 512;
const AVATAR_LOSSY_QUALITY = 0.85;

const ALLOWED_AVATAR_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export type AvatarValidationErrorKey =
  | "upload.fields.file.validation.imageOnly"
  | "upload.fields.file.validation.unsupportedFormat"
  | "upload.fields.file.validation.maxSize";

export type PreparedAvatarResult =
  | { ok: true; file: File }
  | { ok: false; errorKey: AvatarValidationErrorKey };

function normalizeMimeType(rawType: string): string {
  const mediaType = rawType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return mediaType === "image/jpg" ? "image/jpeg" : mediaType;
}

function fitWithinEdge(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  const longEdge = Math.max(width, height);
  if (longEdge <= maxEdge) {
    return { width, height };
  }
  const scale = maxEdge / longEdge;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function replaceFileExtension(name: string, mimeType: string): string {
  const ext =
    mimeType === "image/png"
      ? "png"
      : mimeType === "image/webp"
        ? "webp"
        : "jpg";
  const dot = name.lastIndexOf(".");
  const stem = dot > 0 ? name.slice(0, dot) : name || "avatar";
  return `${stem}.${ext}`;
}

async function encodeCanvas(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  outputType: string,
  quality?: number,
): Promise<Blob | null> {
  const canvas = createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, outputType, quality);
  });
  canvas.width = 0;
  canvas.height = 0;
  return blob && blob.type === outputType ? blob : null;
}

async function downscaleAvatarImage(
  file: File,
  mimeType: string,
): Promise<File | null> {
  if (mimeType === "image/gif" || typeof createImageBitmap !== "function") {
    return null;
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return null;
  }
  try {
    if (bitmap.width <= 0 || bitmap.height <= 0) {
      return null;
    }
    const target = fitWithinEdge(
      bitmap.width,
      bitmap.height,
      AVATAR_MAX_EDGE_PX,
    );
    const needsResize =
      target.width !== bitmap.width || target.height !== bitmap.height;
    if (!needsResize && file.size <= AVATAR_MAX_BYTES) {
      return null;
    }
    const firstBlob = await encodeCanvas(
      bitmap,
      target.width,
      target.height,
      mimeType,
      mimeType === "image/png" ? undefined : AVATAR_LOSSY_QUALITY,
    );
    if (
      firstBlob &&
      firstBlob.size <= AVATAR_MAX_BYTES &&
      (firstBlob.size < file.size || file.size > AVATAR_MAX_BYTES)
    ) {
      return new File(
        [firstBlob],
        replaceFileExtension(file.name, firstBlob.type),
        { type: firstBlob.type },
      );
    }
    // Fallback for oversized PNG/WebP that still exceeded the limit: re-encode as JPEG.
    if (file.size > AVATAR_MAX_BYTES && mimeType !== "image/jpeg") {
      const jpegBlob = await encodeCanvas(
        bitmap,
        target.width,
        target.height,
        "image/jpeg",
        AVATAR_LOSSY_QUALITY,
      );
      if (jpegBlob && jpegBlob.size <= AVATAR_MAX_BYTES) {
        return new File(
          [jpegBlob],
          replaceFileExtension(file.name, "image/jpeg"),
          { type: "image/jpeg" },
        );
      }
    }
    return null;
  } finally {
    bitmap.close();
  }
}

/**
 * Validate and, when possible in the browser, downscale an avatar image so it
 * fits the server's 5 MB / allowed-format constraints before uploading.
 */
export async function prepareAvatarFile(
  file: File,
): Promise<PreparedAvatarResult> {
  const mimeType = normalizeMimeType(file.type);
  if (!mimeType.startsWith("image/")) {
    return { ok: false, errorKey: "upload.fields.file.validation.imageOnly" };
  }
  if (!ALLOWED_AVATAR_MIME_TYPES.has(mimeType)) {
    return {
      ok: false,
      errorKey: "upload.fields.file.validation.unsupportedFormat",
    };
  }

  const downscaled = await downscaleAvatarImage(file, mimeType);
  const candidate =
    downscaled ??
    (file.type !== mimeType
      ? new File([file], file.name, { type: mimeType })
      : file);

  if (candidate.size > AVATAR_MAX_BYTES) {
    return { ok: false, errorKey: "upload.fields.file.validation.maxSize" };
  }

  return { ok: true, file: candidate };
}
