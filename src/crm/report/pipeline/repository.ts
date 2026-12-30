import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { platformSellerCompanyIds } from "@/contacts/partner/shared/platform-users";

import { CRM_ACTIVITIES_ALIAS } from "../../activity/list/constants";
import { CrmActivityDue, CrmActivityKind } from "../../enum";
import { crmPipelineRange } from "../../figures/period";
import { scopedTranslation } from "../../i18n";
import { CRM_PIPELINE_ALIAS } from "../../opportunity/list/constants";
import { canWriteCrm, resolveCrmCompany } from "../../shared/access";
import type {
  CrmPipelineReportRequestOutput,
  CrmPipelineReportResponseOutput,
} from "./definition";
import { crmPipelineDashboard } from "./layout";

export class CrmPipelineDashboardRepository {
  static async open(
    data: CrmPipelineReportRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmPipelineReportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const range = crmPipelineRange(data);
    if (range.from >= range.to) {
      return fail({
        message: t("errors.invalidPeriod"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const access = await resolveCrmCompany(
      user.id,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    const member = access.data;
    const sellers = member
      ? await platformSellerCompanyIds(db, [member.companyId])
      : [];
    const company = member ? { companyId: member.companyId } : undefined;
    return SenseDashboardRepository.open({
      shipped: crmPipelineDashboard(sellers.length > 0),
      title: t("inquiry.home"),
      actor: { user, locale },
      companyId: member?.companyId ?? null,
      canShare:
        member?.role === CompanyMemberRole.OWNER ||
        member?.role === CompanyMemberRole.ADMIN,
      editing: data.editing,
      period: data.period,
      range: data.from || data.to ? range : undefined,
      defaultRange: range,
      sourceParams: data.ownerUserId
        ? { ownerUserId: data.ownerUserId }
        : undefined,
      actions: member
        ? [
            {
              tool: CRM_PIPELINE_ALIAS,
              label: t("inquiry.allInquiries"),
              data: company,
            },
            {
              tool: CRM_ACTIVITIES_ALIAS,
              label: t("inquiry.allActivities"),
              data: company,
            },
            ...(canWriteCrm(member.role)
              ? [
                  {
                    tool: "crm-opportunity-create",
                    label: t("inquiry.newInquiry"),
                    data: company,
                  },
                ]
              : []),
          ]
        : [],
      links: [
        {
          tool: CRM_ACTIVITIES_ALIAS,
          label: t("inquiry.todayCalls"),
          data: {
            ...company,
            due: CrmActivityDue.TODAY,
            kind: CrmActivityKind.CALL,
          },
        },
      ],
      notice: member ? undefined : { title: t("errors.noCompany") },
      logger,
    });
  }
}
