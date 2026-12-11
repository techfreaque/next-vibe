import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { hasReportedHttpRefusal } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  BILL_APPROVE_CONFLICT_MESSAGE,
  billApproveConflict,
} from "./approve-refusal";
import { scopedTranslation } from "./i18n";

it("names the conflicting bill state, counts it and writes no HTTP row", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);

  const refusal = billApproveConflict(t, "taxMismatch", logger);

  expect(refusal.success).toBe(false);
  expect(refusal.errorType).toBe(ErrorResponseTypes.CONFLICT);
  expect(refusal.message).toBe(t("errors.conflictReasons.taxMismatch"));
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MAIL_BILL_APPROVE_CONFLICT,
    { reason: "taxMismatch" },
  );
  expect(hasReportedHttpRefusal(refusal)).toBe(true);
});

it("gives every bill state its own message", () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const messages = Object.values(BILL_APPROVE_CONFLICT_MESSAGE).map((key) =>
    t(key),
  );
  expect(new Set(messages).size).toBe(messages.length);
});
