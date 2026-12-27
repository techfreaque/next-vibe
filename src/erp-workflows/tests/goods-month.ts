/**
 * One month of a German trading company, driven only through endpoints:
 * opening balances, buy 10 units on a PO (receipt, bill, two instalments),
 * sell 6 of them (quote, order, delivery, invoice, payment) and collect the
 * open invoice carried over from the old system.
 *
 * Shared by month-goods (report cross-checks) and month-close (period lock).
 * Every amount here is computed by hand; the tests compare the system's
 * reports against these constants, never against each other's output.
 */

import { expect } from "bun:test";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { PartnerKind } from "@/contacts/enum";
import contactCreateDefinition from "@/contacts/partner/create/definition";
import openingApplyDefinition from "@/finance/opening-balance/apply/definition";
import warehouseCreateDefinition from "@/inventory/warehouse/create/definition";
import billApproveDefinition from "@/payment/bill/[billId]/approve/definition";
import billPayDefinition from "@/payment/bill/[billId]/pay/definition";
import { paymentInvoices } from "@/payment/db";
import { BillStatus, ManualPaymentMethod } from "@/payment/enum";
import estimateAcceptDefinition from "@/payment/estimate/[estimateId]/accept/definition";
import estimateSendDefinition from "@/payment/estimate/[estimateId]/send/definition";
import estimateCreateDefinition from "@/payment/estimate/create/definition";
import recordPaymentDefinition from "@/payment/invoice/[invoiceId]/record-payment/definition";
import invoiceSendDefinition from "@/payment/invoice/[invoiceId]/send/definition";
import productCreateDefinition from "@/products/catalog/create/definition";
import { ProductType } from "@/products/enum";
import poConfirmDefinition from "@/purchasing/order/[poId]/confirm/definition";
import poConvertDefinition from "@/purchasing/order/[poId]/convert-to-bill/definition";
import poReceiveDefinition from "@/purchasing/order/[poId]/receive/definition";
import poSendDefinition from "@/purchasing/order/[poId]/send/definition";
import poCreateDefinition from "@/purchasing/order/create/definition";
import poLineAddDefinition from "@/purchasing/order/line/add/definition";
import vendorCreateDefinition from "@/purchasing/vendor/create/definition";
import { salesOrderLines } from "@/sales/db";
import { SalesInvoiceMode } from "@/sales/enum";
import salesDeliverDefinition from "@/sales/order/[orderId]/deliver/definition";
import salesInvoiceDefinition from "@/sales/order/[orderId]/invoice/definition";

import {
  DAY_MS,
  expectAmount,
  isoDay,
  ok,
  trialBalance,
  type WorkflowCompany,
} from "./month-fixture";

/** SKR04-style codes of the DE template the flow books on. */
export const DE = {
  bank: "1200",
  receivable: "1400",
  inputVat: "1576",
  payable: "1600",
  grni: "1792",
  outputVat: "1740",
  inventory: "3980",
  shareCapital: "0800",
  retainedEarnings: "0860",
  revenue: "4000",
  cogs: "5000",
} as const;

/** Hand-computed amounts of the month (EUR). */
export const GOODS = {
  openingBank: 10_000,
  openingCapital: 10_000,
  openingInvoice: 500,
  /** Balances the opening TB: 10,000 + 500 debit = 10,000 + 500 credit. */
  openingRetained: 500,
  poQuantity: 10,
  poUnitCost: 20,
  /** 10 x 20 */
  poNet: 200,
  /** 200 x 19% */
  poVat: 38,
  /** 200 + 38 */
  poGross: 238,
  firstInstalment: 100,
  /** 238 - 100 */
  secondInstalment: 138,
  quoteQuantity: 8,
  deliveredQuantity: 6,
  salePrice: 50,
  /** 6 x 20 average cost */
  cogs: 120,
  /** 6 x 50 */
  saleNet: 300,
  /** 300 x 19% */
  saleVat: 57,
  /** 300 + 57 */
  saleGross: 357,
  /** 10 - 6 units left at 20 */
  inventoryLeft: 80,
  /** 10,000 - 100 - 138 + 357 + 500 */
  bankEnd: 10_619,
  /** 300 - 120 */
  grossProfit: 180,
} as const;

