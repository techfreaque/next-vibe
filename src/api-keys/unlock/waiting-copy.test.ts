/**
 * T-152: a card buyer in the plain waiting period (no elevated risk, no
 * rejection) read the /v1 refusal as a mandatory ID check. Every waiting
 * message names the exact unlock time and calls the ID check optional; only
 * the risk and rejection holds keep the ID-check wording and photo note.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { describe, expect, it } from "vitest";

import { formatCreditAmount } from "@/products/credit-money";
import { scopedTranslation as v1Translation } from "@/v1/i18n";
import { apiUnlockRequiredError } from "@/v1/shared/gate";

import { ApiUnlockHold, ApiUnlockSource } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  formatUnlockDateUtc,
  remoteInferenceRefused,
} from "./remote-inference";
import type { ApiUnlockDecision } from "./rules";
import { apiUnlockConfig } from "./status";

type Locked = Extract<ApiUnlockDecision, { unlocked: false }>;

const LOCALES: CountryLanguage[] = [
  "en-US",
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
  "id-ID",
  "pt-BR",
];
const unlocksAt = new Date("2026-12-26T00:43:50.000Z");

function locked(overrides: Partial<Locked>): Locked {
  return {
    unlocked: false,
    source: ApiUnlockSource.LOCKED,
    unlocksAt: null,
    cardWaitDays: apiUnlockConfig().cardWaitDays,
    hold: null,
    holdSince: null,
    allowanceRemaining: 0,
    windowCreditsLeft: 0,
    trustedCreditsLeft: 0,
    ...overrides,
  };
}

const waiting = locked({ unlocksAt });
const request = new Request("http://localhost/v1/chat/completions");

describe("plain waiting period copy", () => {
  it.each(LOCALES)("names the unlock time without the photo note (%s)", (locale) => {
    const { t } = scopedTranslation.scopedT(locale);
    const date = formatUnlockDateUtc(unlocksAt, locale);
    const privacy = t("status.widget.remoteReviewPrivacy");

    const api = apiUnlockRequiredError(
      waiting,
      request,
      locale,
      v1Translation.scopedT(locale).t,
    );
    expect(api.inferenceAccess?.reason).toBe("cap_reached");
    expect(api.message).toContain(date);
    expect(api.message).not.toContain(privacy);
    expect(api.message).not.toContain(
      t("status.widget.paymentRiskError", { url: "" }),
    );

    const remote = remoteInferenceRefused(waiting, locale);
    expect(remote.message).toBe(
      t("status.widget.remoteWaitingError", {
        days: apiUnlockConfig().cardWaitDays,
        remaining: formatCreditAmount(0, locale),
        date,
        url: remote.inferenceAccess?.verificationUrl ?? "",
      }),
    );
    expect(remote.message).not.toContain(privacy);
  });

  it("says the ID check is optional in English", () => {
    const api = apiUnlockRequiredError(
      waiting,
      request,
      "en-US",
      v1Translation.scopedT("en-US").t,
    );
    if (apiUnlockConfig().idCheckEnabled) {
      expect(api.message).toContain("No ID is needed");
      expect(api.message).toContain("optional");
    }
    expect(api.message).toContain("Dec 26, 2026, 12:43 AM UTC");
    const remote = remoteInferenceRefused(waiting, "en-US");
    expect(remote.message).toContain("optional");
    expect(remote.message).toContain("Dec 26, 2026, 12:43 AM UTC");
  });
});

describe("holds that need an ID check keep that wording", () => {
  it("elevated payment risk asks for verification with the photo note", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const api = apiUnlockRequiredError(
      locked({ hold: ApiUnlockHold.PAYMENT_RISK }),
      request,
      "en-US",
      v1Translation.scopedT("en-US").t,
    );
    expect(api.inferenceAccess?.reason).toBe("id_check_required");
    expect(api.message).toContain("verify your identity");
    expect(api.message).toContain(t("status.widget.remoteReviewPrivacy"));
    const remote = remoteInferenceRefused(
      locked({ hold: ApiUnlockHold.PAYMENT_RISK }),
      "en-US",
    );
    expect(remote.message).toContain("verify your identity");
  });

  it("a rejected check keeps the review path and photo note", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const api = apiUnlockRequiredError(
      locked({ hold: ApiUnlockHold.REJECTED_CHECK }),
      request,
      "en-US",
      v1Translation.scopedT("en-US").t,
    );
    expect(api.inferenceAccess?.reason).toBe("id_check_required");
    expect(api.message).toContain("rejected ID check");
    expect(api.message).toContain(t("status.widget.remoteReviewPrivacy"));
  });
});
