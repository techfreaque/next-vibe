/** Enough to tell JPEG, PNG, WebP, HEIC and AVIF apart. */
const SIGNATURE_BYTES = 12;

/** What is behind a picture of this page's own that the browser did not show. */
export interface LocalImageBytes {
  /** 0 when the bytes are empty or no longer readable. */
  size: number;
  mimeType: string | null;
  /** The file's first bytes, other than printable ones as dots. */
  signature: string | null;
  /** The same picture decoded in a fresh element: it was not the file. */
  decodesAgain: boolean;
}

/** The bytes of a `blob:` or an embedded base64 `data:` address. */
async function bytesBehind(src: string): Promise<Blob> {
  const embedded = /^data:([^;,]*);base64,(.*)$/.exec(src);
  if (embedded) {
    const bytes = Uint8Array.from(atob(embedded[2] ?? ""), (char) =>
      char.charCodeAt(0),
    );
    return new Blob([bytes], { type: embedded[1] });
  }
  // oxlint-disable-next-line restricted/no-raw-fetch -- bytes this page holds itself, nothing is sent
  return (await fetch(src)).blob();
}

async function decodes(src: string): Promise<boolean> {
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    return true;
  } catch {
    return false;
  }
}

/** Read a local picture back and try it once more. */
export async function readLocalImageBytes(
  src: string,
): Promise<LocalImageBytes> {
  try {
    const blob = await bytesBehind(src);
    const start = new Uint8Array(
      await blob.slice(0, SIGNATURE_BYTES).arrayBuffer(),
    );
    return {
      size: blob.size,
      mimeType: blob.type || null,
      signature: String.fromCharCode(...start).replaceAll(/[^ -~]/g, "."),
      decodesAgain: await decodes(src),
    };
  } catch {
    // The address was given up, or the file changed since it was picked.
    return { size: 0, mimeType: null, signature: null, decodesAgain: false };
  }
}
