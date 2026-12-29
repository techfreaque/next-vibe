/**
 * Sales enums
 * Sales order lifecycle: quotation -> order -> delivery -> invoice.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Delivery-side lifecycle of a sales order. */
export const {
  enum: SalesOrderStatus,
  options: SalesOrderStatusOptions,
  Value: SalesOrderStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.orderStatus.draft",
  CONFIRMED: "enums.orderStatus.confirmed",
  PARTIALLY_DELIVERED: "enums.orderStatus.partiallyDelivered",
  DELIVERED: "enums.orderStatus.delivered",
  CANCELLED: "enums.orderStatus.cancelled",
});

/** Invoicing-side status, independent of delivery (Odoo invoice_status). */
export const {
  enum: SalesInvoiceStatus,
  options: SalesInvoiceStatusOptions,
  Value: SalesInvoiceStatusValue,
} = createEnumOptions(scopedTranslation, {
  NOTHING: "enums.invoiceStatus.nothing",
  TO_INVOICE: "enums.invoiceStatus.toInvoice",
  PARTIALLY_INVOICED: "enums.invoiceStatus.partiallyInvoiced",
  INVOICED: "enums.invoiceStatus.invoiced",
});

/** Kind of invoice raised from a sales order. */
export const {
  enum: SalesOrderInvoiceKind,
  options: SalesOrderInvoiceKindOptions,
  Value: SalesOrderInvoiceKindValue,
} = createEnumOptions(scopedTranslation, {
  REGULAR: "enums.invoiceKind.regular",
  DOWN_PAYMENT: "enums.invoiceKind.downPayment",
});

/** Goods on their way out to the customer, or back from them. */
export const {
  enum: SalesDeliveryKind,
  options: SalesDeliveryKindOptions,
  Value: SalesDeliveryKindValue,
} = createEnumOptions(scopedTranslation, {
  DELIVERY: "enums.deliveryKind.delivery",
  RETURN: "enums.deliveryKind.return",
});

/** What the customer gets for returned goods (request option, not stored). */
export const {
  enum: SalesReturnSettlement,
  options: SalesReturnSettlementOptions,
  Value: SalesReturnSettlementValue,
} = createEnumOptions(scopedTranslation, {
  CREDIT: "enums.returnSettlement.credit",
  REPLACE: "enums.returnSettlement.replace",
  STOCK_ONLY: "enums.returnSettlement.stockOnly",
});

/** The records one sale runs through. */
export const {
  enum: SaleStepKind,
  options: SaleStepKindOptions,
  Value: SaleStepKindValue,
} = createEnumOptions(scopedTranslation, {
  DEAL: "enums.saleStep.deal",
  QUOTE: "enums.saleStep.quote",
  ORDER: "enums.saleStep.order",
  DELIVERY: "enums.saleStep.delivery",
  RETURN: "enums.saleStep.return",
  INVOICE: "enums.saleStep.invoice",
  CREDIT_NOTE: "enums.saleStep.creditNote",
});

/** Where a step of a sale stands, in words that need no bookkeeping. */
export const {
  enum: SaleStepStatus,
  options: SaleStepStatusOptions,
  Value: SaleStepStatusValue,
} = createEnumOptions(scopedTranslation, {
  RUNNING: "enums.saleStepStatus.running",
  WON: "enums.saleStepStatus.won",
  LOST: "enums.saleStepStatus.lost",
  DRAFT: "enums.saleStepStatus.draft",
  WITH_CUSTOMER: "enums.saleStepStatus.withCustomer",
  ACCEPTED: "enums.saleStepStatus.accepted",
  DECLINED: "enums.saleStepStatus.declined",
  EXPIRED: "enums.saleStepStatus.expired",
  CONFIRMED: "enums.orderStatus.confirmed",
  PARTIALLY_DELIVERED: "enums.orderStatus.partiallyDelivered",
  DELIVERED: "enums.orderStatus.delivered",
  CANCELLED: "enums.orderStatus.cancelled",
  UNPAID: "enums.saleStepStatus.unpaid",
  PARTLY_PAID: "enums.saleStepStatus.partlyPaid",
  PAID: "enums.saleStepStatus.paid",
});

/** What an order invoice bills (request option, not stored). */
export const {
  enum: SalesInvoiceMode,
  options: SalesInvoiceModeOptions,
  Value: SalesInvoiceModeValue,
} = createEnumOptions(scopedTranslation, {
  DELIVERED: "enums.invoiceMode.delivered",
  DOWN_PAYMENT: "enums.invoiceMode.downPayment",
  LINES: "enums.invoiceMode.lines",
});

export const SalesInvoiceModeDB = [
  SalesInvoiceMode.DELIVERED,
  SalesInvoiceMode.DOWN_PAYMENT,
  SalesInvoiceMode.LINES,
] as const;

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const SalesOrderStatusDB = [
  SalesOrderStatus.DRAFT,
  SalesOrderStatus.CONFIRMED,
  SalesOrderStatus.PARTIALLY_DELIVERED,
  SalesOrderStatus.DELIVERED,
  SalesOrderStatus.CANCELLED,
] as const;
export const SalesInvoiceStatusDB = [
  SalesInvoiceStatus.NOTHING,
  SalesInvoiceStatus.TO_INVOICE,
  SalesInvoiceStatus.PARTIALLY_INVOICED,
  SalesInvoiceStatus.INVOICED,
] as const;
export const SalesOrderInvoiceKindDB = [
  SalesOrderInvoiceKind.REGULAR,
  SalesOrderInvoiceKind.DOWN_PAYMENT,
] as const;
export const SalesDeliveryKindDB = [
  SalesDeliveryKind.DELIVERY,
  SalesDeliveryKind.RETURN,
] as const;
export const SalesReturnSettlementDB = [
  SalesReturnSettlement.CREDIT,
  SalesReturnSettlement.REPLACE,
  SalesReturnSettlement.STOCK_ONLY,
] as const;
export const SaleStepKindDB = [
  SaleStepKind.DEAL,
  SaleStepKind.QUOTE,
  SaleStepKind.ORDER,
  SaleStepKind.DELIVERY,
  SaleStepKind.RETURN,
  SaleStepKind.INVOICE,
  SaleStepKind.CREDIT_NOTE,
] as const;
export const SaleStepStatusDB = [
  SaleStepStatus.RUNNING,
  SaleStepStatus.WON,
  SaleStepStatus.LOST,
  SaleStepStatus.DRAFT,
  SaleStepStatus.WITH_CUSTOMER,
  SaleStepStatus.ACCEPTED,
  SaleStepStatus.DECLINED,
  SaleStepStatus.EXPIRED,
  SaleStepStatus.CONFIRMED,
  SaleStepStatus.PARTIALLY_DELIVERED,
  SaleStepStatus.DELIVERED,
  SaleStepStatus.CANCELLED,
  SaleStepStatus.UNPAID,
  SaleStepStatus.PARTLY_PAID,
  SaleStepStatus.PAID,
] as const;
