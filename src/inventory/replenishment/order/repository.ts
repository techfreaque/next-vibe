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
import { OrderCancelRepository } from "@/purchasing/order/[poId]/cancel/repository";
import { OrderCreateRepository } from "@/purchasing/order/create/repository";
import { OrderLineAddRepository } from "@/purchasing/order/line/add/repository";

import { resolveReplenishmentCompany } from "../access";
import { type ReplenishmentRow, replenishmentRows } from "../compute";
import { scopedTranslation } from "../i18n";
import type {
  ReplenishmentOrderRequestOutput,
  ReplenishmentOrderResponseOutput,
} from "./definition";

type Order = ReplenishmentOrderResponseOutput["orders"][number];

/** The replenishment run in progress per company on this server. */
const runningByCompany = new Map<string, Promise<void>>();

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
      // One run per company at a time on this server: a second click waits
      // for the first run's drafts and then sees them as on order instead
      // of ordering the same shortfall again. (A DB lock would hold a pool
      // connection while the drafts need others, and starve the pool.)
      const previous = runningByCompany.get(companyId) ?? Promise.resolve();
      const run = previous.then(() =>
        ReplenishmentOrderRepository.orderForCompany(
          companyId,
          userId,
          data,
          logger,
          locale,
        ),
      );
      const settled = run.then(
        () => undefined,
        () => undefined,
      );
      runningByCompany.set(companyId, settled);
      try {
        return await run;
      } finally {
        if (runningByCompany.get(companyId) === settled) {
          runningByCompany.delete(companyId);
        }
      }
    } catch (error) {
      logger.error("Failed to order replenishment", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async orderForCompany(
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
    const rows = await replenishmentRows(db, companyId, userId, {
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
    logger.info("Replenishment drafts created", {
      companyId,
      orders: orders.length,
      skipped: withoutVendor.length,
    });
    return success({
      orders,
      withoutVendor: withoutVendor.map((row) => ({
        productName: row.productName,
        warehouseName: row.warehouseName,
      })),
    });
  }

  /**
   * One draft purchase order with a line per row at the vendor price. A
   * failed line cancels the draft so no half order stays behind.
   */
  private static async createDraft(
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
      },
      logger,
      locale,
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
          taxRate: undefined,
        },
        logger,
        locale,
      );
      if (!line.success) {
        await OrderCancelRepository.cancelOrder(poId, userId, logger, locale);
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
