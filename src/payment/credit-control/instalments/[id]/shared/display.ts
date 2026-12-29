import type { InstalmentItemStatus, InstalmentPlanStatus } from "../../../enum";

const PLAN_STATUS_VARIANTS: Record<
  InstalmentPlanStatus,
  "info" | "success" | "danger" | "muted"
> = {
  ACTIVE: "info",
  COMPLETED: "success",
  DEFAULTED: "danger",
  CANCELLED: "muted",
};

export function planStatusVariant(
  status: InstalmentPlanStatus,
): "info" | "success" | "danger" | "muted" {
  return PLAN_STATUS_VARIANTS[status];
}

const ITEM_STATUS_VARIANTS: Record<
  InstalmentItemStatus,
  "info" | "success" | "danger" | "muted"
> = {
  CANCELLED: "muted",
  PENDING: "info",
  PAID: "success",
  OVERDUE: "danger",
};

export function itemStatusVariant(
  status: InstalmentItemStatus,
): "info" | "success" | "danger" | "muted" {
  return ITEM_STATUS_VARIANTS[status];
}

/** What is still missing on one instalment. */
export function openPart(item: { amount: string; paidAmount: string }): string {
  return (Number(item.amount) - Number(item.paidAmount)).toFixed(2);
}
