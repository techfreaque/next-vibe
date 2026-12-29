/**
 * Compact trigger caps line up across runtime, schema and UI.
 *
 * The runtime clamps every configured compact trigger to
 * floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE). The settings slider uses the
 * same cap as its max, and the skill/favorite schemas must accept it for the
 * largest model in the catalog (a 1M-context model once could not go past 200K).
 * Pure catalogue tests, no network.
 */

import { describe, expect, it } from "bun:test";

import skillCreateDefinition from "../../skills/create/definition";
import skillDefinitions from "../../skills/[id]/definition";
import favoriteCreateDefinition from "../../skills/favorites/create/definition";
import favoriteDefinitions from "../../skills/favorites/[id]/definition";
import {
  chatModelOptions,
  ChatModelId,
  compactTriggerSchema,
  getChatModelById,
  MAX_COMPACT_TRIGGER,
} from "../models";
import {
  COMPACT_TRIGGER,
  COMPACT_TRIGGER_MIN,
  COMPACT_TRIGGER_PERCENTAGE,
  getCompactTriggerCap,
  getModelCompactTriggerCap,
} from "../repository/run-state/constants";

describe("compact trigger cap", () => {
  it("matches the runtime clamp for GLM 5.3 Uncensored (1M context)", () => {
    const model = getChatModelById(ChatModelId.GLM_5_3_UNCENSORED);
    const cap = getCompactTriggerCap(model.contextWindow);
    expect(cap).toBe(
      Math.floor(model.contextWindow * COMPACT_TRIGGER_PERCENTAGE),
    );
    expect(cap).toBeGreaterThan(200_000);
    expect(compactTriggerSchema.safeParse(cap).success).toBe(true);
  });

  it("schema max covers the largest selectable model and nothing more", () => {
    for (const model of chatModelOptions) {
      expect(getCompactTriggerCap(model.contextWindow)).toBeLessThanOrEqual(
        MAX_COMPACT_TRIGGER,
      );
    }
    expect(
      chatModelOptions.some(
        (model) =>
          getCompactTriggerCap(model.contextWindow) === MAX_COMPACT_TRIGGER,
      ),
    ).toBe(true);
    expect(compactTriggerSchema.safeParse(MAX_COMPACT_TRIGGER).success).toBe(
      true,
    );
    expect(
      compactTriggerSchema.safeParse(MAX_COMPACT_TRIGGER + 1).success,
    ).toBe(false);
    expect(compactTriggerSchema.safeParse(COMPACT_TRIGGER_MIN - 1).success).toBe(
      false,
    );
    expect(compactTriggerSchema.safeParse(COMPACT_TRIGGER).success).toBe(true);
  });

  it("every skill and favorite endpoint accepts the GLM 5.3 Uncensored cap", () => {
    const cap = getCompactTriggerCap(
      getChatModelById(ChatModelId.GLM_5_3_UNCENSORED).contextWindow,
    );
    const schemas = [
      skillCreateDefinition.POST.requestSchema.shape.compactTrigger,
      skillDefinitions.PATCH.requestSchema.shape.compactTrigger,
      favoriteCreateDefinition.POST.requestSchema.shape.compactTrigger,
      favoriteDefinitions.PATCH.requestSchema.shape.compactTrigger,
    ];
    for (const schema of schemas) {
      expect(schema.safeParse(cap).success).toBe(true);
      expect(schema.safeParse(null).success).toBe(true);
      expect(schema.safeParse(MAX_COMPACT_TRIGGER + 1).success).toBe(false);
    }
  });

  it("caps slow single-lane NanoGPT routes below the raw 70% window ceiling", () => {
    const qwenDealign = getChatModelById(ChatModelId.QWEN4_DEALIGNAI);
    expect(getCompactTriggerCap(qwenDealign.contextWindow)).toBe(183_500);
    expect(getModelCompactTriggerCap(qwenDealign)).toBe(24_000);

    const qwenTee = getChatModelById(ChatModelId.QWEN4_UNCENSORED_TEE);
    expect(getModelCompactTriggerCap(qwenTee)).toBe(24_000);

    expect(
      getModelCompactTriggerCap({
        contextWindow: 1_048_576,
        apiProvider: "nano-gpt",
        providerModel: "xiaomi/mimo-v2.6-flash-abliterated",
      }),
    ).toBe(32_000);

    // Non-NanoGPT route of the same model keeps the full window cap.
    expect(
      getModelCompactTriggerCap({
        contextWindow: 1_048_576,
        apiProvider: "openuncensored",
        providerModel: "mimo-v2.6-flash-abliterated",
      }),
    ).toBe(getCompactTriggerCap(1_048_576));

    // Smaller windows still clamp below the route cap.
    expect(
      getModelCompactTriggerCap({
        contextWindow: 16_384,
        apiProvider: "nano-gpt",
        providerModel: "dealignai/qwen4-35b-a3b-abliterated",
      }),
    ).toBe(getCompactTriggerCap(16_384));
  });
});
