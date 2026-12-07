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