export interface GoodsMonth {
  customerId: string;
  vendorPartnerId: string;
  vendorId: string;
  productId: string;
  warehouseId: string;
  poId: string;
  billId: string;
  billLineIds: string[];
  orderId: string;
  saleInvoiceId: string;
  openingInvoiceId: string;
  openingEntryId: string;
}

export interface GoodsMonthHooks {
  /** After the bill is approved, before any payment. */
  afterBillApproved?: (month: Partial<GoodsMonth>) => Promise<void>;
  /** After the sales invoice is sent, before any customer payment. */
  afterInvoiceSent?: (month: Partial<GoodsMonth>) => Promise<void>;
}

/** Run the whole month. Each step fails the test with its own name. */
export async function runGoodsMonth(
  company: WorkflowCompany,
  hooks: GoodsMonthHooks = {},
): Promise<GoodsMonth> {
  const { admin: user, companyId } = company;
  const today = isoDay(new Date());
  // Issued in the old system before go-live (the import refuses later dates).
  const oldIssueDate = isoDay(
    new Date(new Date(company.periodStart).getTime() - 10 * DAY_MS),
  );
  const month: Partial<GoodsMonth> = {};

  // 1. Opening balances from the old system: bank, share capital, profit
  //    carried forward and one open customer invoice (AR ties out at 500).
  const opening = await ok(
    "opening balance apply",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: openingApplyDefinition.POST,
      user,
      data: {
        companyId,
        goLiveDate: new Date(company.periodStart),
        trialBalance: [
          "accountCode;debit;credit",
          `${DE.bank};${GOODS.openingBank};0`,
          `${DE.receivable};${GOODS.openingInvoice};0`,
          `${DE.shareCapital};0;${GOODS.openingCapital}`,
          `${DE.retainedEarnings};0;${GOODS.openingRetained}`,
        ].join("\n"),
        openItems: [
          "type;partnerName;partnerVat;documentNumber;issueDate;dueDate;currency;openAmount",
          `INVOICE;Old Customer GmbH;;OLD-2026-0042;${oldIssueDate};${today};EUR;${GOODS.openingInvoice}`,
        ].join("\n"),
        confirmed: true,
      },
    }),
  );
  expect(opening.receipt.invoiceCount).toBe(1);
  month.openingEntryId = opening.receipt.entryId;
  const [openingInvoice] = await db
    .select({ id: paymentInvoices.id })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.companyId, companyId));
  month.openingInvoiceId =
    openingInvoice?.id ?? expect.unreachable("opening invoice not created");

  // 2. Master data: customer, vendor, one stocked product, a warehouse.
  const customer = await ok(
    "contact create (customer)",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: contactCreateDefinition.POST,
      user,
      data: {
        companyId,
        kind: PartnerKind.COMPANY,
        name: "Retail Buyer GmbH",
        isCustomer: true,
        country: "DE",
        city: "Hamburg",
        vatNumber: "DE987654321",
      },
    }),
  );
  month.customerId = customer.partner.id;
  const vendorPartner = await ok(
    "contact create (vendor)",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: contactCreateDefinition.POST,
      user,
      data: {
        companyId,
        kind: PartnerKind.COMPANY,
        name: "Wholesale Supplier GmbH",
        isVendor: true,
        country: "DE",
        city: "Munich",
        vatNumber: "DE111222333",
      },
    }),
  );
  month.vendorPartnerId = vendorPartner.partner.id;
  const vendor = await ok(
    "purchasing vendor create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: vendorCreateDefinition.POST,
      user,
      data: {
        companyId,
        partnerId: vendorPartner.partner.id,
        defaultCurrency: "EUR",
        defaultPaymentTermsDays: 30,
      },
    }),
  );
  month.vendorId = vendor.id;
  const warehouse = await ok(
    "warehouse create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: warehouseCreateDefinition.POST,
      user,
      data: {
        companyId,
        name: "Main store",
        code: "MAIN",
        isActive: true,
        isDefault: true,
        negativeStockPolicy: "BLOCK",
      },
    }),
  );
  month.warehouseId = warehouse.result.id;
  const product = await ok(
    "product create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: productCreateDefinition.POST,
      user,
      data: {
        details: {
          companyId,
          name: "Steel shelf",
          type: ProductType.PHYSICAL,
          basePrice: GOODS.salePrice,
          currency: "EUR",
          defaultTaxRate: 0.19,
          unit: "pcs",
          imageUrl: undefined,
          isSubscription: false,
        },
      },
    }),
  );
  month.productId = product.result.id;

  // 3. Buy: PO 10 x 20 + 19%, receive all (Dr inventory 200 / Cr GRNI 200),
  //    bill from the PO (Dr GRNI 200 + input VAT 38 / Cr AP 238).
  const po = await ok(
    "purchase order create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: poCreateDefinition.POST,
      user,
      data: {
        companyId,
        vendorId: vendor.id,
        currency: "EUR",
        deliveryWarehouseId: warehouse.result.id,
      },
    }),
  );
  const poId = po.result.id;
  month.poId = poId;
  const poLine = await ok(
    "purchase order line add",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: poLineAddDefinition.POST,
      user,
      data: {
        poId,
        productId: product.result.id,
        itemDescription: "Steel shelf",
        quantity: GOODS.poQuantity,
        unitPrice: GOODS.poUnitCost,
        taxRate: 0.19,
      },
    }),
  );
  expectAmount("purchase order total", poLine.result.total, GOODS.poGross);
  await ok(
    "purchase order send",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: poSendDefinition.POST,
      user,
      urlPathParams: { poId },
    }),
  );
  await ok(
    "purchase order confirm",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: poConfirmDefinition.POST,
      user,
      urlPathParams: { poId },
    }),
  );
  const receipt = await ok(
    "purchase order receive",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: poReceiveDefinition.POST,
      user,
      urlPathParams: { poId },
      data: {
        warehouseId: warehouse.result.id,
        lines: [
          {
            poLineId: poLine.result.lineId,
            quantityReceived: GOODS.poQuantity,
          },
        ],
      },
    }),
  );
  expect(receipt.result.valuation?.posted ?? false).toBe(true);
  const converted = await ok(
    "purchase order convert to bill",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: poConvertDefinition.POST,
      user,
      urlPathParams: { poId },
    }),
  );
  const billId = converted.result.billId;
  month.billId = billId;
  const approved = await ok(
    "bill approve",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: billApproveDefinition.POST,
      user,
      urlPathParams: { billId },
      data: { expectedStatus: BillStatus.RECEIVED },
    }),
  );
  expect(approved.status).toBe(BillStatus.APPROVED);
  await hooks.afterBillApproved?.(month);

  // Pay the bill in two instalments: 100, then the remaining 138.
  const bank = company.accountId(DE.bank);
  const first = await ok(
    "bill pay (first instalment)",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: billPayDefinition.POST,
      user,
      urlPathParams: { billId },
      data: { accountNodeId: bank, amount: GOODS.firstInstalment },
    }),
  );
  expect(first.status).toBe(BillStatus.APPROVED);
  expectAmount(
    "bill open after instalment 1",
    first.openAmount,
    GOODS.secondInstalment,
  );
  const second = await ok(
    "bill pay (second instalment)",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: billPayDefinition.POST,
      user,
      urlPathParams: { billId },
      data: { accountNodeId: bank, amount: GOODS.secondInstalment },
    }),
  );
  expect(second.status).toBe(BillStatus.PAID);
  expectAmount("bill open after instalment 2", second.openAmount, 0);

  // 4. Sell: quote 8 x 50, accept (sales order), deliver 6 (COGS 6 x 20),
  //    invoice the delivered 6 (300 + 57), send it (Dr AR 357).
  const estimate = await ok(
    "quote create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: estimateCreateDefinition.POST,
      user,
      data: {
        companyId,
        partnerId: customer.partner.id,
        currency: "EUR",
        lines: [
          {
            description: "Steel shelf",
            productId: product.result.id,
            quantity: GOODS.quoteQuantity,
            unitPrice: GOODS.salePrice,
            taxRate: 0.19,
          },
        ],
      },
    }),
  );
  const estimateId = estimate.estimate.id;
  await ok(
    "quote send",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: estimateSendDefinition.POST,
      user,
      urlPathParams: { estimateId },
      data: {},
    }),
  );
  const accepted = await ok(
    "quote accept",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: estimateAcceptDefinition.POST,
      user,
      urlPathParams: { estimateId },
    }),
  );
  const orderId =
    accepted.orderId ?? expect.unreachable("quote accept opened no order");
  month.orderId = orderId;
  const [orderLine] = await db
    .select({ id: salesOrderLines.id })
    .from(salesOrderLines)
    .where(
      and(
        eq(salesOrderLines.orderId, orderId),
        eq(salesOrderLines.productId, product.result.id),
      ),
    );
  const orderLineId =
    orderLine?.id ?? expect.unreachable("sales order has no product line");
  const delivery = await ok(
    "sales order deliver",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: salesDeliverDefinition.POST,
      user,
      urlPathParams: { orderId },
      data: {
        warehouseId: warehouse.result.id,
        lines: [{ orderLineId, quantity: GOODS.deliveredQuantity }],
      },
    }),
  );
  expectAmount("delivery COGS", delivery.delivery.totalCogs, GOODS.cogs);
  const invoice = await ok(
    "sales order invoice",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: salesInvoiceDefinition.POST,
      user,
      urlPathParams: { orderId },
      data: { mode: SalesInvoiceMode.DELIVERED },
    }),
  );
  expectAmount("sales invoice net", invoice.invoice.netAmount, GOODS.saleNet);
  expectAmount("sales invoice VAT", invoice.invoice.taxAmount, GOODS.saleVat);
  expectAmount("sales invoice total", invoice.invoice.total, GOODS.saleGross);
  const saleInvoiceId = invoice.invoice.invoiceId;
  month.saleInvoiceId = saleInvoiceId;
  await ok(
    "sales invoice send",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceSendDefinition.POST,
      user,
      urlPathParams: { invoiceId: saleInvoiceId },
      data: {},
    }),
  );
  await hooks.afterInvoiceSent?.(month);

  // 5. Collect: the sales invoice in full and the carried-over invoice.
  for (const [invoiceId, amount, step] of [
    [saleInvoiceId, GOODS.saleGross, "record payment (sales invoice)"],
    [
      month.openingInvoiceId,
      GOODS.openingInvoice,
      "record payment (opening invoice)",
    ],
  ] as const) {
    await ok(
      step,
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: recordPaymentDefinition.POST,
        user,
        urlPathParams: { invoiceId },
        data: {
          amount,
          method: ManualPaymentMethod.BANK_TRANSFER,
          accountNodeId: bank,
        },
      }),
    );
  }

  const tb = await trialBalance(company);
  expect(tb.isBalanced).toBe(true);

  return {
    customerId: month.customerId,
    vendorPartnerId: month.vendorPartnerId,
    vendorId: month.vendorId,
    productId: month.productId,
    warehouseId: month.warehouseId,
    poId,
    billId,
    billLineIds: [],
    orderId,
    saleInvoiceId,
    openingInvoiceId: month.openingInvoiceId,
    openingEntryId: month.openingEntryId,
  };
}
