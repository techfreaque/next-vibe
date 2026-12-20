import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../read/i18n";
import { CortexReadRepository } from "../read/repository";
import { getPathValidationError } from "../repository";
import type { CortexExistsRequest, CortexExistsResponse } from "./definition";

export class CortexExistsRepository {
  static async check(
    { paths }: CortexExistsRequest,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<CortexExistsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const results: CortexExistsResponse["results"] = [];

    for (const rawPath of new Set(paths)) {
      const path = CortexReadRepository.normalizeReadPath(rawPath, locale);
      if (getPathValidationError(path) !== null) {
        results.push({ path: rawPath, exists: false });
        continue;
      }

      const result = await CortexReadRepository.readFile({
        userId: user.id,
        user,
        locale,
        path: rawPath,
        fileProbe: true,
        logger,
        t,
      });
      if (result.success) {
        results.push({
          path: rawPath,
          exists: true,
          resolvedPath: result.data.responsePath,
        });
      } else if (
        result.errorType.errorKey === ErrorResponseTypes.NOT_FOUND.errorKey
      ) {
        results.push({ path: rawPath, exists: false });
      } else {
        return result;
      }
    }

    return success({ results });
  }
}
