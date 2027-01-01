import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import {
  cleanPublicName,
  isPublicNameTaken,
  suggestPublicNames,
} from "next-vibe/identity/user/public-name";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  PublicNameGetRequestOutput,
  PublicNameGetResponseOutput,
} from "./definition";
import { type PublicNameT, scopedTranslation } from "./i18n";

const SUGGESTION_COUNT = 3;

export async function checkPublicName(
  data: PublicNameGetRequestOutput,
  logger: EndpointLogger,
  t: PublicNameT,
): Promise<ResponseType<PublicNameGetResponseOutput>> {
  try {
    const name = cleanPublicName(data.name);
    const taken = name !== "" && (await isPublicNameTaken(db, name));
    return success({
      taken,
      suggestions: taken
        ? await suggestPublicNames(db, name, SUGGESTION_COUNT)
        : [],
    });
  } catch (error) {
    logger.error(
      "Could not check a public name",
      databaseFailureDiagnostics(parseError(error)),
    );
    return fail({
      message: t("errors.server.description"),
      errorType: ErrorResponseTypes.DATABASE_ERROR,
    });
  }
}

/** The answer of every form that saves a name somebody else has. */
export function publicNameTaken(locale: CountryLanguage): ErrorResponseType {
  return fail({
    message: scopedTranslation.scopedT(locale).t("notice.takenOnSave"),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    expected: true,
  });
}
