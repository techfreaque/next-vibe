export const STORY_IMPORT_MAX_BYTES = 1024 * 1024;
export const STORY_IMPORT_MAX_BASE64_LENGTH =
  Math.ceil(STORY_IMPORT_MAX_BYTES / 3) * 4;
export const STORY_IMPORT_BATCH_SIZE = 16;
export const STORY_IMPORT_PAGE_SIZE = 20;
export const STORY_IMPORT_ESTIMATED_CREDITS = 0;
export const STORY_IMPORT_ACCEPT = ".md,.markdown,.txt";
