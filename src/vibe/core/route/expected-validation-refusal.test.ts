import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "@/user/public/signup/i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const cases = [
  ErrorResponseTypes.VALIDATION_ERROR, // undeliverable signup domain
  ErrorResponseTypes.CONFLICT, // taken referral code
];

for (const errorType of cases) {
  it(`answers an expected ${errorType.errorKey} refusal without a warn or error row`, () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const refusal = fail({ message: t("confirmation.domain"), errorType, expected: true });
    if (refusal.success) {
      throw new Error("fail() returned success");
    }
    const response = wrapErrorResponse(refusal, logger, defaultLocale);
    expect(response.status).toBe(errorType.errorCode);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it(`still warns on an unmarked ${errorType.errorKey} refusal`, () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const refusal = fail({ message: t("confirmation.domain"), errorType });
    if (refusal.success) {
      throw new Error("fail() returned success");
    }
    wrapErrorResponse(refusal, logger, defaultLocale);
    expect(warn).toHaveBeenCalled();
  });
}
