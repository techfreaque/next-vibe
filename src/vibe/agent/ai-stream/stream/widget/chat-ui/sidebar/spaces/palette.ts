import type { DefaultFolderId } from "next-vibe/core/execution-context";

import { DEFAULT_FOLDER_CONFIGS } from "../../../../../../chat/config";

export const SIDEBAR_GUTTER = "px-2";
export const SIDEBAR_CONTROL_GAP = "gap-1";
export const SIDEBAR_TILE = "rounded-lg border border-border/60";
export const SIDEBAR_FOCUS =
  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-muted-foreground focus-visible:ring-offset-0";

export interface SpaceTone {
  /** Selected surface: tinted fill + readable text. */
  tint: string;
  threadButton: string;
}

/* eslint-disable i18next/no-literal-string */
const ZINC: SpaceTone = {
  tint: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  threadButton:
    "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-500/20 border-zinc-500/30",
};

const TONES: Record<string, SpaceTone> = {
  sky: {
    tint: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    threadButton:
      "bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 border-sky-500/30",
  },
  teal: {
    tint: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
    threadButton:
      "bg-teal-500/15 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 border-teal-500/30",
  },
  amber: {
    tint: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    threadButton:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 border-amber-500/30",
  },
  purple: {
    tint: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
    threadButton:
      "bg-purple-500/15 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 border-purple-500/30",
  },
  zinc: ZINC,
  green: {
    tint: "bg-green-500/15 text-green-700 dark:text-green-300",
    threadButton:
      "bg-green-500/15 text-green-700 dark:text-green-300 hover:bg-green-500/20 border-green-500/30",
  },
  indigo: {
    tint: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
    threadButton:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 border-indigo-500/30",
  },
};
/* eslint-enable i18next/no-literal-string */

export function spaceTone(id: DefaultFolderId): SpaceTone {
  return TONES[DEFAULT_FOLDER_CONFIGS[id]?.color ?? "zinc"] ?? ZINC;
}
