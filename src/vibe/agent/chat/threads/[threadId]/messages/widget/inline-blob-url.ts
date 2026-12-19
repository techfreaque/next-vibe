import { useEffect, useRef, useState } from "react";

/**
 * A blob: URL for inline attachment bytes (incognito messages keep their
 * files in the browser). The URL on screen is revoked only after a newer one
 * replaced it, or on unmount: revoking it in the decode effect's cleanup
 * failed an <img> that was still loading it whenever the effect re-ran
 * (prod W02o2NYy06N3aZDj, Firefox "Resource failed to load" on a blob:
 * image). `decode` may change identity every render; it never re-runs the
 * decode.
 */
export function useInlineBlobUrl({
  data,
  mimeType,
  decode,
}: {
  data: string | null;
  mimeType: string;
  decode: (data: string, mimeType: string) => string | null;
}): string | null {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const decodeRef = useRef(decode);
  useEffect(() => {
    decodeRef.current = decode;
  }, [decode]);

  useEffect(() => {
    if (!data) {
      return undefined;
    }
    const run = { cancelled: false };
    // Decode off the effect body (microtask).
    void Promise.resolve().then(() => {
      if (run.cancelled) {
        return;
      }
      const url = decodeRef.current(data, mimeType);
      if (url) {
        setBlobUrl(url);
      }
      return;
    });
    return (): void => {
      run.cancelled = true;
    };
  }, [data, mimeType]);

  useEffect(() => {
    if (!blobUrl) {
      return undefined;
    }
    return (): void => {
      URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  return blobUrl;
}
