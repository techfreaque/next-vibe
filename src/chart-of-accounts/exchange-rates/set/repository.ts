import "server-only";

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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { exchangeRates } from "../../db";
import { roundExchangeRate } from "../ecb";
import { scopedTranslation } from "../i18n";
import type {
  ExchangeRateSetRequest,
  ExchangeRateSetResponse,
} from "./definition";

export class ExchangeRateSetRepository {
  static async setManualRate(
    userId: string,
    data: ExchangeRateSetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExchangeRateSetResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (data.baseCurrency === data.quoteCurrency) {
      return fail({
        message: t("errors.validation.description"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    // A manual rate only drives this company's ledger, so it takes the
    // company's bookkeeping role (never a platform-wide override).
    const access = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!access.success) {
      return fail({
        message: t("errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      const rateDate = data.rateDate.toISOString().slice(0, 10);
      const rounded = roundExchangeRate(data.rate);
      await db
        .insert(exchangeRates)
        .values({
          baseCurrency: data.baseCurrency,
          quoteCurrency: data.quoteCurrency,
          rate: rounded,
          rateDate,
          source: "MANUAL",
          companyId: data.companyId,
          createdByUserId: userId,
        })
        .onConflictDoUpdate({
          target: [
            exchangeRates.baseCurrency,
            exchangeRates.quoteCurrency,
            exchangeRates.rateDate,
            exchangeRates.source,
            exchangeRates.companyId,
          ],
          set: { rate: rounded, createdByUserId: userId },
        });
      return success({ saved: true });
    } catch (error) {
      logger.error("Failed to save manual exchange rate", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
