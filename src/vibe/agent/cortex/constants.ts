export const CORTEX_MAX_PATH_LENGTH = 1024;
export const CORTEX_COLLECTION = "cortex";

/**
 * Cortex Tool Aliases
 */
export const CORTEX_LIST_ALIAS = "cortex-list";
export const CORTEX_READ_ALIAS = "cortex-read";
export const CORTEX_WRITE_ALIAS = "cortex-write";
export const CORTEX_EDIT_ALIAS = "cortex-edit";
export const CORTEX_REVERT_ALIAS = "cortex-revert";
export const CORTEX_HISTORY_ALIAS = "cortex-history";
export const CORTEX_REVISION_ALIAS = "cortex-revision";
export const CORTEX_RESTORE_ALIAS = "cortex-restore";
export const CORTEX_CHANGES_ALIAS = "cortex-changes";
export const CORTEX_UNDO_ALIAS = "cortex-undo";
export const CORTEX_TRASH_ALIAS = "cortex-trash";
export const CORTEX_TRASH_DELETE_ALIAS = "cortex-trash-delete";
export const CORTEX_MKDIR_ALIAS = "cortex-mkdir";
export const CORTEX_MOVE_ALIAS = "cortex-move";
export const CORTEX_DELETE_ALIAS = "cortex-delete";
export const CORTEX_TREE_ALIAS = "cortex-tree";
export const CORTEX_SEARCH_ALIAS = "cortex-search";
export const CORTEX_EXEC_ALIAS = "cortex-exec";
export const CORTEX_TERMINALS_ALIAS = "cortex-terminals";
export const CORTEX_SAVE_MEDIA_ALIAS = "cortex-save-media";
export const CORTEX_PROTECT_ALIAS = "cortex-protect";
export const CORTEX_AUDIT_ALIAS = "cortex-audit";
/** Existing files a request may change without the user having named them. */
export const UNNAMED_CHANGES = 5;
export const CORTEX_PROPOSE_ALIAS = "cortex-propose";
export const CORTEX_PREVIEW_ALIAS = "cortex-preview";
export const CORTEX_DREAM_LINE_ALIAS = "cortex-dream-line";
export const CORTEX_LAST_DREAM_ALIAS = "cortex-last-dream";
/** The tools whose approval card shows what they change. */
export const CORTEX_PREVIEWED_ALIASES: readonly string[] = [
  CORTEX_EDIT_ALIAS,
  CORTEX_WRITE_ALIAS,
  CORTEX_DELETE_ALIAS,
  CORTEX_MOVE_ALIAS,
];
export const CORTEX_PIN_ALIAS = "cortex-pin";
export const CORTEX_RULES_ALIAS = "cortex-rules";

/**
 * Folder-type icon mapping for dynamicIcon on cortex endpoint definitions.
 * Maps mount path prefixes to their specific IconKey.
 */
export const CORTEX_FOLDER_ICONS = {
  memories: "brain",
  documents: "file-text",
  threads: "message-square",
  skills: "zap",
  tasks: "square-check",
} as const;

/**
 * Resolve the icon for a cortex path based on its mount prefix.
 * Used by dynamicIcon on cortex definitions.
 * Returns undefined for unknown paths (falls back to definition's static icon).
 */
export function resolveCortexIcon(
  path: string | undefined,
): (typeof CORTEX_FOLDER_ICONS)[keyof typeof CORTEX_FOLDER_ICONS] | undefined {
  if (!path) {
    return undefined;
  }
  const segment = path.replace(/^\//, "").split("/")[0];
  if (!segment) {
    return undefined;
  }
  const icons: Record<
    string,
    (typeof CORTEX_FOLDER_ICONS)[keyof typeof CORTEX_FOLDER_ICONS] | undefined
  > = CORTEX_FOLDER_ICONS;
  return icons[segment];
}
