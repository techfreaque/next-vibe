/**
 * Pictures that no longer exist but are stored as link previews in posts and
 * chats elsewhere. They keep answering with the general share picture.
 *
 * src/proxy.ts lists the same paths in its matcher: Next reads the matcher at
 * build time, so it cannot import this list. The public-images test compares
 * the two.
 */
export const RETIRED_SHARE_IMAGE_PATHS: ReadonlySet<string> = new Set([
  "/images/careers-hero.jpg",
  "/images/home-hero.jpg",
  "/images/imprint-hero.jpg",
  "/images/not-found.jpg",
  "/images/privacy-hero.jpg",
  "/images/share-wordmark.jpg",
  "/images/terms-hero.jpg",
]);

export const RETIRED_SHARE_IMAGE_TARGET = "/og-image.jpg";
