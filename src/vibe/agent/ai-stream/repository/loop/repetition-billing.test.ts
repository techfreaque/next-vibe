/**
 * Loop-guard billing shares (repetition-billing.ts) and the vendor sampling
 * the loop sends (helpers.ts chatSamplingParams). Prod 2026-12-16..18: GLM
 * 5.3 and MiMo V2.6 looped while reasoning at our flat temperature 0.7.
 */

import { describe, expect, it } from "bun:test";

import { defaultFeatures } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { chatSamplingParams, DEFAULT_TEMPERATURE } from "./helpers";
import {
  deliveredAnswerText,
  deliveredShareCredits,
  repetitionDeliveredShare,
} from "./repetition-billing";

describe("repetitionDeliveredShare", () => {
  it("is 0 when only reasoning streamed", () => {
    expect(repetitionDeliveredShare("<think>Wait, check. </think>", 500)).toBe(
      0,
    );
    expect(repetitionDeliveredShare("<think>Wait, check. ", 500)).toBe(0);
    expect(repetitionDeliveredShare("", 0)).toBe(0);
  });

  it("is the kept share once answer text was delivered", () => {
    const kept = "<think>plan</think>The answer. ";
    expect(repetitionDeliveredShare(kept, kept.length)).toBe(0.5);
    expect(repetitionDeliveredShare("Answer.", 0)).toBe(1);
  });

  it("reads answer text outside reasoning blocks", () => {
    expect(deliveredAnswerText("<think>a</think> Hi <think>b")).toBe("Hi");
  });

  it("prices a delivered share in whole cents of a credit", () => {
    expect(deliveredShareCredits(8.2, 2359 / (2359 + 819))).toBe(6.09);
    expect(deliveredShareCredits(8.2, 0)).toBe(0);
    expect(deliveredShareCredits(8.2, 1.5)).toBe(8.2);
  });
});

describe("chatSamplingParams", () => {
  it("sends the GLM-5 generation_config sampling", () => {
    for (const id of [
      ChatModelId.GLM_5_3_UNCENSORED,
      ChatModelId.GLM_5_3_FLASH_UNCENSORED,
      ChatModelId.GLM_5_3,
    ]) {
      expect(chatSamplingParams(getChatModelById(id).features)).toEqual({
        temperature: 1,
        topP: 0.95,
      });
    }
  });

  it("sends the MiMo V2 chat sampling", () => {
    expect(
      chatSamplingParams(
        getChatModelById(ChatModelId.MIMO_V2_6_FLASH_ABLITERATED).features,
      ),
    ).toEqual({ temperature: 0.8, topP: 0.95 });
  });

  it("keeps the default for models without published sampling", () => {
    expect(chatSamplingParams(defaultFeatures)).toEqual({
      temperature: DEFAULT_TEMPERATURE,
    });
    expect(
      chatSamplingParams({
        ...defaultFeatures,
        supportsTemperature: false,
        sampling: { temperature: 1 },
      }),
    ).toEqual({});
  });
});
