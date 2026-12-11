import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { markHttpRefusalReported } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { FinanceT } from "../i18n";

export type SupplierEvidenceInvalidReason =
  | "referralPayout"
  | "vendor"
  | "payoutRecipient"
  | "binding"
  | "reference"
  | "providerNotBound"
  | "servicePeriod"
  | "fields"
  | "vendorInactive"
  | "currency"
  | "period"
  | "accounts"
  | "prepaidBalance"
  | "billLine"
  | "bankDraft"
  | "posting";

export const SUPPLIER_EVIDENCE_INVALID_MESSAGE = {
  referralPayout: "suppliers.invalidReasons.referralPayout",
  vendor: "suppliers.invalidReasons.vendor",
  payoutRecipient: "suppliers.invalidReasons.payoutRecipient",
  binding: "suppliers.invalidReasons.binding",
  reference: "suppliers.invalidReasons.reference",
  providerNotBound: "suppliers.invalidReasons.providerNotBound",
  servicePeriod: "suppliers.invalidReasons.servicePeriod",
  fields: "suppliers.invalidReasons.fields",
  vendorInactive: "suppliers.invalidReasons.vendorInactive",
  currency: "suppliers.invalidReasons.currency",
  period: "suppliers.invalidReasons.period",
  accounts: "suppliers.invalidReasons.accounts",
  prepaidBalance: "suppliers.invalidReasons.prepaidBalance",
  billLine: "suppliers.invalidReasons.billLine",
  bankDraft: "suppliers.invalidReasons.bankDraft",
  posting: "suppliers.invalidReasons.posting",
} as const satisfies Record<SupplierEvidenceInvalidReason, string>;

/**
 * One message per failed check. The generic "check reference, amounts,
 * currency, accounts and period" answer left the bookkeeping agent guessing
 * and retrying (prod 4e015e7f: 28 refusals 12-01..12-11 on
 * supplier-invoice-upload). The refusal names its check, is counted, and
 * writes no second HTTP row; the caller corrects that one field.
 */
export function supplierEvidenceRefusal(
  t: FinanceT,
  reason: SupplierEvidenceInvalidReason,
  logger: EndpointLogger,
): ErrorResponseType {
  const refusal = fail({
    message: t(SUPPLIER_EVIDENCE_INVALID_MESSAGE[reason]),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  logger.info(OperationalOutcome.SUPPLIER_EVIDENCE_REFUSED, { reason });
  markHttpRefusalReported(refusal);
  return refusal;
}
