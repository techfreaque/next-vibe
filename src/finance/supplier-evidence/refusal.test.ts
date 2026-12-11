import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { hasReportedHttpRefusal } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "../i18n";
import {
  SUPPLIER_EVIDENCE_INVALID_MESSAGE,
  supplierEvidenceRefusal,
} from "./refusal";

it("names the failed check, counts the refusal and writes no HTTP row", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);

  const refusal = supplierEvidenceRefusal(t, "period", logger);

  expect(refusal.success).toBe(false);
  expect(refusal.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
  expect(refusal.message).toBe(t("suppliers.invalidReasons.period"));
  expect(refusal.message).not.toBe(t("suppliers.invalidReasons.currency"));
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.SUPPLIER_EVIDENCE_REFUSED,
    { reason: "period" },
  );
  expect(hasReportedHttpRefusal(refusal)).toBe(true);
});

it("gives every check its own message", () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const messages = Object.values(SUPPLIER_EVIDENCE_INVALID_MESSAGE).map((key) =>
    t(key),
  );
  expect(new Set(messages).size).toBe(messages.length);
  for (const message of messages) {
    expect(message.startsWith("suppliers.")).toBe(false);
  }
});
