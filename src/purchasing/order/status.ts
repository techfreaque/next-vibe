import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";

import { PurchaseOrderStatus, PurchaseOrderStatusDB } from "../enum";
import type { PurchasingT } from "../i18n";

const variants = {
  [PurchaseOrderStatus.DRAFT]: "muted",
  [PurchaseOrderStatus.SENT]: "info",
  [PurchaseOrderStatus.CONFIRMED]: "info",
  [PurchaseOrderStatus.PARTIALLY_RECEIVED]: "warning",
  [PurchaseOrderStatus.RECEIVED]: "success",
  [PurchaseOrderStatus.BILLED]: "success",
  [PurchaseOrderStatus.CANCELLED]: "muted",
} satisfies Record<(typeof PurchaseOrderStatusDB)[number], StatusPillVariant>;

export function purchaseOrderStatus(
  status: string,
  t: PurchasingT,
): { label: string; variant: StatusPillVariant } {
  const recognized = PurchaseOrderStatusDB.find((key) => key === status);
  return recognized
    ? {
        label: t(recognized),
        variant: variants[recognized],
      }
    : { label: status, variant: "muted" };
}

const CLOSED_STATUSES = [
  PurchaseOrderStatus.RECEIVED,
  PurchaseOrderStatus.BILLED,
  PurchaseOrderStatus.CANCELLED,
];

export function isPurchaseDeliveryOverdue(
  date: Date | null,
  status: string,
): boolean {
  if (!date || CLOSED_STATUSES.some((closed) => closed === status)) {
    return false;
  }
  return (
    new Date(date).toISOString().slice(0, 10) <
    new Date().toISOString().slice(0, 10)
  );
}
