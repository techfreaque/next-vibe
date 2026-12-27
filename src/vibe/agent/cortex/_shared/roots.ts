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

/** The names both roots have in some language. roots.test.ts compares them with the translations. */
const TRANSLATED_ROOTS = new Map([
  ["erinnerungen", MEMORIES_PREFIX],
  ["memoires", MEMORIES_PREFIX],
  ["मेमोरी", MEMORIES_PREFIX],
  ["wspomnienia", MEMORIES_PREFIX],
  ["memórias", MEMORIES_PREFIX],
  ["pamäte", MEMORIES_PREFIX],
  ["dokumente", DOCUMENTS_PREFIX],
  ["दस्तावेज़", DOCUMENTS_PREFIX],
  ["dokumenty", DOCUMENTS_PREFIX],
  ["documentos", DOCUMENTS_PREFIX],
]);

/**
 * The path as every result and file page spells it. A model may name a file
 * with the root of the chat's language ("/dokumente/plan.md"): the title of its
 * call and the file shown below it have to say the same.
 */
export function shownPath(path: string): string {
  const [root = "", ...rest] = path.replace(/^\//, "").split("/");
  const canonical = TRANSLATED_ROOTS.get(root.normalize("NFC"));
  return canonical ? [canonical, ...rest].join("/") : path;
}
