import type { AuditFindingSeverity, AuditFindingStatus } from "../enum";

export const severityVariants = {
  HIGH: "danger",
  MEDIUM: "warning",
  LOW: "info",
} satisfies Record<AuditFindingSeverity, "danger" | "warning" | "info">;

export const statusVariants = {
  OPEN: "warning",
  INVESTIGATING: "info",
  RESOLVED_VALID: "success",
  CONFIRMED_ISSUE: "danger",
} satisfies Record<
  AuditFindingStatus,
  "warning" | "info" | "success" | "danger"
>;
