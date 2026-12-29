import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { exchangeRates } from "../../../db";
import { scopedTranslation } from "../../i18n";
import { exchangeRateFields, exchangeRateVisibility } from "../shared/query";
import type { ExchangeRateRecord } from "./definition";

export class ExchangeRateRecordRepository {
  static async get(
    id: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExchangeRateRecord>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [rate] = await db
        .select(exchangeRateFields)
        .from(exchangeRates)
        .where(and(eq(exchangeRates.id, id), exchangeRateVisibility(userId)))
        .limit(1);
      if (!rate) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success(rate);
    } catch (error) {
      logger.error("Failed to get exchange rate", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
