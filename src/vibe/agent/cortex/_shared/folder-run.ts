import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { confinedFolder } from "next-vibe/core/project-scope";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";

import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import { scopedTranslation } from "../exec/i18n";

/**
 * For work that would go on without the limits of a run that keeps to its
 * project folder: on another instance, or later as a task. Null: no such run.
 */
export function refuseInFolderRun(
  locale: CountryLanguage,
  folder?: ProjectFolder,
): ErrorResponseType | null {
  const confined = confinedFolder(folder);
  return confined
    ? fail({
        message: scopedTranslation
          .scopedT(locale)
          .t("errors.projectOnly", { folder: confined.path }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      })
    : null;
}
