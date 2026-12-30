import "server-only";

import { and, asc, eq } from "drizzle-orm";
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
import { currencyTable } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { nextBucket } from "next-vibe/unified-ui/analytics/window";
import {
  sumResourceColumn,
  toResourceDecimal,
} from "next-vibe/unified-ui/templates/collection/list-totals";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { catalogProducts } from "@/products/db";

import { canWriteInventory } from "../../_shared/can-write";
import { warehouseBins } from "../../bins/db";
import { warehouses } from "../../db";
import { inventoryCostLots } from "../db";
import { classifyExpiryStatus, parseIsoDateUtc, toIsoDateUtc } from "../fifo";
import { scopedTranslation } from "../i18n";
import type {
  InventoryLotsListRequest,
  InventoryLotsListResponse,
} from "./definition";
import { inventoryLotsDashboard } from "./layout";

const DEFAULT_EXPIRY_WARNING_DAYS = 30;

export class InventoryLotsListRepository {
  static async openDashboard(
    data: InventoryLotsListRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InventoryLotsListResponse>> {
    const report = await this.listLots(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    if (data.figures?.length) {
      const totals = sumResourceColumn(
        report.data.lots.map((lot) => {
          const amount = toResourceDecimal(lot.totalValue);
          return amount === undefined
            ? undefined
            : { amount, currency: lot.currency };
        }),
      );
      return success({
        ...report.data,
        lotValueByCurrency: currencyTable(totals, {
          currency: t("fields.currency"),
          value: t("fields.totalValue"),
        }),
      });
    }
    const {
      search,
      warehouseId,
      productId,
      binId,
      status,
      trackingType,
      expiringWithinDays,
    } = data;
    const asOf = new Date(report.data.asOfDateOut);
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: inventoryLotsDashboard,
      title: t("list.title"),
      companyId: report.data.scopeCompanyId,
      canShare: report.data.scopeCompanyId !== null && report.data.canWrite,
      defaultRange: { from: asOf, to: nextBucket(asOf, "day") },
      sourceParams: {
        ...(search === undefined ? {} : { search }),
        ...(warehouseId ? { warehouseId } : {}),
        ...(productId ? { productId } : {}),
        ...(binId ? { binId } : {}),
        ...(status ? { status } : {}),
        ...(trackingType ? { trackingType } : {}),
        ...(expiringWithinDays === undefined ? {} : { expiringWithinDays }),
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async listLots(
    data: InventoryLotsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryLotsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      let scopedCompanyId = data.companyId ?? null;

      if (data.warehouseId) {
        const [warehouse] = await db
          .select({ companyId: warehouses.companyId })
          .from(warehouses)
          .where(eq(warehouses.id, data.warehouseId));

        if (
          !warehouse ||
          (scopedCompanyId && scopedCompanyId !== warehouse.companyId)
        ) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        scopedCompanyId = warehouse.companyId;
      }

      if (data.binId) {
        const [bin] = await db
          .select({
            companyId: warehouseBins.companyId,
            warehouseId: warehouseBins.warehouseId,
          })
          .from(warehouseBins)
          .where(eq(warehouseBins.id, data.binId));

        if (
          !bin ||
          (scopedCompanyId && scopedCompanyId !== bin.companyId) ||
          (data.warehouseId && data.warehouseId !== bin.warehouseId)
        ) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        scopedCompanyId = bin.companyId;
      }

      let canWrite = false;
      if (scopedCompanyId) {
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          scopedCompanyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
        canWrite = canWriteInventory(auth.data.role);
      }

      const asOfDateIso = data.range
        ? toIsoDateUtc(new Date(data.range.to.getTime() - 1))
        : (data.asOfDate ?? toIsoDateUtc(new Date()));
      const asOfUtc = parseIsoDateUtc(asOfDateIso);
      if (!asOfUtc) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const warningWindow =
        data.expiringWithinDays ?? DEFAULT_EXPIRY_WARNING_DAYS;

      const expiryCutoffIso = toIsoDateUtc(
        new Date(asOfUtc.getTime() + warningWindow * 86_400_000),
      );

      const rows = await db
        .select({
          id: inventoryCostLots.id,
          companyId: inventoryCostLots.companyId,
          warehouseId: inventoryCostLots.warehouseId,
          warehouseName: warehouses.name,
          productId: inventoryCostLots.productId,
          productName: catalogProducts.name,
          productSku: catalogProducts.sku,
          binId: inventoryCostLots.binId,
          binCode: warehouseBins.code,
          trackingType: inventoryCostLots.trackingType,
          lotNumber: inventoryCostLots.lotNumber,
          serialNumber: inventoryCostLots.serialNumber,
          receivedAt: inventoryCostLots.receivedAt,
          expiresAt: inventoryCostLots.expiresAt,
          initialQty: inventoryCostLots.initialQty,
          remainingQty: inventoryCostLots.remainingQty,
          unitCostCents: inventoryCostLots.unitCostCents,
          currency: inventoryCostLots.currency,
          sourceReference: inventoryCostLots.sourceReference,
          status: inventoryCostLots.status,
          createdAt: inventoryCostLots.createdAt,
          memberRole: companyMembers.role,
        })
        .from(inventoryCostLots)
        .innerJoin(warehouses, eq(warehouses.id, inventoryCostLots.warehouseId))
        .innerJoin(
          catalogProducts,
          eq(catalogProducts.id, inventoryCostLots.productId),
        )
        .innerJoin(companies, eq(companies.id, inventoryCostLots.companyId))
        .innerJoin(
          companyMembers,
          and(
            eq(companyMembers.companyId, companies.id),
            eq(companyMembers.userId, userId),
            activeCompanyOperationsMembership(),
          ),
        )
        .leftJoin(warehouseBins, eq(warehouseBins.id, inventoryCostLots.binId))
        .where(
          and(
            eq(companies.isActive, true),
            scopedCompanyId
              ? eq(inventoryCostLots.companyId, scopedCompanyId)
              : undefined,
            data.warehouseId
              ? eq(inventoryCostLots.warehouseId, data.warehouseId)
              : undefined,
            data.productId
              ? eq(inventoryCostLots.productId, data.productId)
              : undefined,
            data.binId ? eq(inventoryCostLots.binId, data.binId) : undefined,
            data.trackingType
              ? eq(inventoryCostLots.trackingType, data.trackingType)
              : undefined,
          ),
        )
        .orderBy(
          asc(inventoryCostLots.receivedAt),
          asc(inventoryCostLots.createdAt),
          asc(inventoryCostLots.id),
        );

      if (!scopedCompanyId) {
        canWrite = rows.some((row) => canWriteInventory(row.memberRole));
      }

      const words = data.search?.toLocaleLowerCase();
      const found = words
        ? rows.filter((row) =>
            [row.lotNumber, row.serialNumber, row.productName, row.productSku]
              .join(" ")
              .toLocaleLowerCase()
              .includes(words),
          )
        : rows;
      const expiring = (row: (typeof rows)[number]): boolean =>
        row.expiresAt !== null && row.expiresAt <= expiryCutoffIso;
      const inStock = found.filter(({ status }) => status === "OPEN");
      // What is still on the shelf comes first, used-up batches last.
      const shown = [
        ...inStock,
        ...found.filter(({ status }) => status !== "OPEN"),
      ].filter(
        (row) =>
          (!data.status || row.status === data.status) &&
          (data.expiringWithinDays === undefined || expiring(row)),
      );

      return success({
        scopeCompanyId: scopedCompanyId,
        canWrite,
        asOfDateOut: asOfDateIso,
        total: shown.length,
        openCount: inStock.length,
        expiringCount: inStock.filter(expiring).length,
        lots: shown.map((row) => {
          const { expiryStatus, daysUntilExpiry } = classifyExpiryStatus(
            row.expiresAt,
            asOfDateIso,
            warningWindow,
            row.status,
          );
          return {
            id: row.id,
            companyId: row.companyId,
            warehouseId: row.warehouseId,
            warehouseName: row.warehouseName,
            productId: row.productId,
            productName: row.productName,
            productSku: row.productSku,
            binId: row.binId,
            binCode: row.binCode,
            trackingType: row.trackingType,
            lotNumber: row.lotNumber,
            serialNumber: row.serialNumber,
            receivedAt: row.receivedAt.toISOString(),
            expiresAt: row.expiresAt,
            initialQty: row.initialQty,
            remainingQty: row.remainingQty,
            unitCost: row.unitCostCents / 100,
            totalValue: Math.round(row.remainingQty * row.unitCostCents) / 100,
            currency: row.currency,
            sourceReference: row.sourceReference,
            status: row.status,
            expiryStatus,
            daysUntilExpiry,
            createdAt: row.createdAt.toISOString(),
          };
        }),
      });
    } catch (error) {
      logger.error("Error listing inventory lots", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
