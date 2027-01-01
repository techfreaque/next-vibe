/** Enough to tell JPEG, PNG, WebP, HEIC and AVIF apart. */
const SIGNATURE_BYTES = 12;

/** What is behind a `blob:` picture the browser did not show. */
export interface LocalImageBytes {
  /** 0 when the bytes are empty or no longer readable. */
  size: number;
  mimeType: string | null;
  /** The file's first bytes, other than printable ones as dots. */
  signature: string | null;
}

/** Read a `blob:` address of this page back. */
export async function readLocalImageBytes(
  src: string,
): Promise<LocalImageBytes> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- bytes this page holds itself, nothing is sent
    const blob = await (await fetch(src)).blob();
    const start = new Uint8Array(
      await blob.slice(0, SIGNATURE_BYTES).arrayBuffer(),
    );
    return {
      size: blob.size,
      mimeType: blob.type || null,
      signature: String.fromCharCode(...start).replaceAll(/[^ -~]/g, "."),
    };
  } catch {
    // The address was given up, or the file changed since it was picked.
    return { size: 0, mimeType: null, signature: null };
  }
}
