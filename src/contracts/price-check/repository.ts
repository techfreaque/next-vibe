import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { money } from "@/projects/shared/billing";

import { ContractKind, PriceDeviation } from "../enum";
import {
  contractCompany,
  contractFail,
  priceDifferences,
} from "../shared/server";
import type { PriceCheckRequest, PriceCheckResponse } from "./definition";

export class PriceCheckRepository {
  static async check(
    data: PriceCheckRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PriceCheckResponse>> {
    try {
      const company = await contractCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      if (data.from && data.to && data.to < data.from) {
        return contractFail(
          locale,
          "errors.endBeforeStart",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const differences = await priceDifferences(db, data.companyId, {
        kind: data.kind,
        from: data.from,
        to: data.to,
      });
      return success({
        // Supplier billed more than agreed: money to claim back.
        overpaid: money(
          differences
            .filter(
              (row) =>
                row.kind === ContractKind.VENDOR &&
                row.deviation === PriceDeviation.ABOVE,
            )
            .reduce((total, row) => total + row.impact, 0),
        ),
        // We billed a customer less than agreed: revenue left on the table.
        underbilled: money(
          differences
            .filter(
              (row) =>
                row.kind === ContractKind.CUSTOMER &&
                row.deviation === PriceDeviation.BELOW,
            )
            .reduce((total, row) => total - row.impact, 0),
        ),
        differences,
      });
    } catch (error) {
      logger.error("Failed to check contract prices", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
