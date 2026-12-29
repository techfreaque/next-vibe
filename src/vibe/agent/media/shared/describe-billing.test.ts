import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { shownRoute } from "../../ai-stream/models";
import {
  AudioVisionModelId,
  audioVisionModelOptions,
} from "../../ai-stream/vision-models";
import { getEnvAvailability } from "../../availability/env-availability";
import { ApiProvider, calculateCreditCost } from "../../models/models";
import { DescribeBilling } from "./describe-billing";

const user = {
  isPublic: true as const,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC] as [typeof UserPermissionRole.PUBLIC],
};

describe("describe tool billing", () => {
  const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
  afterEach(() => deduct.mockReset());

  async function settle(costUsd: number) {
    const availability = { ...(await getEnvAvailability()), openRouter: true };
    const model = audioVisionModelOptions.find(
      (option) =>
        option.id === AudioVisionModelId.MIMO_V2_6_FLASH &&
        option.apiProvider === ApiProvider.OPENROUTER,
    );
    const shown =
      model && shownRoute(model.id, user, availability);
    if (!model || !shown || !("inputTokenCost" in shown)) {
      expect.unreachable("no audio model in the catalog");
    }
    deduct.mockResolvedValue(success({ charged: 1 }));
    const billing = new DescribeBilling({
      operation: "describe-audio",
      user,
      availability,
      logger: createEndpointLogger(false, defaultLocale),
      creditsT: creditsTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
    });
    const { creditCost } = await billing.settle(model, {
      usage: { inputTokens: 10_000, outputTokens: 1000 },
      providerMetadata: { openrouter: { usage: { cost: costUsd } } },
      response: { id: "gen-describe" },
    });
    return { creditCost, listed: calculateCreditCost(shown, 10_000, 1000) };
  }

  it("bills a cheaper receipt below the shown price", async () => {
    const { creditCost, listed } = await settle(0.0001);
    expect(creditCost).toBeGreaterThan(0);
    expect(creditCost).toBeLessThan(listed);
    expect(deduct.mock.calls[0]?.[6]?.shownPriceCarriedUsd).toBeUndefined();
  });

  it("charges no more than the shown price and records the rest", async () => {
    const { creditCost, listed } = await settle(0.05);
    expect(creditCost).toBeCloseTo(listed, 5);
    expect(deduct).toHaveBeenCalledTimes(1);
    expect(deduct.mock.calls[0]?.[1]).toBe(creditCost);
    expect(deduct.mock.calls[0]?.[6]?.shownPriceCarriedUsd).toBeGreaterThan(0);
  });
});
