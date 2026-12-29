import type { LateChargeDraftStatus } from "../../../enum";

const DRAFT_STATUS_VARIANTS: Record<
  LateChargeDraftStatus,
  "warning" | "success" | "muted"
> = {
  DRAFT: "warning",
  APPROVED: "success",
  WAIVED: "muted",
};

export function draftStatusVariant(
  status: LateChargeDraftStatus,
): "warning" | "success" | "muted" {
  return DRAFT_STATUS_VARIANTS[status];
}
