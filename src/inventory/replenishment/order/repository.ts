/**
 * Replenishment Order Repository
 * Creates draft purchase orders from replenishment rows through the purchase
 * order create and line add repositories (same validation, numbering and
 * totals as a hand-made order). One order per vendor, warehouse and currency.
 *
 * Rows without a vendor: an explicit selection containing them is refused
 * with their names; without a selection they are skipped and listed.
 * Open orders including drafts count as on order, so a second run proposes
 * nothing for products the first run ordered.
 */

import "server-only";

import { and, desc, eq, gte, isNull, lte, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  type DbTransaction,
  withTransaction,
} from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { OrderCreateRepository } from "@/purchasing/order/create/repository";
import { OrderLineAddRepository } from "@/purchasing/order/line/add/repository";
import { lockCompany } from "@/purchasing/sourcing/server";
import { taxRates } from "@/tax/db";
import { TaxType } from "@/tax/enum";

import { resolveReplenishmentCompany } from "../access";
import { type ReplenishmentRow, replenishmentRows } from "../compute";
import { scopedTranslation } from "../i18n";
import type {
  ReplenishmentOrderRequestOutput,
  ReplenishmentOrderResponseOutput,
} from "./definition";

type Order = ReplenishmentOrderResponseOutput["orders"][number];

export class ReplenishmentOrderRepository {
  static async order(
    userId: string,
    data: ReplenishmentOrderRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReplenishmentOrderResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveReplenishmentCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return fail({
          message: t("errors.noCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = access.data;
      const rolledBack: { failure?: ErrorResponseType } = {};
      const response = await withTransaction(
        logger,
        async (tx): Promise<ResponseType<ReplenishmentOrderResponseOutput>> => {
          // Share the company lock used for PO numbering and hold it from
          // the shortfall read through the last draft line, across processes.
          await lockCompany(tx, companyId);
          const result = await ReplenishmentOrderRepository.orderForCompany(
            tx,
            companyId,
            userId,
            data,
            logger,
            locale,
          );
          if (!result.success) {
            rolledBack.failure = result;
            return tx.rollback();
          }
          return result;
        },
        () =>
          rolledBack.failure ??
          fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
      );
      if (response.success) {
        logger.info("Replenishment drafts created", {
          companyId,
          orders: response.data.orders.length,
          skipped: response.data.withoutVendor.length,
        });
      }
      return response;
    } catch (error) {
      logger.error("Failed to order replenishment", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async orderForCompany(
    tx: DbTransaction,
    companyId: string,
    userId: string,
    data: ReplenishmentOrderRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReplenishmentOrderResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const selection = [
      ...new Set([
        ...(data.stockLevelIds ?? []),
        ...(data.stockLevelId ? [data.stockLevelId] : []),
      ]),
    ];
    const rows = await replenishmentRows(tx, companyId, userId, {
      warehouseId: data.warehouseId,
      stockLevelIds: selection.length > 0 ? selection : undefined,
    });
    const withoutVendor = rows.filter((row) => row.noVendor);
    if (selection.length > 0 && withoutVendor.length > 0) {
      return fail({
        message: t("errors.noVendor", {
          products: withoutVendor
            .map((row) => `${row.productName} (${row.warehouseName})`)
            .join(", "),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const groups = new Map<string, ReplenishmentRow[]>();
    for (const row of rows) {
      if (!row.vendorId || !row.currency) {
        continue;
      }
      const key = `${row.vendorId}:${row.warehouseId}:${row.currency}`;
      groups.set(key, [...(groups.get(key) ?? []), row]);
    }

    const orders: Order[] = [];
    for (const group of groups.values()) {
      const created = await ReplenishmentOrderRepository.createDraft(
        tx,
        companyId,
        userId,
        group,
        logger,
        locale,
      );
      if (!created.success) {
        return created;
      }
      orders.push(created.data);
    }
    return success({
      orders,
      withoutVendor: withoutVendor.map((row) => ({
        productName: row.productName,
        warehouseName: row.warehouseName,
      })),
    });
  }

  /** The full VAT rate valid today, as a line typed by hand starts with. */
  private static async usualVatRate(
    tx: DbTransaction,
    companyId: string,
  ): Promise<number | undefined> {
    const today = new Date().toISOString().slice(0, 10);
    const [row] = await tx
      .select({ rate: taxRates.rate })
      .from(taxRates)
      .where(
        and(
          eq(taxRates.companyId, companyId),
          eq(taxRates.type, TaxType.VAT),
          eq(taxRates.isActive, true),
          eq(taxRates.isCompound, false),
          lte(taxRates.rate, 1),
          or(isNull(taxRates.validFrom), lte(taxRates.validFrom, today)),
          or(isNull(taxRates.validTo), gte(taxRates.validTo, today)),
        ),
      )
      .orderBy(desc(taxRates.rate))
      .limit(1);
    return row?.rate;
  }

  /**
   * One draft purchase order with a line per row at the vendor price. A
   * failed line rolls back the replenishment run.
   */
  private static async createDraft(
    tx: DbTransaction,
    companyId: string,
    userId: string,
    group: readonly ReplenishmentRow[],
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Order>> {
    const { t } = scopedTranslation.scopedT(locale);
    const first = group[0];
    if (!first?.vendorId || !first.currency) {
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const vendor = first.vendorName ?? "";
    const latest = group
      .map((row) => row.expectedDate)
      .filter((day): day is string => day !== null)
      .toSorted()
      .at(-1);
    const created = await OrderCreateRepository.createOrder(
      userId,
      {
        companyId,
        vendorId: first.vendorId,
        currency: first.currency,
        expectedDeliveryDate: latest
          ? new Date(`${latest}T00:00:00.000Z`)
          : undefined,
        deliveryWarehouseId: first.warehouseId,
        notes: undefined,
        lines: undefined,
      },
      logger,
      locale,
      tx,
    );
    if (!created.success) {
      return fail({
        message: t("errors.orderFailed", {
          vendor,
          reason: created.message,
        }),
        errorType: created.errorType,
      });
    }
    const poId = created.data.result.id;
    const taxRate = await ReplenishmentOrderRepository.usualVatRate(
      tx,
      companyId,
    );
    let total = 0;
    for (const row of group) {
      const line = await OrderLineAddRepository.addLine(
        poId,
        userId,
        {
          productId: row.productId,
          itemDescription: row.productName,
          quantity: row.suggestedQuantity,
          unitPrice: row.unitPrice ?? undefined,
          taxRate,
        },
        logger,
        locale,
        tx,
      );
      if (!line.success) {
        return fail({
          message: t("errors.orderFailed", {
            vendor,
            reason: line.message,
          }),
          errorType: line.errorType,
        });
      }
      total = line.data.result.total;
    }
    return success({
      poId,
      poNumber: created.data.result.poNumber,
      vendorName: vendor,
      warehouseName: first.warehouseName,
      lineCount: group.length,
      total,
      currency: first.currency,
    });
  }
}
