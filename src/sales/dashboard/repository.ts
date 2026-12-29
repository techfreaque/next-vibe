import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { PartnerKind, PartnerRoleFilter } from "@/contacts/enum";
import { scopedTranslation as contactsTranslation } from "@/contacts/i18n";

import type {
  SalesDashboardRequestOutput,
  SalesDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { salesDashboard } from "./layout";

/** Opens the sales overview of a company with the buttons a role may use. */
export class SalesDashboardRepository {
  static async open(
    { companyId, period, editing }: SalesDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SalesDashboardResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      user.id,
      companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    const member = access.data;
    const { t: contactT } = contactsTranslation.scopedT(locale);
    const data = member ? { companyId: member.companyId } : undefined;
    const contacts = {
      tool: "contacts-partners",
      label: contactT("enums.partnerRoleFilter.customer"),
      data: { ...data, role: PartnerRoleFilter.CUSTOMER },
    };
    return SenseDashboardRepository.open({
      shipped: salesDashboard,
      title: t("category"),
      actor: { user, locale },
      companyId: member?.companyId ?? null,
      canShare:
        member?.role === CompanyMemberRole.OWNER ||
        member?.role === CompanyMemberRole.ADMIN,
      period,
      editing,
      logger,
      notice: member ? undefined : { title: t("get.noCompany") },
      actions:
        member && member.role !== CompanyMemberRole.VIEWER
          ? [
              contacts,
              {
                tool: "payment_estimate_create_POST",
                label: t("get.actions.newQuote"),
                data,
                created: {
                  tool: "payment-estimate-get",
                  param: "estimateId",
                  idPath: ["estimate", "id"],
                },
              },
              {
                tool: "sales-order-create",
                label: t("get.actions.newOrder"),
                data,
                created: {
                  tool: "sales-order",
                  param: "orderId",
                  idPath: ["order", "id"],
                },
              },
              {
                tool: "contacts-partner-create",
                label: contactT("widget.pickNewCustomer"),
                data: {
                  ...data,
                  kind: PartnerKind.PERSON,
                  isCustomer: true,
                },
                created: {
                  tool: "contacts-partner",
                  param: "partnerId",
                  idPath: ["partner", "id"],
                },
              },
            ]
          : [],
      links: [
        contacts,
        { tool: "sales-register", label: t("get.links.sales"), data },
        { tool: "sales-orders", label: t("get.links.orders"), data },
        { tool: "payment-estimate-list", label: t("get.links.quotes"), data },
        { tool: "payment-invoice-list", label: t("get.links.invoices"), data },
      ],
    });
  }
}
