import "server-only";

import { and, count, desc, eq, or, sql } from "drizzle-orm";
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

import { exchangeRates } from "../../db";
import { scopedTranslation } from "../i18n";
import type {
  ExchangeRateListRequest,
  ExchangeRateListResponse,
} from "./definition";
import { exchangeRateFields, exchangeRateVisibility } from "./shared/query";

export class ExchangeRateListRepository {
  static async listRates(
    userId: string,
    data: ExchangeRateListRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExchangeRateListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const code = data.currency?.trim().toUpperCase();
      const search = data.search?.toUpperCase();
      const scope = and(
        exchangeRateVisibility(userId),
        code
          ? or(
              eq(exchangeRates.baseCurrency, code),
              eq(exchangeRates.quoteCurrency, code),
            )
          : undefined,
        search
          ? or(
              sql`strpos(${exchangeRates.baseCurrency}, ${search}) > 0`,
              sql`strpos(${exchangeRates.quoteCurrency}, ${search}) > 0`,
              sql`strpos(${exchangeRates.source}, ${search}) > 0`,
            )
          : undefined,
      );
      const order = [
        desc(exchangeRates.rateDate),
        exchangeRates.quoteCurrency,
        exchangeRates.id,
      ];
      const [[{ total }], rows, [latest]] = await Promise.all([
        db.select({ total: count() }).from(exchangeRates).where(scope),
        db
          .select(exchangeRateFields)
          .from(exchangeRates)
          .where(scope)
          .orderBy(...order)
          .limit(data.limit ?? 50)
          .offset(data.offset ?? 0),
        db
          .select({ rateDate: exchangeRates.rateDate })
          .from(exchangeRates)
          .where(scope)
          .orderBy(desc(exchangeRates.rateDate))
          .limit(1),
      ]);

      return success({
        rates: rows,
        latestDate: latest?.rateDate ?? null,
        total,
      });
    } catch (error) {
      logger.error("Failed to list exchange rates", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
