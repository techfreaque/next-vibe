import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { PartnerRoleFilter } from "@/contacts/enum";
import { CONTACTS_PARTNER_LIST_ALIAS } from "@/contacts/partner/list/constants";

import { scopedTranslation as purchasingTranslation } from "../i18n";
import { PURCHASING_ORDERS_ALIAS } from "../order/list/constants";
import type {
  PurchasingDashboardRequestOutput,
  PurchasingDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { purchasingDashboard } from "./layout";

/** Opens the purchasing overview of a company with the buttons a role may use. */
export class PurchasingDashboardRepository {
  static async open(
    { companyId, period, editing }: PurchasingDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PurchasingDashboardResponseOutput>> {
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
    const { t: purchase } = purchasingTranslation.scopedT(locale);
    const openDeliveries = {
      tool: PURCHASING_ORDERS_ALIAS,
      label: purchase("deliveryProgress.openDeliveries"),
      data: { ...data, outstanding: true },
    };
    return SenseDashboardRepository.open({
      shipped: purchasingDashboard,
      title: t("get.title"),
      actor: { user, locale },
      companyId: member?.companyId ?? null,
      canShare:
        member?.role === CompanyMemberRole.OWNER ||
        member?.role === CompanyMemberRole.ADMIN,
      period,
      editing,
      logger,
      notice: member ? undefined : { title: t("get.noCompany") },
      actions: [
        ...(member ? [openDeliveries] : []),
        ...(member && member.role !== CompanyMemberRole.VIEWER
          ? [
              {
                tool: "purchasing_vendor_create_POST",
                label: t("get.actions.newSupplier"),
                data,
                created: {
                  tool: "purchasing-vendor-get",
                  param: "vendorId",
                  idPath: ["id"],
                },
              },
              {
                tool: "purchasing_order_create_POST",
                label: t("get.actions.newOrder"),
                data,
                created: {
                  tool: "purchasing_order_poId_get_GET",
                  param: "poId",
                  idPath: ["result", "id"],
                },
              },
            ]
          : []),
      ],
      links: [
        {
          tool: PURCHASING_ORDERS_ALIAS,
          label: t("get.links.orders"),
          data,
        },
        {
          // Suppliers live in the address book, the one list for both apps.
          tool: CONTACTS_PARTNER_LIST_ALIAS,
          label: t("get.links.suppliers"),
          data: { ...data, role: PartnerRoleFilter.VENDOR },
        },
        { tool: "payment-bill-list", label: t("get.links.bills"), data },
      ],
    });
  }
}
