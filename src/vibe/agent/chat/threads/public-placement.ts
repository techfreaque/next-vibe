import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { z } from "zod";

import { scopedTranslation } from "../i18n";

export function hasPublicThreadCategory(
  rootFolderId: DefaultFolderId,
  folderId: string | null | undefined,
): boolean {
  return rootFolderId !== DefaultFolderId.PUBLIC || Boolean(folderId);
}

export function publicThreadPlacementErrorMap(
  locale: CountryLanguage,
): z.core.$ZodErrorMap {
  return (issue) => {
    if (
      issue.code === "custom" &&
      (issue.path?.[0] === "folderId" || issue.path?.[0] === "subFolderId")
    ) {
      return scopedTranslation
        .scopedT(locale)
        .t("common.publicThreadCategoryRequired");
    }
    return undefined;
  };
}
