import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";

import {
  SalesInvoiceStatus,
  SalesInvoiceStatusDB,
  SalesOrderStatus,
  SalesOrderStatusDB,
} from "../../enum";
import type { SalesT } from "../../i18n";

const orderVariants = {
  [SalesOrderStatus.DRAFT]: "muted",
  [SalesOrderStatus.CONFIRMED]: "info",
  [SalesOrderStatus.PARTIALLY_DELIVERED]: "warning",
  [SalesOrderStatus.DELIVERED]: "success",
  [SalesOrderStatus.CANCELLED]: "muted",
} satisfies Record<(typeof SalesOrderStatusDB)[number], StatusPillVariant>;

const invoiceVariants = {
  [SalesInvoiceStatus.NOTHING]: "muted",
  [SalesInvoiceStatus.TO_INVOICE]: "warning",
  [SalesInvoiceStatus.PARTIALLY_INVOICED]: "info",
  [SalesInvoiceStatus.INVOICED]: "success",
} satisfies Record<(typeof SalesInvoiceStatusDB)[number], StatusPillVariant>;

export function salesOrderStatus(
  status: string,
  t: SalesT,
): { label: string; variant: StatusPillVariant } {
  const known = SalesOrderStatusDB.find((key) => key === status);
  return known
    ? { label: t(known), variant: orderVariants[known] }
    : { label: status, variant: "muted" };
}

export function salesInvoiceStatus(
  status: string,
  t: SalesT,
): { label: string; variant: StatusPillVariant } {
  const known = SalesInvoiceStatusDB.find((key) => key === status);
  return known
    ? { label: t(known), variant: invoiceVariants[known] }
    : { label: status, variant: "muted" };
}

/** Statuses in which an order accepts deliveries and invoices. */
export const SALES_OPEN_STATUSES: readonly string[] = [
  SalesOrderStatus.CONFIRMED,
  SalesOrderStatus.PARTIALLY_DELIVERED,
  SalesOrderStatus.DELIVERED,
];
