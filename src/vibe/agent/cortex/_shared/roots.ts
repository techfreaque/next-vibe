import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { type CortexTranslationKey, scopedTranslation } from "../i18n";

/** The document workspace prefix - canonical English, stored in cortex_nodes */
export const DOCUMENTS_PREFIX = "/documents";

/** The memories prefix - canonical English, stored in cortex_nodes */
export const MEMORIES_PREFIX = "/memories";

/** What belongs to the person (stored in cortex_nodes), in display order. */
export const NATIVE_WRITABLE_PREFIXES = [
  MEMORIES_PREFIX,
  DOCUMENTS_PREFIX,
] as const;

/** What other parts of the app hold, shown as folders, in display order. */
export const VIRTUAL_MOUNTS = [
  "/threads",
  "/uploads",
  "/gens",
  "/searches",
  "/skills",
  "/favorites",
  "/tasks",
  "/ssh",
] as const;

/** Virtual mounts that support write-through (write/edit/delete/move) */
export const WRITABLE_MOUNTS = ["/skills", "/ssh"] as const;

export type CortexRoot =
  | (typeof NATIVE_WRITABLE_PREFIXES)[number]
  | (typeof VIRTUAL_MOUNTS)[number];

/** Every top folder, in the order every surface shows them. */
export const CORTEX_ROOTS: readonly CortexRoot[] = [
  ...NATIVE_WRITABLE_PREFIXES,
  ...VIRTUAL_MOUNTS,
];

/** The look of each top folder on every surface. A root without one does not compile. */
const ROOT_LOOK = {
  "/memories": { icon: "brain", emoji: "🧠" },
  "/documents": { icon: "file-text", emoji: "📄" },
  "/threads": { icon: "message-square", emoji: "💬" },
  "/uploads": { icon: "paperclip", emoji: "📎" },
  "/gens": { icon: "image", emoji: "✨" },
  "/searches": { icon: "search", emoji: "🔍" },
  "/skills": { icon: "zap", emoji: "⚡" },
  "/favorites": { icon: "star", emoji: "⭐" },
  "/tasks": { icon: "square-check", emoji: "✅" },
  "/ssh": { icon: "server", emoji: "🖥️" },
} as const satisfies Record<CortexRoot, { icon: IconKey; emoji: string }>;

/** What a person calls a folder. A folder that is not listed keeps its own name. */
const FOLDER_NAMES: Partial<Record<string, CortexTranslationKey>> = {
  "/memories": "folderNames.memories",
  "/documents": "folderNames.documents",
  "/threads": "folderNames.threads",
  "/uploads": "folderNames.uploads",
  "/gens": "folderNames.gens",
  "/searches": "folderNames.searches",
  "/skills": "folderNames.skills",
  "/favorites": "folderNames.favorites",
  "/tasks": "folderNames.tasks",
  "/ssh": "folderNames.ssh",
  "/memories/identity": "folderNames.identity",
  "/memories/expertise": "folderNames.expertise",
  "/memories/context": "folderNames.context",
  "/memories/life": "folderNames.life",
  "/documents/inbox": "folderNames.inbox",
  "/documents/projects": "folderNames.projects",
  "/documents/knowledge": "folderNames.knowledge",
  "/documents/journal": "folderNames.journal",
  "/documents/templates": "folderNames.templates",
  "/documents/media": "folderNames.media",
  "/documents/dream-log": "folderNames.dreamLog",
  "/threads/private": "folderNames.private",
  "/threads/shared": "folderNames.shared",
  "/threads/public": "folderNames.public",
  "/threads/cron": "folderNames.background",
  "/uploads/images": "folderNames.images",
  "/uploads/documents": "folderNames.documents",
  "/uploads/audio": "folderNames.audio",
  "/uploads/video": "folderNames.video",
  "/uploads/other": "folderNames.other",
  "/gens/images": "folderNames.images",
  "/gens/audio": "folderNames.audio",
  "/gens/video": "folderNames.video",
};

const FOLDER_ORDER = Object.keys(FOLDER_NAMES);

function folderRank(path: string): number {
  const at = FOLDER_ORDER.indexOf(path);
  return at === -1 ? FOLDER_ORDER.length : at;
}

