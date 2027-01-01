import "server-only";

/** Wide enough for print at the size a letterhead shows, small enough for a row. */
const LOGO_BOX = { width: 900, height: 360 } as const;
const JPEG_DATA_URL = "data:image/jpeg;base64,";

/**
 * The chosen picture as a JPEG on white, as paper shows it. A PDF takes JPEG
 * bytes as they are. Null when the file is no picture.
 */
export async function toCompanyLogo(base64: string): Promise<string | null> {
  const { default: sharp } = await import("sharp");
  try {
    const jpeg = await sharp(Buffer.from(base64, "base64"))
      .rotate()
      .trim()
      .resize({ ...LOGO_BOX, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .toColourspace("srgb")
      .jpeg({ quality: 88 })
      .toBuffer();
    return `${JPEG_DATA_URL}${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** JPEG bytes of a stored logo, with the size the PDF needs. */
export async function readCompanyLogo(
  logoUrl: string | null | undefined,
): Promise<{ jpeg: Uint8Array; width: number; height: number } | null> {
  if (!logoUrl?.startsWith(JPEG_DATA_URL)) {
    return null;
  }
  const jpeg = Buffer.from(logoUrl.slice(JPEG_DATA_URL.length), "base64");
  const { default: sharp } = await import("sharp");
  const { width, height } = await sharp(jpeg).metadata();
  return { jpeg, width, height };
}
