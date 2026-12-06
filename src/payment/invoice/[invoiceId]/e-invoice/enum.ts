import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: SandboxStatus } = createEnumOptions(scopedTranslation, {
  RECEIVED: "sandbox.received",
  VALIDATION_FAILED: "sandbox.validationFailed",
  RECIPIENT_UNAVAILABLE: "sandbox.recipientUnavailable",
  REJECTED: "sandbox.rejected",
});
