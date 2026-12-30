import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  type DashboardDefault,
  SenseDashboardRepository,
} from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { SALES_FIGURES_ALIAS } from "@/sales/figures/constants";

import { scopedTranslation } from "../list/i18n";
import {
  PRODUCT_SALES_ALIAS,
  type ProductSalesRequestOutput,
  type ProductSalesResponseOutput,
} from "./definition";

const productSales: DashboardDefault = {
  dashboard: PRODUCT_SALES_ALIAS,
  sources: [SALES_FIGURES_ALIAS],
  blocks: [
    {
      id: "product-profit",
      source: { tool: SALES_FIGURES_ALIAS, figure: "productProfit" },
      display: "table",
      width: 12,
      period: "this-year",
    },
    {
      id: "product-revenue",
      source: { tool: SALES_FIGURES_ALIAS, figure: "productRevenue" },
      display: "table",
      width: 12,
      period: "this-year",
    },
  ],
};

export class ProductSalesRepository {
  static async open(
    { companyId, period, editing }: ProductSalesRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProductSalesResponseOutput>> {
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
    return SenseDashboardRepository.open({
      shipped: productSales,
      title: t("sales.title"),
      actor: { user, locale },
      companyId: member?.companyId ?? null,
      canShare:
        member?.role === CompanyMemberRole.OWNER ||
        member?.role === CompanyMemberRole.ADMIN,
      period,
      editing,
      logger,
      notice: member ? undefined : { title: t("sales.noCompany") },
    });
  }
}
