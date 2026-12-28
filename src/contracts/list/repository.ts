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

import { ContractKind, ContractStatus, ExpiryState } from "../enum";
import { scopedTranslation } from "../i18n";
import { contractCompany, loadContractHeaders } from "../shared/server";
import type { ContractsRequest, ContractsResponse } from "./definition";

function needsAction(expiry: string, status: string): boolean {
  return (
    status === ContractStatus.ACTIVE &&
    (expiry === ExpiryState.ACT_NOW || expiry === ExpiryState.NOTICE_PASSED)
  );
}

export class ContractsRepository {
  static async list(
    data: ContractsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await contractCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const matching = await loadContractHeaders(db, data.companyId, {
        search: data.search,
        status: data.status,
      });
      const all = data.kind
        ? matching.filter(({ kind }) => kind === data.kind)
        : matching;
      const kindCounts = {
        [ContractKind.CUSTOMER]: 0,
        [ContractKind.VENDOR]: 0,
      };
      for (const { kind } of matching) {
        kindCounts[kind] += 1;
      }
      return success({
        canManage: company.data.canManage,
        kindCounts,
        active: all.filter((row) => row.status === ContractStatus.ACTIVE)
          .length,
        actNow: all.filter((row) => needsAction(row.expiry, row.status)).length,
        contracts: data.needsAction
          ? all.filter((row) => needsAction(row.expiry, row.status))
          : all,
      });
    } catch (error) {
      logger.error("Failed to list contracts", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