/** Known folders in their usual order, all others behind them. */
export function compareFolders(a: string, b: string): number {
  return folderRank(a) - folderRank(b) || a.localeCompare(b);
}

/** "/a/b" as ["/a", "/a/b"]. */
export function foldersTo(path: string): string[] {
  const folders: string[] = [];
  for (const part of path.split("/").filter(Boolean)) {
    folders.push(`${folders.at(-1) ?? ""}/${part}`);
  }
  return folders;
}

/** What each top folder holds, in one sentence. A root without one does not compile. */
const ROOT_PURPOSES = {
  "/memories": "folderPurposes.memories",
  "/documents": "folderPurposes.documents",
  "/threads": "folderPurposes.threads",
  "/uploads": "folderPurposes.uploads",
  "/gens": "folderPurposes.gens",
  "/searches": "folderPurposes.searches",
  "/skills": "folderPurposes.skills",
  "/favorites": "folderPurposes.favorites",
  "/tasks": "folderPurposes.tasks",
  "/ssh": "folderPurposes.ssh",
} as const satisfies Record<CortexRoot, CortexTranslationKey>;

/** What a top folder is for. */
export function cortexRootPurpose(
  path: string,
  locale: CountryLanguage,
): string | undefined {
  const root = CORTEX_ROOTS.find((entry) => entry === path);
  return root && scopedTranslation.scopedT(locale).t(ROOT_PURPOSES[root]);
}

/** The person's own files: they can be written, moved and deleted here. */
export function isOwnCortexPath(path: string): boolean {
  return NATIVE_WRITABLE_PREFIXES.some(
    (root) => path === root || path.startsWith(`${root}/`),
  );
}

/** The top folder a path lies in. */
export function cortexRootOf(path: string | undefined): CortexRoot | undefined {
  const top = `/${path?.split("/").find(Boolean) ?? ""}`;
  return CORTEX_ROOTS.find((root) => root === top);
}

/** The icon of the top folder a path lies in. */
export function resolveCortexIcon(
  path: string | undefined,
): (typeof ROOT_LOOK)[CortexRoot]["icon"] | undefined {
  const root = cortexRootOf(path);
  return root && ROOT_LOOK[root].icon;
}

/** The same in a terminal. */
export function cortexRootEmoji(path: string): string {
  const root = cortexRootOf(path);
  return root ? ROOT_LOOK[root].emoji : "📁";
}

/** Where kept pictures, sounds and videos go, by month. */
const KEPT_MEDIA_PREFIX = "/documents/media";

/** A month folder: "2026-12". */
const MONTH = /^(\d{4})-(\d{2})$/;

/**
 * A folder as a person calls it, in their language. The path stays English.
 * `ownName`: what the folder is called when the path holds an id.
 */
export function cortexFolderName(
  path: string,
  locale: CountryLanguage,
  ownName?: string,
): string {
  const key = FOLDER_NAMES[path];
  if (key) {
    return scopedTranslation.scopedT(locale).t(key);
  }
  const last = path.split("/").findLast(Boolean) ?? path;
  const [, year, month] = MONTH.exec(last) ?? [];
  return year &&
    month &&
    (!isOwnCortexPath(path) || path.startsWith(`${KEPT_MEDIA_PREFIX}/`))
    ? new Intl.DateTimeFormat(stableIntlLocale(locale), {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${year}-${month}-01`))
    : isOwnCortexPath(path)
      ? readableName(last)
      : (ownName ?? last);
}

/** What a file is and where it lies: "Documents / Moving", "Chats". */
export function cortexPlaceName(path: string, locale: CountryLanguage): string {
  const folder = path.slice(0, path.lastIndexOf("/"));
  const root = cortexRootOf(path);
  return [
    ...new Set([
      ...(root ? [cortexFolderName(root, locale)] : []),
      ...(isOwnCortexPath(path) ? [cortexFolderName(folder, locale)] : []),
    ]),
  ].join(" / ");
}

/** "tax-return-2026" as a person writes it: "Tax return 2026". */
export function readableName(name: string): string {
  const words = name
    // The hyphens of a date stay.
    .replaceAll(/(?<!\d)[-_]+|[-_]+(?!\d)/g, " ")
    .trim();
  return words === "" ? name : words.charAt(0).toUpperCase() + words.slice(1);
}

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
