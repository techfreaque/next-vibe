/**
 * Order to cash on a real database, in process:
 * quote -> accept -> sales order -> partial delivery (stock + COGS) ->
 * 30% down payment invoice -> second delivery -> final invoice with the down
 * payment deducted -> payments -> AR at zero and VAT in the tax report.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, inArray, sql } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { JournalSourceType, LineType } from "@/chart-of-accounts/enum";
import taxReportDefinition from "@/chart-of-accounts/reports/tax-report/definition";
import contactDefinition from "@/contacts/partner/[partnerId]/get/definition";
import contactsDefinition from "@/contacts/partner/list/definition";
import { formatPartnerCurrencyAmounts } from "@/contacts/partner/shared/balance";
import { scopedTranslation as contactsTranslation } from "@/contacts/i18n";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { stockLevels, stockMovements } from "@/inventory/db";
import { paymentEstimateLines, paymentEstimates, paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { EstimateStatus, InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";
import acceptDefinition from "@/payment/estimate/[estimateId]/accept/definition";
import convertDefinition from "@/payment/estimate/[estimateId]/convert-to-invoice/definition";
import estimateCreateDefinition from "@/payment/estimate/create/definition";
import { estimateDraftLineSchema } from "@/payment/estimate/shared/draft-fields";
import recordPaymentDefinition from "@/payment/invoice/[invoiceId]/record-payment/definition";
import sendDefinition from "@/payment/invoice/[invoiceId]/send/definition";

import { salesDeliveries, salesOrderLines, salesOrders } from "../db";
import {
  SalesInvoiceMode,
  SalesInvoiceStatus,
  SalesOrderStatus,
} from "../enum";
import deliverDefinition from "../order/[orderId]/deliver/definition";
import getDefinition from "../order/[orderId]/get/definition";
import invoiceDefinition from "../order/[orderId]/invoice/definition";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
  STOCK_ON_HAND,
  STOCK_UNIT_COST,
} from "./fixture";

const TIMEOUT = 90_000;
const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const fixtureLogger = createEndpointLogger(false, defaultLocale);
const today = new Date().toISOString().slice(0, 10);

describe("order to cash", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let estimateId: string;
  let orderId: string;
  let goodsLineId: string;
  const invoiceIds: string[] = [];
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Sales test o2c ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    fixture = created;
    cleanups.push(() => deleteSalesFixture(created.companyId));

    // A sent quote: 10 brackets at 10.00 (19%) and one installation at
    // 100.00 (7%). Net 200.00.
    const [estimate] = await db
      .insert(paymentEstimates)
      .values({
        companyId: fixture.companyId,
        estimateNumber: "EST-O2C-0001",
        status: EstimateStatus.SENT,
        partnerId: fixture.partnerId,
        customerName: "Acme Buyer GmbH",
        customerEmail: "buyer@example.com",
        currency: "EUR",
        subtotal: 200,
        taxAmount: 26,
        total: 226,
        sentAt: new Date(),
      })
      .returning({ id: paymentEstimates.id });
    estimateId = estimate?.id ?? "";
    await db.insert(paymentEstimateLines).values([
      {
        estimateId,
        description: "Steel bracket",
        productId: fixture.goodsProductId,
        quantity: 10,
        unitPrice: 10,
        taxRate: 0.19,
        taxAmount: 19,
        lineTotal: 119,
        sortOrder: 0,
      },
      {
        estimateId,
        description: "Installation",
        productId: fixture.serviceProductId,
        quantity: 1,
        unitPrice: 100,
        taxRate: 0.07,
        taxAmount: 7,
        lineTotal: 107,
        sortOrder: 1,
      },
    ]);
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const sendInvoice = async (invoiceId: string): Promise<void> => {
    const sent = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: sendDefinition.POST,
      urlPathParams: { invoiceId },
      user: admin,
      data: {},
    });
    expect(sent.success ? true : sent.message).toBe(true);
  };

  const deliver = async (
    deliveryId: string,
    quantity: number,
  ) =>
    await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: deliverDefinition.POST,
      urlPathParams: { orderId },
      data: {
        deliveryId,
        lines: [{ orderLineId: goodsLineId, quantity }],
      },
      user: admin,
    });

  const customerAmounts = async (
    openByCurrency: { currency: string; amount: number }[],
    toBillByCurrency: { currency: string; amount: number }[],
    expectedOrderId = orderId,
  ): Promise<void> => {
    const customer = await sendTestRequest({
      endpoint: contactDefinition.GET,
      toolExecutionContext: undefined,
      urlPathParams: { partnerId: fixture.partnerId },
      user: admin,
    });
    expect(customer).toMatchObject({
      success: true,
      data: { workspace: { openByCurrency, toBillByCurrency, toBillOrderIds: toBillByCurrency.length ? [expectedOrderId] : [] } },
    });
    const list = await sendTestRequest({
      endpoint: contactsDefinition.GET,
      toolExecutionContext: undefined,
      data: contactsDefinition.GET.requestSchema.parse({
        companyId: fixture.companyId,
      }),
      user: admin,
    });
    expect(list).toMatchObject({
      success: true,
      data: { partners: expect.arrayContaining([
        expect.objectContaining({
          partnerId: fixture.partnerId,
          openBalance:
            formatPartnerCurrencyAmounts(openByCurrency, defaultLocale) ||
            contactsTranslation.scopedT(defaultLocale).t("widget.noOpenBalance"),
          toBill:
            formatPartnerCurrencyAmounts(toBillByCurrency, defaultLocale) ||
            contactsTranslation.scopedT(defaultLocale).t("widget.noToBill"),
        }),
      ]) },
    });
  };

  it(
    "accepting the quote opens a confirmed order and bills only what is due",
    async () => {
      const accepted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: acceptDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(accepted.success ? true : accepted.message).toBe(true);
      if (!accepted.success || !accepted.data.orderId) {
        return;
      }
      orderId = accepted.data.orderId;

      const [order] = await db
        .select()
        .from(salesOrders)
        .where(eq(salesOrders.id, orderId));
      expect(order).toMatchObject({
        companyId: fixture.companyId,
        partnerId: fixture.partnerId,
        estimateId,
        status: SalesOrderStatus.CONFIRMED,
        subtotal: 200,
        taxAmount: 26,
        total: 226,
      });
      const lines = await db
        .select()
        .from(salesOrderLines)
        .where(eq(salesOrderLines.orderId, orderId));
      expect(lines).toHaveLength(2);
      await customerAmounts([], [{ currency: "EUR", amount: 226 }]);
      goodsLineId =
        lines.find((line) => line.productId === fixture.goodsProductId)?.id ??
        "";

      const converted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: convertDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      // The quote bills through its order: before any delivery that is the
      // service alone, never the undelivered goods.
      expect(converted.success ? true : converted.message).toBe(true);
      if (!converted.success) {
        return;
      }
      const [due] = await db
        .select({ id: paymentInvoices.id, amount: paymentInvoices.amount })
        .from(paymentInvoices)
        .innerJoin(
          paymentInvoiceLines,
          eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
        )
        .where(eq(paymentInvoices.companyId, fixture.companyId));
      expect(Number(due?.amount)).toBe(107);

      // Nothing is left to bill, so a second click makes no second invoice.
      const again = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: convertDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(!again.success && again.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );

      const { InvoiceVoidRepository } = await import(
        "@/payment/invoice/[invoiceId]/void/repository"
      );
      const voided = await InvoiceVoidRepository.voidInvoice(
        admin.id,
        { invoiceId: due?.id ?? "" },
        fixtureLogger,
      );
      expect(voided.success ? true : voided.message).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "a partial delivery issues stock and books COGS at average cost, once",
    async () => {
      const deliveryId = crypto.randomUUID();
      const first = await deliver(deliveryId, 4);
      expect(first.success ? true : first.message).toBe(true);
      if (!first.success) {
        return;
      }
      expect(first.data.delivery).toMatchObject({
        status: SalesOrderStatus.PARTIALLY_DELIVERED,
        totalCogs: 4 * STOCK_UNIT_COST,
        replay: false,
      });
      const journalEntryId = first.data.delivery.journalEntryId ?? "";
      expect(journalEntryId).toBeTruthy();

      // Double submit with the same key changes nothing.
      const replay = await deliver(deliveryId, 4);
      expect(replay.success && replay.data.delivery.replay).toBe(true);

      const [level] = await db
        .select({ onHand: stockLevels.quantityOnHand })
        .from(stockLevels)
        .where(
          and(
            eq(stockLevels.warehouseId, fixture.warehouseId),
            eq(stockLevels.productId, fixture.goodsProductId),
          ),
        );
      expect(level?.onHand).toBe(STOCK_ON_HAND - 4);

      const movements = await db
        .select()
        .from(stockMovements)
        .where(eq(stockMovements.sourceId, deliveryId));
      expect(movements).toHaveLength(1);
      expect(movements[0]).toMatchObject({
        sourceType: "SALES_DELIVERY",
        quantity: -4,
        unitCost: STOCK_UNIT_COST,
        journalEntryId,
      });

      const [entry] = await db
        .select({ sourceType: journalEntries.sourceType })
        .from(journalEntries)
        .where(eq(journalEntries.id, journalEntryId));
      expect(entry?.sourceType).toBe(JournalSourceType.SALES_DELIVERY);
      const [delivery] = await db
        .select({ journalEntryId: salesDeliveries.journalEntryId })
        .from(salesDeliveries)
        .where(eq(salesDeliveries.id, deliveryId));
      expect(delivery?.journalEntryId).toBe(journalEntryId);

      const lines = await db
        .select({
          accountId: journalEntryLines.accountId,
          type: journalEntryLines.type,
          amount: journalEntryLines.amount,
        })
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, journalEntryId));
      expect(
        lines
          .map((line) => ({ ...line, amount: Number(line.amount) }))
          .toSorted((a, b) => a.type.localeCompare(b.type)),
      ).toEqual([
        {
          accountId: fixture.accounts.inventory,
          type: LineType.CREDIT,
          amount: 18,
        },
        { accountId: fixture.accounts.cogs, type: LineType.DEBIT, amount: 18 },
      ]);

      // More than is open is refused.
      const tooMuch = await deliver(crypto.randomUUID(), 7);
      expect(!tooMuch.success && tooMuch.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "a 30% down payment invoices 60.00 net split by tax rate",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceDefinition.POST,
        urlPathParams: { orderId },
        data: { mode: SalesInvoiceMode.DOWN_PAYMENT, downPaymentPercent: 30 },
        user: admin,
      });
      expect(result.success ? true : result.message).toBe(true);
      if (!result.success) {
        return;
      }
      // 30.00 at 19% and 30.00 at 7%.
      expect(result.data.invoice).toMatchObject({
        netAmount: 60,
        taxAmount: 7.8,
        total: 67.8,
        // Four delivered brackets and the service are still invoiceable.
        invoiceStatus: SalesInvoiceStatus.TO_INVOICE,
      });
      invoiceIds.push(result.data.invoice.invoiceId);
      const [invoice] = await db
        .select({
          partnerId: paymentInvoices.partnerId,
          status: paymentInvoices.status,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, result.data.invoice.invoiceId));
      expect(invoice).toEqual({
        partnerId: fixture.partnerId,
        status: InvoiceStatus.DRAFT,
      });
      await sendInvoice(result.data.invoice.invoiceId);
      await customerAmounts(
        [{ currency: "EUR", amount: 67.8 }],
        [{ currency: "EUR", amount: 158.2 }],
      );
    },
    TIMEOUT,
  );

  it(
    "the final invoice after the last delivery deducts the down payment",
    async () => {
      const second = await deliver(crypto.randomUUID(), 6);
      expect(second.success && second.data.delivery.status).toBe(
        SalesOrderStatus.DELIVERED,
      );

      const invoiceDelivered = () =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: invoiceDefinition.POST,
          urlPathParams: { orderId },
          data: { mode: SalesInvoiceMode.DELIVERED },
          user: admin,
        });
      // A voided draft gives its quantities back: the order invoices again.
      const firstDraft = await invoiceDelivered();
      expect(firstDraft.success ? true : firstDraft.message).toBe(true);
      if (!firstDraft.success) {
        return;
      }
      const { InvoiceVoidRepository } = await import(
        "@/payment/invoice/[invoiceId]/void/repository"
      );
      const voided = await InvoiceVoidRepository.voidInvoice(
        admin.id,
        { invoiceId: firstDraft.data.invoice.invoiceId },
        fixtureLogger,
      );
      expect(voided.success ? true : voided.message).toBe(true);
      const afterVoid = await db
        .select({ quantityInvoiced: salesOrderLines.quantityInvoiced })
        .from(salesOrderLines)
        .where(eq(salesOrderLines.orderId, orderId));
      expect(afterVoid.map((line) => Number(line.quantityInvoiced))).toEqual([
        0, 0,
      ]);

      const result = await invoiceDelivered();
      expect(result.success ? true : result.message).toBe(true);
      if (!result.success) {
        return;
      }
      // 200.00 net / 26.00 VAT less the down payment 60.00 / 7.80.
      expect(result.data.invoice).toMatchObject({
        netAmount: 140,
        taxAmount: 18.2,
        total: 158.2,
        invoiceStatus: SalesInvoiceStatus.INVOICED,
      });
      const invoiceId = result.data.invoice.invoiceId;
      invoiceIds.push(invoiceId);
      await customerAmounts([{ currency: "EUR", amount: 67.8 }], []);

      const deductions = await db
        .select({
          quantity: paymentInvoiceLines.quantity,
          unitPrice: paymentInvoiceLines.unitPrice,
          taxRate: paymentInvoiceLines.taxRate,
        })
        .from(paymentInvoiceLines)
        .where(
          and(
            eq(paymentInvoiceLines.invoiceId, invoiceId),
            sql`${paymentInvoiceLines.quantity} < 0`,
          ),
        );
      expect(
        deductions
          .map((line) => ({
            quantity: Number(line.quantity),
            unitPrice: Number(line.unitPrice),
            taxRate: Number(line.taxRate),
          }))
          .toSorted((a, b) => a.taxRate - b.taxRate),
      ).toEqual([
        { quantity: -1, unitPrice: 30, taxRate: 0.07 },
        { quantity: -1, unitPrice: 30, taxRate: 0.19 },
      ]);

      const order = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { orderId },
        user: admin,
      });
      expect(order.success).toBe(true);
      if (!order.success) {
        return;
      }
      expect(order.data.invoiceStatus).toBe(SalesInvoiceStatus.INVOICED);
      expect(
        order.data.lines.map((line) => [line.quantityInvoiced, line.quantity]),
      ).toEqual([
        [10, 10],
        [1, 1],
      ]);
      // Two voided drafts, the down payment and the final invoice.
      expect(order.data.invoices).toHaveLength(4);

      await sendInvoice(invoiceId);
    },
    TIMEOUT,
  );

  it(
    "paying both invoices clears receivables and the VAT shows in the tax report",
    async () => {
      const invoices = await db
        .select({ id: paymentInvoices.id, amount: paymentInvoices.amount })
        .from(paymentInvoices)
        .where(inArray(paymentInvoices.id, invoiceIds));
      expect(invoices).toHaveLength(2);
      for (const invoice of invoices) {
        const paid = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: recordPaymentDefinition.POST,
          urlPathParams: { invoiceId: invoice.id },
          data: {
            amount: Number(invoice.amount),
            method: ManualPaymentMethod.BANK_TRANSFER,
            accountNodeId: fixture.accounts.bank,
          },
          user: admin,
        });
        expect(paid.success ? true : paid.message).toBe(true);
      }

      const balance = getInvoiceOpenBalanceParts(db, fixture.companyId);
      const open = await db
        .select({ id: paymentInvoices.id, open: balance.openAmount })
        .from(paymentInvoices)
        .leftJoin(balance.payments, balance.paymentJoin)
        .leftJoin(balance.credits, balance.creditJoin)
        .where(inArray(paymentInvoices.id, invoiceIds));
      expect(open.map((row) => Number(row.open))).toEqual([0, 0]);

      const [receivable] = await db
        .select({
          net: sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)`,
        })
        .from(journalEntryLines)
        .where(eq(journalEntryLines.accountId, fixture.accounts.receivable));
      expect(Number(receivable?.net)).toBe(0);

      const invoiceVat = await db
        .select({
          vat: sql<string>`coalesce(sum(${paymentInvoiceLines.taxAmount}), 0)`,
        })
        .from(paymentInvoiceLines)
        .where(inArray(paymentInvoiceLines.invoiceId, invoiceIds));
      const report = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taxReportDefinition.GET,
        data: {
          companyId: fixture.companyId,
          currency: "EUR",
          from: day(today),
          to: day(today),
        },
        user: admin,
      });
      expect(report.success ? true : report.message).toBe(true);
      if (!report.success) {
        return;
      }
      expect(report.data.vatCollected).toBe(26);
      expect(Number(invoiceVat[0]?.vat)).toBe(26);
    },
    TIMEOUT,
  );

  it("requires a manual price and records a verbal yes without sending an offer", async () => {
    const service = { description: "Consultation" };
    expect(estimateDraftLineSchema.safeParse(service).success).toBe(false);
    expect(estimateDraftLineSchema.safeParse({ ...service, unitPrice: "" }).success).toBe(false);
    expect(estimateDraftLineSchema.safeParse({ ...service, unitPrice: 0 }).success).toBe(true);
    expect(estimateDraftLineSchema.safeParse({ ...service, productId: fixture.goodsProductId }).success).toBe(true);
    const draft = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: estimateCreateDefinition.POST,
      user: admin,
      data: {
        companyId: fixture.companyId,
        partnerId: fixture.partnerId,
        lines: [{ ...service, quantity: 1, unitPrice: 40, taxRate: 0 }],
      },
    });
    expect(draft.success).toBe(true);
    if (!draft.success) {
      return;
    }
    const estimateId = draft.data.estimate.id;
    const accepted = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: acceptDefinition.POST,
      user: admin,
      urlPathParams: { estimateId },
    });
    expect(accepted).toMatchObject({
      success: true,
      data: { orderId: expect.any(String), orderNumber: expect.any(String) },
    });
    const [estimate] = await db.select({
      status: paymentEstimates.status,
      sentAt: paymentEstimates.sentAt,
    }).from(paymentEstimates).where(eq(paymentEstimates.id, estimateId));
    expect(estimate).toEqual({ status: EstimateStatus.ACCEPTED, sentAt: null });
    if (accepted.success && accepted.data.orderId) {
      await customerAmounts([], [{ currency: "EUR", amount: 40 }], accepted.data.orderId);
    }
  }, TIMEOUT);

});
