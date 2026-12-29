import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../../i18n";
import { DimensionsManageRepository } from "../repository";
import type {
  DimensionRecordRequest,
  DimensionRecordResponse,
} from "./definition";

export class DimensionRecordRepository {
  static async get(
    id: string,
    data: DimensionRecordRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DimensionRecordResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const result = await DimensionsManageRepository.list(
      { companyId: data.companyId },
      userId,
      logger,
      locale,
      { id, kind: data.kind },
    );
    if (!result.success) {
      return result.errorType === ErrorResponseTypes.INTERNAL_ERROR
        ? result
        : notFound;
    }
    const dimension = result.data.dimensions[0] ?? null;
    const rule = result.data.rules[0] ?? null;
    if (!dimension && !rule) {
      return notFound;
    }
    return success({ dimension, rule, canWrite: result.data.canWrite });
  }
}
