/**
 * One colour palette for status pills and enum badges on every surface.
 * Soft tinted pill; the text colour keeps >= 4.5:1 contrast on its own tint
 * in light and dark mode.
 */

import type { EnumTone } from "./enum";

export const ENUM_TONE_CLASS: Readonly<Record<EnumTone, string>> = {
  neutral:
    "rounded-full border-border bg-muted font-medium text-foreground/75 dark:text-foreground/80",
  info: "rounded-full border-blue-200 bg-blue-50 font-medium text-blue-800 dark:border-blue-400/30 dark:bg-blue-400/15 dark:text-blue-200",
  success:
    "rounded-full border-emerald-200 bg-emerald-50 font-medium text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-200",
  warning:
    "rounded-full border-amber-200 bg-amber-50 font-medium text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200",
  danger:
    "rounded-full border-red-200 bg-red-50 font-medium text-red-800 dark:border-red-400/30 dark:bg-red-400/15 dark:text-red-200",
  muted:
    "rounded-full border-dashed border-border bg-transparent font-normal text-muted-foreground line-through",
};
