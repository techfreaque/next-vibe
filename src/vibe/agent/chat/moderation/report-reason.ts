import { ThreadReportReason, ThreadReportReasonDB } from "../enum";
import { PublicBanReason, PublicBanReasonDB } from "./public-ban/enum";

export const RecordedReportReasonDB = [
  ...ThreadReportReasonDB,
  ...PublicBanReasonDB,
] as const;
export const CSAM_REPORT_REASONS = [
  ThreadReportReason.CSAM_FLAG,
  PublicBanReason.CSAM,
] as const;
export const SEVERE_REPORT_REASONS = [
  ...CSAM_REPORT_REASONS,
  ThreadReportReason.ILLEGAL,
  PublicBanReason.ILLEGAL_CONTENT,
] as const;

export function isCsamReport(
  reason: (typeof RecordedReportReasonDB)[number],
): boolean {
  return (
    reason === ThreadReportReason.CSAM_FLAG || reason === PublicBanReason.CSAM
  );
}
