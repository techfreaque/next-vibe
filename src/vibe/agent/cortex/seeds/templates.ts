/* eslint-disable i18next/no-literal-string */
/**
 * Locale-aware Cortex Templates
 *
 * Template paths are canonical English (/memories/identity/..., /documents/templates/...)
 * so they match DB storage. Content is fully translated per locale.
 *
 * Memory templates (seedOnlyNew): scaffold files shown in /memories/ until user writes them.
 * Document templates (updateIfUnchanged): shown in /documents/templates/ until user writes them.
 * Default scaffold dirs: virtual directories shown in /documents/ and /memories/ until user creates real ones.
 *
 * Nothing is written to DB. Everything resolves at request time.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { CortexViewType } from "../enum";
import { scopedTranslation } from "../i18n";
import type { CortexSeedItem } from "./types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DefaultDocumentDir {
  /** Canonical path (e.g. /documents/inbox) */
  path: string;
  purpose: string;
  icon: string;
  viewType: string;
}

export interface DefaultMemoryDir {
  /** Canonical path (e.g. /memories/identity) */
  dirPath: string;
  purpose: string;
}

// ─── The files every account has ──────────────────────────────────────────────

/** Id and stored path (English in every language), by translation key. */
const MEMORY_FILES = [
  {
    key: "templates.memories.identity.name",
    id: "memory-identity-name",
    path: "/memories/identity/name.md",
  },
  {
    key: "templates.memories.identity.role",
    id: "memory-identity-role",
    path: "/memories/identity/role.md",
  },
  {
    key: "templates.memories.identity.goals",
    id: "memory-identity-goals",
    path: "/memories/identity/goals.md",
  },
  {
    key: "templates.memories.identity.communication",
    id: "memory-identity-communication",
    path: "/memories/identity/communication.md",
  },
  {
    key: "templates.memories.expertise.skills",
    id: "memory-expertise-skills",
    path: "/memories/expertise/skills.md",
  },
  {
    key: "templates.memories.expertise.tools",
    id: "memory-expertise-tools",
    path: "/memories/expertise/tools.md",
  },
  {
    key: "templates.memories.expertise.background",
    id: "memory-expertise-background",
    path: "/memories/expertise/background.md",
  },
  {
    key: "templates.memories.context.projects",
    id: "memory-context-projects",
    path: "/memories/context/projects.md",
  },
  {
    key: "templates.memories.context.preferences",
    id: "memory-context-preferences",
    path: "/memories/context/preferences.md",
  },
  {
    key: "templates.memories.context.constraints",
    id: "memory-context-constraints",
    path: "/memories/context/constraints.md",
  },
  {
    key: "templates.memories.life.career",
    id: "memory-life-career",
    path: "/memories/life/career.md",
  },
  {
    key: "templates.memories.life.health",
    id: "memory-life-health",
    path: "/memories/life/health.md",
  },
  {
    key: "templates.memories.life.relationships",
    id: "memory-life-relationships",
    path: "/memories/life/relationships.md",
  },
  {
    key: "templates.memories.life.finances",
    id: "memory-life-finances",
    path: "/memories/life/finances.md",
  },
  {
    key: "templates.memories.life.growth",
    id: "memory-life-growth",
    path: "/memories/life/growth.md",
  },
  {
    key: "templates.memories.life.purpose",
    id: "memory-life-purpose",
    path: "/memories/life/purpose.md",
  },
] as const;

const DOCUMENT_FILES = [
  {
    key: "templates.documents.meetingNotes",
    id: "doc-template-meetingNotes",
    path: "/documents/templates/meeting-notes.md",
  },
  {
    key: "templates.documents.projectBrief",
    id: "doc-template-projectBrief",
    path: "/documents/templates/project-brief.md",
  },
  {
    key: "templates.documents.weeklyReview",
    id: "doc-template-weeklyReview",
    path: "/documents/templates/weekly-review.md",
  },
  {
    key: "templates.documents.decisionLog",
    id: "doc-template-decisionLog",
    path: "/documents/templates/decision-log.md",
  },
  {
    key: "templates.documents.knowledgeArticle",
    id: "doc-template-knowledgeArticle",
    path: "/documents/templates/knowledge-article.md",
  },
] as const;

/** What a person calls one of these files, in their language. */
export function templateFileName(
  path: string,
  locale: CountryLanguage,
): string | undefined {
  const { t } = scopedTranslation.scopedT(locale);
  const file = [...MEMORY_FILES, ...DOCUMENT_FILES].find(
    (known) => known.path === path,
  );
  return file && t(`${file.key}.name`);
}

/** The empty notes about the person: written once, never overwritten. */
export function getMemoryTemplates(locale: CountryLanguage): CortexSeedItem[] {
  const { t } = scopedTranslation.scopedT(locale);
  return MEMORY_FILES.map(({ key, id, path }) => ({
    id,
    path,
    content: t(`${key}.content`),
    seedOnlyNew: true,
  }));
}

/** Document templates, updated while the person has not changed them. */
export function getDocumentTemplates(
  locale: CountryLanguage,
): CortexSeedItem[] {
  const { t } = scopedTranslation.scopedT(locale);
  return DOCUMENT_FILES.map(({ key, id, path }) => ({
    id,
    path,
    content: t(`${key}.content`),
    updateIfUnchanged: true,
  }));
}

/**
 * Returns all templates (memory scaffolds + document templates).
 */
export function getAllTemplates(locale: CountryLanguage): CortexSeedItem[] {
  return [...getMemoryTemplates(locale), ...getDocumentTemplates(locale)];
}

// ─── Default Scaffold Dirs ────────────────────────────────────────────────────

/**
 * Returns the default /documents/ subdirectory definitions for the given locale.
 * Paths are canonical (/documents/inbox); purpose/icon are localized.
 * These are virtual - shown in listings until the user creates real dirs.
 */
export function getDefaultDocumentDirs(
  locale: CountryLanguage,
): DefaultDocumentDir[] {
  const { t } = scopedTranslation.scopedT(locale);

  const keys = [
    "inbox",
    "projects",
    "knowledge",
    "journal",
    "templates",
  ] as const;
  const viewTypes: Record<(typeof keys)[number], string> = {
    inbox: CortexViewType.LIST,
    projects: CortexViewType.LIST,
    knowledge: CortexViewType.WIKI,
    journal: CortexViewType.LIST,
    templates: CortexViewType.LIST,
  };

  return keys.map((key) => {
    const purpose = t(`scaffold.documents.${key}.purpose`);
    const icon = t(`scaffold.documents.${key}.icon`);
    return {
      path: `/documents/${key}`,
      purpose,
      icon,
      viewType: viewTypes[key],
    };
  });
}

/**
 * Returns the default /memories/ subdirectory definitions for the given locale.
 * Paths are canonical (/memories/identity); purpose is localized.
 */
export function getDefaultMemoryDirs(
  locale: CountryLanguage,
): DefaultMemoryDir[] {
  const { t } = scopedTranslation.scopedT(locale);

  const keys = ["identity", "expertise", "context", "life"] as const;

  return keys.map((key) => {
    const purpose = t(`scaffold.memories.${key}.purpose`);
    return {
      dirPath: `/memories/${key}`,
      purpose,
    };
  });
}

/**
 * Returns the locale-specific roots for memories and documents.
 * Used for display names - the actual DB paths are always canonical English.
 */
export function getLocaleRoots(locale: CountryLanguage): {
  memories: string;
  documents: string;
} {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    memories: `/${t("scaffold.roots.memories")}`,
    documents: `/${t("scaffold.roots.documents")}`,
  };
}
