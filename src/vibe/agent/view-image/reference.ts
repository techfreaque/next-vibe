import { z } from "zod";

import { isStorageUrl } from "../chat/storage/storage-url";

export const VIEW_IMAGE_REFERENCE_HINT =
  "Copy the image URL from a previous tool result. Use a thread storage URL, a Cortex image upload path, or a base64 image.";

const inlineImage = /^data:image\/[a-z0-9.+-]+(?:;[^;,]+)*;base64,./i;
const cortexImage = /^\/uploads\/images\/[\w-]+\/[\w-]+\.md$/;

function isStoredImageReference(value: string): boolean {
  if (
    isStorageUrl(value) ||
    inlineImage.test(value) ||
    cortexImage.test(value)
  ) {
    return true;
  }
  const url = URL.parse(value);
  return (
    !!url &&
    (url.protocol === "https:" || url.protocol === "http:") &&
    cortexImage.test(url.pathname)
  );
}

/** Direct callers may also submit a public HTTP link, subject to the fetch guard. */
export const viewImageReferenceSchema = z.string().refine(
  (value) => {
    const url = URL.parse(value);
    return (
      isStoredImageReference(value) ||
      url?.protocol === "https:" ||
      url?.protocol === "http:"
    );
  },
  {
    message:
      "Use a stored image reference, a base64 image, or an HTTP or HTTPS image URL.",
  },
);

export const viewImageToolReferenceSchema = z
  .string()
  .refine(isStoredImageReference, { message: VIEW_IMAGE_REFERENCE_HINT });
