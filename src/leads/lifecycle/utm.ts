/**
 * UTM tags on lifecycle mail links. Every CTA carries
 * utm_source=lifecycle + utm_campaign=<copy id>, so the /track redirect can
 * record which lifecycle mail (and which variant) was clicked.
 */

/** utm_source of every lifecycle CTA. */
export const LIFECYCLE_UTM_SOURCE = "lifecycle";

/** Copy ids are short kebab-case slugs (signup-day-1, win-back, ...). */
const COPY_ID = /^[a-z0-9-]{1,64}$/;

/**
 * Copy id of a lifecycle link (its utm_campaign), or null when the URL is not
 * a lifecycle CTA. Accepts absolute and app-relative URLs.
 */
export function lifecycleCopyIdFromUrl(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url, "https://lifecycle.invalid");
  } catch {
    return null;
  }
  if (parsed.searchParams.get("utm_source") !== LIFECYCLE_UTM_SOURCE) {
    return null;
  }
  const id = parsed.searchParams.get("utm_campaign");
  return id && COPY_ID.test(id) ? id : null;
}
