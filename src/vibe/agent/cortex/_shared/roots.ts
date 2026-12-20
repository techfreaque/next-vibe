import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "../i18n";

/** Reserved mount prefixes - these paths resolve to existing tables, not cortex_nodes */
export const VIRTUAL_MOUNTS = [
  "/threads",
  "/skills",
  "/favorites",
  "/tasks",
  "/uploads",
  "/searches",
  "/gens",
  "/ssh",
] as const;

/** The document workspace prefix - canonical English, stored in cortex_nodes */
export const DOCUMENTS_PREFIX = "/documents";

/** The memories prefix - canonical English, stored in cortex_nodes */
export const MEMORIES_PREFIX = "/memories";

/** All native writable prefixes (stored in cortex_nodes, not virtual mounts) */
export const NATIVE_WRITABLE_PREFIXES = [
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
] as const;

/**
 * Get the locale-aware roots for memories and documents.
 * These are the paths users and AI should use in their locale.
 * Cached per-locale to avoid repeated i18n lookups.
 */
export function getLocaleRootsSync(locale: CountryLanguage): {
  memories: string;
  documents: string;
} {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    memories: `/${t("scaffold.roots.memories")}`,
    documents: `/${t("scaffold.roots.documents")}`,
  };
}
