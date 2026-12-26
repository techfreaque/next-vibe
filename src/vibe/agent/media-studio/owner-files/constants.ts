/** Admin tools: list an owner's generated files, and sign a link to one of them. */
export const MEDIA_OWNER_FILES_ALIAS = "media-owner-files" as const;
export const MEDIA_LINK_ALIAS = "media-link" as const;

/** Stored files read per page (each one costs a metadata read in storage). */
export const MEDIA_OWNER_FILES_PAGE_SIZE = 25;

export const OWNER_FILE_KINDS = ["image", "video", "audio", "other"] as const;
/** What the searched value turned out to be. */
export const OWNER_FILE_LOOKUPS = [
  "user",
  "lead",
  "generation",
  "charge",
] as const;
/**
 * How model and charge were found: from the generation's own record, or, for
 * incognito files (no record on our side), from the charge of the same chat
 * booked right after the file was stored.
 */
export const OWNER_FILE_CHARGE_SOURCES = ["record", "time"] as const;
