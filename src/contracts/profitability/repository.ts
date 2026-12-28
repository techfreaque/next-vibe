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

import {
  contractCompany,
  contractFail,
  contractProfitability,
  loadContractHeaders,
} from "../shared/server";
import type {
  ContractProfitabilityRequest,
  ContractProfitabilityResponse,
} from "./definition";

export class ContractProfitabilityRepository {
  static async report(
    data: ContractProfitabilityRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractProfitabilityResponse>> {
    try {
      // Margins are accounting figures: accountants and above.
      const company = await contractCompany(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const headers = await loadContractHeaders(db, data.companyId, {
        kind: data.kind,
        status: data.status,
      });
      const rows: ContractProfitabilityResponse["contracts"] = [];
      for (const header of headers) {
        rows.push({
          contractId: header.id,
          contractNumber: header.contractNumber,
          title: header.title,
          kind: header.kind,
          status: header.status,
          partnerName: header.partnerName,
          figures: await contractProfitability(
            db,
            {
              id: header.id,
              companyId: data.companyId,
              kind: header.kind,
              projectId: header.projectId,
              totalValue: header.totalValue,
              currency: header.currency,
            },
            company.data.currency,
          ),
        });
      }
      const sum = (pick: (row: (typeof rows)[number]) => number): number =>
        money(rows.reduce((total, row) => total + pick(row), 0));
      return success({
        currency: company.data.currency,
        totalRevenue: sum((row) => row.figures.revenue),
        totalCost: sum((row) => row.figures.totalCost),
        totalMargin: sum((row) => row.figures.margin),
        contracts: rows.toSorted((a, b) => a.figures.margin - b.figures.margin),
      });
    } catch (error) {
      logger.error("Failed to build contract profitability", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
