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
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { ContractKind, ContractStatus, ExpiryState } from "../enum";
import { scopedTranslation } from "../i18n";
import { contractCompany, loadContractHeaders } from "../shared/server";
import type { ContractsRequest, ContractsResponse } from "./definition";
import { contractsDashboard } from "./layout";

function needsAction(expiry: string, status: string): boolean {
  return (
    status === ContractStatus.ACTIVE &&
    (expiry === ExpiryState.ACT_NOW || expiry === ExpiryState.NOTICE_PASSED)
  );
}

export class ContractsRepository {
  /** The contracts under the numbers people can arrange. */
  static async open(
    data: ContractsRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractsResponse>> {
    const list = await this.list(data, user.id, logger, locale);
    if (!list.success) {
      return list;
    }
    const companyId = list.data.selectedCompanyId;
    const dashboard = await SenseDashboardRepository.open({
      shipped: contractsDashboard,
      title: scopedTranslation.scopedT(locale).t("list.title"),
      actor: { user, locale },
      companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        companyId,
        logger,
        locale,
      ),
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...list.data, ...dashboard.data })
      : dashboard;
  }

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
      const due = (row: (typeof matching)[number]): boolean =>
        needsAction(row.expiry, row.status);
      return success({
        selectedCompanyId: company.data.id,
        canManage: company.data.canManage,
        kindCounts: {
          customer: matching.filter((row) => row.kind === ContractKind.CUSTOMER)
            .length,
          vendor: matching.filter((row) => row.kind === ContractKind.VENDOR)
            .length,
        },
        active: all.filter((row) => row.status === ContractStatus.ACTIVE)
          .length,
        actNow: matching.filter(due).length,
        contracts: data.needsAction ? all.filter(due) : all,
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
