import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { ApiProvider } from "../../../models/models";
import { ChatModelId } from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import { hostContentRefusalMessage } from "./route-refusal-failover";

const { t } = scopedTranslation.scopedT(defaultLocale);
const servingRoute = {
  id: ChatModelId.CLAUDE_SONNET_5_5,
  apiProvider: ApiProvider.AIMLAPI,
};

describe("hostContentRefusalMessage", () => {
  const refusal =
    "AI/ML API, the provider running Claude Sonnet 5.5, refused this request under its content policy.";

  it("names the serving model and provider and confirms a zero debit", () => {
    expect(String(hostContentRefusalMessage(t, servingRoute, true))).toBe(
      `${refusal} You weren’t charged for this turn.`,
    );
  });

  it("reports the refusal when a zero debit cannot be confirmed", () => {
    expect(String(hostContentRefusalMessage(t, servingRoute, false))).toBe(refusal);
  });
});
