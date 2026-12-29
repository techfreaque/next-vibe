import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import type {
  PaymentDashboardRequestOutput,
  PaymentDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { paymentDashboard } from "./layout";

/** Opens the billing overview of a company with the buttons a role may use. */
export class PaymentDashboardRepository {
  static async open(
    { companyId, period, editing }: PaymentDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentDashboardResponseOutput>> {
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
    const data = member ? { companyId: member.companyId } : undefined;
    return SenseDashboardRepository.open({
      shipped: paymentDashboard,
      title: t("title"),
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
                tool: "payment_invoice_create_POST",
                label: t("get.actions.newInvoice"),
                data,
                created: {
                  tool: "payment-invoice-get",
                  param: "invoiceId",
                  idPath: ["invoice", "id"],
                },
              },
            ]
          : [],
      links: [
        { tool: "payment-invoice-list", label: t("get.links.invoices"), data },
        { tool: "payment-estimate-list", label: t("get.links.quotes"), data },
        { tool: "payment-bill-list", label: t("get.links.bills"), data },
      ],
    });
  }
}
