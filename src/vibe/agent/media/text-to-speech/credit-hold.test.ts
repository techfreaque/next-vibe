/**
 * Speech holds its own credits before the provider call.
 *
 * Prod 2026-12-08: a guest pressed Read Aloud next to a reply that was still
 * streaming in the same pool. The balance check passed, the audio was
 * generated (and paid upstream), then the debit refused because the reply's
 * hold covered the rest: "[TTS] Failed to deduct credits" plus two client
 * error rows, and no audio. With a hold of its own, the request is refused
 * before any provider call as a normal credit refusal (402).
 * Requires the dev DB, like the other credits repository tests.
 */

import { afterAll, describe, expect, it, spyOn } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import * as providerAvailability from "../../availability/env-availability";
import { scopedTranslation as ttsScopedTranslation } from "./i18n";
import { TtsModelId } from "./models";
import { TextToSpeechRepository } from "./repository";
import { TtsSynthesis } from "./synthesis";

const logger = createEndpointLogger(false, defaultLocale);
const { t: ttsT } = ttsScopedTranslation.scopedT(defaultLocale);
const { t: creditsT } = creditsScopedTranslation.scopedT(defaultLocale);

let buyer: E2ECreditUser | undefined;
const holds: string[] = [];

afterAll(async () => {
  await CreditRepository.releaseCreditHolds(holds, logger);
  await buyer?.remove();
});

describe("text to speech credit hold", () => {
  it("refuses before the provider call when another request holds the pool's credits", async () => {
    buyer = await createE2ECreditUser("tts-hold", 1);
    const balance = await CreditRepository.getCreditBalanceForUser(
      buyer.user,
      defaultLocale,
      logger,
      creditsT,
    );
    expect(balance.success, JSON.stringify(balance)).toBe(true);
    if (!balance.success) {
      return;
    }
    expect(balance.data.total).toBeGreaterThan(0);

    // A reply streaming in the same pool holds every credit.
    const held = await CreditRepository.reserveModelRequest(
      {
        user: buyer.user,
        apiProvider: undefined,
        // More than the wallet holds: the grant is everything it can pay.
        desired: balance.data.total * 2,
        minimum: balance.data.total,
      },
      logger,
      creditsT,
      defaultLocale,
    );
    expect(held.success, JSON.stringify(held)).toBe(true);
    if (!held.success || !held.data.holdId) {
      expect.unreachable("the reply's hold was not granted");
    }
    holds.push(held.data.holdId);

    const availability = await providerAvailability.getEnvAvailability();
    const routes = spyOn(providerAvailability, "getEnvAvailability").mockResolvedValue({
      ...availability,
      openAiTts: true,
    });
    const synthesis = spyOn(TtsSynthesis, "run").mockRejectedValue(
      new Error("The credit hold must prevent synthesis"),
    );
    try {
      const result = await TextToSpeechRepository.convertTextToSpeech(
        { text: "Hello there.", voiceId: TtsModelId.OPENAI_NOVA },
        buyer.user,
        defaultLocale,
        logger,
        ttsT,
        makeHeadlessContext(undefined, crypto.randomUUID(), "UTC"),
      );
      expect(synthesis).not.toHaveBeenCalled();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType.errorKey).toBe(
          ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
        );
      }
    } finally {
      synthesis.mockRestore();
      routes.mockRestore();
    }
  });
});
