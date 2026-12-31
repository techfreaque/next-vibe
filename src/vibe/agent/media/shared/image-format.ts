/**
 * Output formats and limits of the free image tools (concat_image,
 * crop_image) and the resize step of upscale_image.
 *
 * Client-safe: no server-only imports.
 */

/** Formats an image tool can write. PNG is lossless, WebP is smaller, JPEG opens everywhere. */
export const IMAGE_OUTPUT_FORMATS = ["png", "webp", "jpeg"] as const;
export type ImageOutputFormat = (typeof IMAGE_OUTPUT_FORMATS)[number];
export const DEFAULT_IMAGE_OUTPUT_FORMAT: ImageOutputFormat = "webp";

/** Longest side any tool writes (WebP stops at 16383). */
export const IMAGE_TOOL_MAX_SIDE = 16_000;

/** Most pixels any tool reads or writes per image (about 40 megapixels). */
export const IMAGE_TOOL_MAX_PIXELS = 40_000_000;

/** Largest target width or height a caller may ask for. */
export const IMAGE_TOOL_MAX_TARGET_SIDE = 8192;

/** Most input bytes per image. */
export const IMAGE_TOOL_MAX_INPUT_BYTES = 50 * 1024 * 1024;

export const IMAGE_OUTPUT_MIME: Readonly<Record<ImageOutputFormat, string>> = {
  png: "image/png",
  webp: "image/webp",
  jpeg: "image/jpeg",
};

/** "#rgb", "#rrggbb" or "#rrggbbaa"; "transparent" = no fill. */
export const IMAGE_BACKGROUND_PATTERN =
  /^(?:transparent|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8})$/;

/** Retain the shape of an image background without recording its value. */
export function imageBackgroundStringFormat(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "empty";
  }
  if (IMAGE_BACKGROUND_PATTERN.test(trimmed)) {
    return trimmed === value ? "supported" : "surrounding-whitespace";
  }
  if (/^%23[\da-f]+$/i.test(trimmed)) {
    return "encoded-hex-prefix";
  }
  if (/^(?:rgb|hsl)a?\(/i.test(trimmed)) {
    return "css-function";
  }
  if (/^(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(trimmed)) {
    return "hex-without-prefix";
  }
  return /^[a-z-]+$/i.test(trimmed) ? "color-keyword" : "other-text";
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  alpha: number;
}

/** A background value (see IMAGE_BACKGROUND_PATTERN) as an RGBA colour. */
export function parseImageBackground(value: string): RgbaColor {
  if (value === "transparent" || !IMAGE_BACKGROUND_PATTERN.test(value)) {
    return { r: 0, g: 0, b: 0, alpha: 0 };
  }
  const hex =
    value.length === 4
      ? value
          .slice(1)
          .split("")
          .map((digit) => digit + digit)
          .join("")
      : value.slice(1);
  const channel = (offset: number): number =>
    Number.parseInt(hex.slice(offset, offset + 2), 16);
  return {
    r: channel(0),
    g: channel(2),
    b: channel(4),
    alpha: hex.length === 8 ? Math.round((channel(6) / 255) * 100) / 100 : 1,
  };
}
