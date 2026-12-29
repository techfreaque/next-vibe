import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";
import {
  type EnumTone,
  resolveEnumTone,
} from "next-vibe/unified-ui/_shared/enum";

import { BillStatusOptions } from "@/payment/enum";

type DashboardRowTone = NonNullable<
  Extract<SenseResult, { kind: "records" }>["rows"][number]["tone"]
>;

const PILL_BY_TONE: Readonly<Record<EnumTone, StatusPillVariant>> = {
  neutral: "muted",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "danger",
  muted: "cancelled",
};

/** Pill colour for an invoice, bill or estimate status (enum tone). */
export function documentStatusVariant(
  status: string,
  attention?: { overdue?: boolean; partialPayment?: boolean },
): StatusPillVariant {
  if (attention?.overdue) {
    return "danger";
  }
  if (attention?.partialPayment) {
    return "warning";
  }
  const explicit = BillStatusOptions.find(
    (option) => option.value === status,
  )?.tone;
  const tone = resolveEnumTone(status, explicit);
  return tone ? PILL_BY_TONE[tone] : "muted";
}

const ROW_TONE: Partial<Record<StatusPillVariant, DashboardRowTone>> = {
  danger: "critical",
  warning: "warning",
  success: "good",
  muted: "quiet",
  cancelled: "quiet",
};

/** The same colour for the status label of a dashboard row. */
export function documentRowTone(
  ...status: Parameters<typeof documentStatusVariant>
): DashboardRowTone | undefined {
  return ROW_TONE[documentStatusVariant(...status)];
}
