/**
 * Sales Order Get Repository
 * Reads one order with lines, deliveries (incl. cost booked) and invoices.
 */

import "server-only";

import { asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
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
import { contactPartners } from "@/contacts/db";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { lineShape } from "@/finance/line-shape";
import { warehouses } from "@/inventory/db";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { companyProject } from "@/projects/shared/company-project";

import {
  salesDeliveries,
  salesDeliveryLines,
  salesOrderInvoices,
  salesOrderLines,
  salesOrders,
} from "../../../db";
import { SalesDeliveryKind } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { cogsFromLines } from "../../shared/cogs";
import {
  authorizeOrder,
  OPEN_ORDER_STATUSES,
  physicalProductIds,
} from "../../shared/orders";
import { shippingWarehouses } from "../../shared/shipping";
import type { SalesOrderGetResponseOutput } from "./definition";

/** Issued invoices; a draft or a void one is owed by nobody. */
const OWED_STATUSES: readonly string[] = [
  InvoiceStatus.OPEN,
  InvoiceStatus.PAID,
];

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

export class SalesOrderGetRepository {
  static async getOrder(
    orderId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeOrder(
        orderId,
        userId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
        {
          notFound: t("errors.notFound.description"),
          forbidden: t("errors.forbidden.description"),
        },
      );
      if (!access.success) {
        return access;
      }
      const [order] = await db
        .select()
        .from(salesOrders)
        .where(eq(salesOrders.id, orderId));
      if (!order) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const partnerIds = [order.partnerId, order.deliveryPartnerId].filter(
        (id): id is string => Boolean(id),
      );
      const partners = await db
        .select({
          id: contactPartners.id,
          name: contactPartners.name,
          addressLine1: contactPartners.addressLine1,
          addressLine2: contactPartners.addressLine2,
          postalCode: contactPartners.postalCode,
          city: contactPartners.city,
          country: contactPartners.country,
        })
        .from(contactPartners)
        .where(inArray(contactPartners.id, partnerIds));
      const partner = partners.find((row) => row.id === order.partnerId);
      const shipTo =
        partners.find((row) => row.id === order.deliveryPartnerId) ?? partner;

      const lines = await db
        .select()
        .from(salesOrderLines)
        .where(eq(salesOrderLines.orderId, orderId))
        .orderBy(asc(salesOrderLines.sortOrder));
      const physical = await physicalProductIds(
        db,
        lines.map((line) => line.productId),
      );

      const deliveries = await db
        .select({
          id: salesDeliveries.id,
          kind: salesDeliveries.kind,
          deliveryNumber: salesDeliveries.deliveryNumber,
          deliveredAt: salesDeliveries.deliveredAt,
          warehouseName: warehouses.name,
          journalEntryId: salesDeliveries.journalEntryId,
          notes: salesDeliveries.notes,
        })
        .from(salesDeliveries)
        .leftJoin(warehouses, eq(warehouses.id, salesDeliveries.warehouseId))
        .where(eq(salesDeliveries.orderId, orderId))
        .orderBy(asc(salesDeliveries.deliveredAt));
      const deliveryLines = deliveries.length
        ? await db
            .select()
            .from(salesDeliveryLines)
            .where(
              inArray(
                salesDeliveryLines.deliveryId,
                deliveries.map((delivery) => delivery.id),
              ),
            )
        : [];

      const { payments, credits, paymentJoin, creditJoin, openAmount } =
        getInvoiceOpenBalanceParts(db, order.companyId, order.currency);
      const invoices = await db
        .select({
          invoiceId: salesOrderInvoices.invoiceId,
          kind: salesOrderInvoices.kind,
          amount: salesOrderInvoices.amount,
          createdAt: salesOrderInvoices.createdAt,
          invoiceNumber: paymentInvoices.invoiceNumber,
          invoiceStatus: paymentInvoices.status,
          invoiceTotal: paymentInvoices.amount,
          openAmount,
        })
        .from(salesOrderInvoices)
        .leftJoin(
          paymentInvoices,
          eq(paymentInvoices.id, salesOrderInvoices.invoiceId),
        )
        .leftJoin(payments, paymentJoin)
        .leftJoin(credits, creditJoin)
        .where(eq(salesOrderInvoices.orderId, orderId))
        .orderBy(asc(salesOrderInvoices.createdAt));

      // Free stock only matters while something can still be shipped.
      const shippingFrom = OPEN_ORDER_STATUSES.includes(order.status)
        ? await shippingWarehouses(db, order.companyId, [...physical])
        : [];

      const project = order.projectId
        ? await companyProject(db, order.projectId, order.companyId)
        : null;
      const [warehouse] = order.warehouseId
        ? await db
            .select({ name: warehouses.name })
            .from(warehouses)
            .where(eq(warehouses.id, order.warehouseId))
        : [];

      return success({
        id: order.id,
        companyId: order.companyId,
        orderNumber: order.orderNumber,
        status: order.status,
        invoiceStatus: order.invoiceStatus,
        partnerId: order.partnerId,
        partnerName: partner?.name ?? "",
        deliveryPartnerId: order.deliveryPartnerId,
        shipToName: shipTo?.name ?? "",
        shipToAddress: shipTo
          ? [
              shipTo.addressLine1,
              shipTo.addressLine2,
              [shipTo.postalCode, shipTo.city].filter(Boolean).join(" "),
              formatCountryDisplayName(shipTo.country, locale),
            ].filter((part): part is string => Boolean(part))
          : [],
        warehouseId: order.warehouseId,
        warehouseName: warehouse?.name ?? null,
        projectId: project?.id ?? null,
        projectName: project?.name ?? null,
        estimateId: order.estimateId,
        currency: order.currency,
        orderDate: order.orderDate,
        commitmentDate: order.commitmentDate,
        customerReference: order.customerReference,
        paymentTermsDays: order.paymentTermsDays,
        notes: order.notes,
        subtotal: order.subtotal,
        taxAmount: order.taxAmount,
        total: order.total,
        canWrite: WRITE_ROLES.includes(access.data.role),
        canInvoice: canManageCompanyDocuments(access.data.role),
        lines: lines.map((line) => ({
          id: line.id,
          productId: line.productId,
          description: line.description,
          ...lineShape(line),
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          discountPercent: line.discountPercent,
          taxRate: line.taxRate,
          taxAmount: line.taxAmount,
          lineTotal: line.lineTotal,
          quantityDelivered: line.quantityDelivered,
          quantityInvoiced: line.quantityInvoiced,
          quantityReturned: line.quantityReturned,
          stocked: Boolean(line.productId && physical.has(line.productId)),
        })),
        deliveries: deliveries.map((delivery) => {
          const own = deliveryLines.filter(
            (line) => line.deliveryId === delivery.id,
          );
          return {
            ...delivery,
            totalCogs:
              cogsFromLines(own) *
              (delivery.kind === SalesDeliveryKind.RETURN ? -1 : 1),
            lines: own.map((line) => ({
              orderLineId: line.orderLineId,
              quantity: line.quantity,
              unitCost: line.unitCost,
            })),
          };
        }),
        invoices: invoices.map((invoice) => ({
          ...invoice,
          invoiceTotal:
            invoice.invoiceTotal === null ? null : Number(invoice.invoiceTotal),
          openAmount: OWED_STATUSES.includes(invoice.invoiceStatus ?? "")
            ? Number(invoice.openAmount)
            : null,
        })),
        warehouses: shippingFrom,
      });
    } catch (error) {
      logger.error("Failed to load sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
