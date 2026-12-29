import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import { scopedTranslation } from "./[rootFolderId]/i18n";

export const standardFolderKinds = [
  "dreams",
  "autopilot",
  "mama",
  "subagents",
] as const;
export const standardKindSchema = z.enum(standardFolderKinds);
export type StandardKind = z.infer<typeof standardKindSchema>;

export function standardFolderName(
  folder: {
    name: string;
    standardKind: StandardKind | null;
    useStandardName: boolean;
  },
  locale: CountryLanguage,
): string {
  if (!folder.standardKind || !folder.useStandardName) {
    return folder.name;
  }
  return scopedTranslation
    .scopedT(locale)
    .t(`standardFolders.${folder.standardKind}`);
}
