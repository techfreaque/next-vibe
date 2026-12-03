/** CLI / MCP / AI tool name of the Media Studio history. */
export const MEDIA_HISTORY_ALIAS = "media-history" as const;
export const MEDIA_DELETE_ALIAS = "media-delete" as const;
export const MEDIA_HISTORY_SOURCES = ["studio", "chat", "api"] as const;

/** Page size on a create page and the most one request may ask for. */
export const MEDIA_HISTORY_PAGE_SIZE = 12;
export const MEDIA_HISTORY_MAX_LIMIT = 48;
