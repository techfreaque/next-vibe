import "server-only";

import { and, asc, eq, gt, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../bins/db";
import { warehouses } from "../db";
import { inventoryCostLots } from "../lots/db";
import { parseIsoDateUtc, toIsoDateUtc } from "../lots/fifo";
import { computeValuationReport } from "./compute";
import type {
  InventoryValuationRequest,
  InventoryValuationResponse,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { valuationDashboard } from "./layout";

const DEFAULT_EXPIRING_WITHIN_DAYS = 30;

export class InventoryValuationRepository {
  static async openDashboard(
    data: InventoryValuationRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InventoryValuationResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const report = await this.getValuation(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const { SenseDashboardRepository } =
      await import("next-vibe/dataflow/dashboard/repository");
    const opened = await SenseDashboardRepository.open({
      shipped: valuationDashboard,
      title: t("report.title"),
      actor: { user, locale },
      companyId: data.companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        data.companyId,
        logger,
        locale,
      ),
      period: data.period,
      editing: data.editing,
      defaultRange: sensePeriodRange("today"),
      defaultSourceParams: { asOfDate: report.data.asOfDateOut },
      sourceParams: {
        valuationView: true,
        ...(data.warehouseId ? { warehouseId: data.warehouseId } : {}),
        ...(data.productId ? { productId: data.productId } : {}),
        expiringWithinDays: report.data.expiringWithinDaysOut,
      },
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  static async getValuation(
    data: InventoryValuationRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryValuationResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select({ id: companies.id })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      if (data.warehouseId) {
        const [warehouse] = await db
          .select({ companyId: warehouses.companyId })
          .from(warehouses)
          .where(eq(warehouses.id, data.warehouseId));
        if (!warehouse || warehouse.companyId !== data.companyId) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
      }

      const asOfDateIso = data.asOfDate ?? toIsoDateUtc(new Date());
      if (!parseIsoDateUtc(asOfDateIso)) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const expiringWithinDays =
        data.expiringWithinDays ?? DEFAULT_EXPIRING_WITHIN_DAYS;

      const rows = await db
        .select({
          id: inventoryCostLots.id,
          warehouseId: inventoryCostLots.warehouseId,
          warehouseName: warehouses.name,
          warehouseCode: warehouses.code,
          binId: inventoryCostLots.binId,
          binCode: warehouseBins.code,
          productId: inventoryCostLots.productId,
          productName: catalogProducts.name,
          productSku: catalogProducts.sku,
          trackingType: inventoryCostLots.trackingType,
          lotNumber: inventoryCostLots.lotNumber,
          serialNumber: inventoryCostLots.serialNumber,
          receivedAt: inventoryCostLots.receivedAt,
          expiresAt: inventoryCostLots.expiresAt,
          remainingQty: inventoryCostLots.remainingQty,
          unitCostCents: inventoryCostLots.unitCostCents,
          currency: inventoryCostLots.currency,
          status: inventoryCostLots.status,
        })
        .from(inventoryCostLots)
        .innerJoin(warehouses, eq(warehouses.id, inventoryCostLots.warehouseId))
        .innerJoin(
          catalogProducts,
          eq(catalogProducts.id, inventoryCostLots.productId),
        )
        .leftJoin(warehouseBins, eq(warehouseBins.id, inventoryCostLots.binId))
        .where(
          and(
            eq(inventoryCostLots.companyId, data.companyId),
            gt(inventoryCostLots.remainingQty, 0),
            ne(inventoryCostLots.status, "DEPLETED"),
            data.warehouseId
              ? eq(inventoryCostLots.warehouseId, data.warehouseId)
              : undefined,
            data.productId
              ? eq(inventoryCostLots.productId, data.productId)
              : undefined,
          ),
        )
        .orderBy(
          asc(inventoryCostLots.receivedAt),
          asc(inventoryCostLots.createdAt),
          asc(inventoryCostLots.id),
        );

      const computed = computeValuationReport({
        rows,
        asOfDateIso,
        expiringWithinDays,
      });

      return success({
        scopeCompanyId: data.companyId,
        asOfDateOut: asOfDateIso,
        expiringWithinDaysOut: expiringWithinDays,
        currencySummaries: computed.currencySummaries,
        warehouseSummaries: computed.warehouseSummaries,
        productSummaries: computed.productSummaries,
        lots: computed.lots,
      });
    } catch (error) {
      logger.error(
        "Error computing inventory FIFO valuation",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
