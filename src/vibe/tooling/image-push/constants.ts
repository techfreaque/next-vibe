export const IMAGE_PUSH_ALIAS = "image-push" as const;

export const IMAGE_BUILD_BUILDER = "vibe-image-build";

export const RELEASE_REFS_LABEL = "io.next-vibe.image-push.refs";
export const RELEASE_SCOPE_LABEL = "io.next-vibe.image-push.ha-scope";
/** The site an image holds. Images without it are older than this label. */
export const RELEASE_SITE_LABEL = "io.next-vibe.image-push.site";
export const RELEASE_SOURCE_URL =
  "https://github.com/techfreaque/next-vibe.git";
