import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { DEFAULT_EU_B2B_FLAT_RECOVERY_EUR } from "../../enum";
import { CreditControlLateChargesRepository } from "../repository";
import type definition from "./definition";

export class OverdueInvoicesRepository {
  static async list(
    userId: string,
    data: typeof definition.GET.types.RequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
    const result = await CreditControlLateChargesRepository.listDrafts(
      userId,
      data,
      logger,
      locale,
    );
    if (!result.success) {
      return result;
    }
    const { selectedCompanyId, evaluatedAsOfDate, overdueInvoices } =
      result.data;
    return success({
      selectedCompanyId,
      evaluatedAsOfDate,
      overdueInvoices: overdueInvoices.map((invoice) => ({
        ...invoice,
        canCalculate: result.data.canManage,
        asOfDate: evaluatedAsOfDate,
        flatRecoveryAmount:
          invoice.currency === "EUR"
            ? DEFAULT_EU_B2B_FLAT_RECOVERY_EUR
            : "0.00",
      })),
    });
  }
}
