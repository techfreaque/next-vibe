import type { CreditLimitAlertStatus } from "../../../enum";

const ALERT_PILL_VARIANTS: Record<
  CreditLimitAlertStatus,
  "success" | "warning" | "danger" | "info"
> = {
  OK: "success",
  WARNING: "warning",
  BREACHED: "danger",
  HOLD: "danger",
};

export function alertPillVariant(
  status: CreditLimitAlertStatus,
): "success" | "warning" | "danger" | "info" {
  return ALERT_PILL_VARIANTS[status];
}

const PROGRESS_BAR_COLORS: Record<CreditLimitAlertStatus, string> = {
  OK: "bg-success",
  WARNING: "bg-warning",
  BREACHED: "bg-destructive",
  HOLD: "bg-destructive",
};

export function progressBarColor(status: CreditLimitAlertStatus): string {
  return PROGRESS_BAR_COLORS[status];
}
