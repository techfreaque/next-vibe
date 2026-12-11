import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { markHttpRefusalReported } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { scopedTranslation } from "./i18n";

type BillsT = ReturnType<typeof scopedTranslation.scopedT>["t"];

export type BillApproveConflictReason =
  | "billDeleted"
  | "taxMismatch"
  | "noBillYet"
  | "needsReview";

export const BILL_APPROVE_CONFLICT_MESSAGE = {
  billDeleted: "errors.conflictReasons.billDeleted",
  taxMismatch: "errors.conflictReasons.taxMismatch",
  noBillYet: "errors.conflictReasons.noBillYet",
  needsReview: "errors.conflictReasons.needsReview",
} as const satisfies Record<BillApproveConflictReason, string>;

/**
 * A mailbox receipt approval that conflicts with the bill state names which
 * state it met. One "changed or conflicts" answer for four different states
 * left the bookkeeping agent retrying (prod b756d1d4, mail-bill-approve 409).
 * Counted, no second HTTP row.
 */
export function billApproveConflict(
  t: BillsT,
  reason: BillApproveConflictReason,
  logger: EndpointLogger,
): ErrorResponseType {
  const refusal = fail({
    message: t(BILL_APPROVE_CONFLICT_MESSAGE[reason]),
    errorType: ErrorResponseTypes.CONFLICT,
  });
  logger.info(OperationalOutcome.MAIL_BILL_APPROVE_CONFLICT, { reason });
  markHttpRefusalReported(refusal);
  return refusal;
}
