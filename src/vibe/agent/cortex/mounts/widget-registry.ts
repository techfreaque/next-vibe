/**
 * Mount Widget Registry
 *
 * Maps Cortex mount prefixes to domain-specific widget components. Used by
 * DomainEnrichment to render rich UI for known content types. Names and icons
 * of the folders themselves are in ../_shared/roots.ts.
 */

import type React from "react";

import type { CortexTranslationKey } from "../i18n";

export interface MountWidgetConfig {
  /** Extract a display-friendly identifier from the Cortex path */
  extractLabel: (path: string) => string | null;
  /** Lazy loader for the domain's detail widget component */
  loadWidget: () => Promise<{
    default: React.ComponentType<{
      path: string;
      label: string;
      mountLabel: string;
    }>;
  }>;
  /** i18n translation key for this mount type (under cortex/i18n) */
  translationKey: CortexTranslationKey;
}

/** Default extractLabel: strip the mount prefix */
function defaultExtractLabel(prefix: string) {
  return (path: string): string | null => {
    const relative = path.slice(prefix.length + 1);
    return relative || null;
  };
}

/**
 * Registry mapping mount prefixes to domain widget configs.
 * Keys are Cortex path prefixes (e.g., "/memories", "/skills").
 */
export const MOUNT_WIDGET_REGISTRY: Record<string, MountWidgetConfig> = {
  "/memories": {
    extractLabel: defaultExtractLabel("/memories"),
    loadWidget: () =>
      import("./memory-detail-widget").then((m) => ({
        default: m.MemoryDetailWidget,
      })),
    translationKey: "mounts.memory" as const,
  },
  "/documents": {
    extractLabel: defaultExtractLabel("/documents"),
    loadWidget: () =>
      import("./document-detail-widget").then((m) => ({
        default: m.DocumentDetailWidget,
      })),
    translationKey: "mounts.document" as const,
  },
  "/threads": {
    extractLabel: (path) => {
      const segments = path.split("/").filter(Boolean);
      if (segments.length < 2) {
        return null;
      }
      return segments.slice(1).join("/");
    },
    loadWidget: () =>
      import("./thread-detail-widget").then((m) => ({
        default: m.ThreadDetailWidget,
      })),
    translationKey: "mounts.thread" as const,
  },
  "/skills": {
    extractLabel: (path) => {
      const segments = path.split("/").filter(Boolean);
      if (segments.length < 2) {
        return null;
      }
      return segments.slice(1).join("/").replace(/\.md$/, "");
    },
    loadWidget: () =>
      import("./skill-detail-widget").then((m) => ({
        default: m.SkillDetailWidget,
      })),
    translationKey: "mounts.skill" as const,
  },
  "/tasks": {
    extractLabel: defaultExtractLabel("/tasks"),
    loadWidget: () =>
      import("./task-detail-widget").then((m) => ({
        default: m.TaskDetailWidget,
      })),
    translationKey: "mounts.task" as const,
  },
  "/favorites": {
    extractLabel: defaultExtractLabel("/favorites"),
    loadWidget: () =>
      import("./favorite-detail-widget").then((m) => ({
        default: m.FavoriteDetailWidget,
      })),
    translationKey: "mounts.favorite" as const,
  },
};

/**
 * Find the mount config for a given Cortex path.
 * Returns the config and extracted label, or null if no match.
 */
export function findMountWidget(path: string): {
  config: MountWidgetConfig;
  label: string;
} | null {
  for (const [prefix, config] of Object.entries(MOUNT_WIDGET_REGISTRY)) {
    if (path.startsWith(`${prefix}/`) || path === prefix) {
      const label = config.extractLabel(path);
      if (label) {
        return { config, label };
      }
    }
  }
  return null;
}
