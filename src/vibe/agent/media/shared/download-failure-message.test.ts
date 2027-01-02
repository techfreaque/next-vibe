import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  PRIVATE_ADDRESS_REFUSAL,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";

import { scopedTranslation } from "../../i18n";
import { visionDownloadFailureMessage } from "./fixture-download";

const { t } = scopedTranslation.scopedT(defaultLocale);

it("names a website that does not exist, and keeps other refusals general", () => {
  const fallback = t("media.remoteImageMissing");
  const refusal = { disposition: "policy-refusal", host: "gone.test" } as const;
  expect(
    visionDownloadFailureMessage(
      { ...refusal, policyReason: UNKNOWN_HOST_REFUSAL },
      fallback,
      defaultLocale,
    ),
  ).toBe(t("media.remoteHostUnknown", { host: "gone.test" }));
  expect(
    visionDownloadFailureMessage(
      { ...refusal, policyReason: "URL returned non-image content" },
      fallback,
      defaultLocale,
    ),
  ).toBe(fallback);
  expect(
    visionDownloadFailureMessage(
      { ...refusal, policyReason: PRIVATE_ADDRESS_REFUSAL },
      fallback,
      defaultLocale,
    ),
  ).toBe(t("media.remotePrivateAddress"));
});
