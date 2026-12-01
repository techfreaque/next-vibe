import { describe, expect, it } from "bun:test";
import { ModelUtility } from "next-vibe/agent/models/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { modelStarterPrompt } from "../models/_shared/model-format";
import {
  buildGrowthTrackingMetadata,
  pickGrowthVariant,
} from "./use-growth-experiment";

describe("growth experiment assignment", () => {
  it("keeps a model starter assignment and treats unknown values as unassigned", () => {
    expect(pickGrowthVariant("control", 0.9)).toBe("control");
    expect(pickGrowthVariant("treatment", 0.1)).toBe("treatment");
    expect(pickGrowthVariant(null, 0.499)).toBe("control");
    expect(pickGrowthVariant("invalid", 0.5)).toBe("treatment");
  });
});

describe("growth experiment copy", () => {
  it("ships distinct starter copy for all eight site languages", () => {
    const locales = [
      "en-US", "de-DE", "pl-PL", "es-ES", "fr-FR", "it-IT", "sk-SK", "hi-IN",
    ] satisfies CountryLanguage[];
    const prompts = new Set<string>();
    for (const locale of locales) {
      prompts.add(modelStarterPrompt(locale, [ModelUtility.CODING]));
    }
    expect(prompts.size).toBe(locales.length);
  });
});

describe("growth experiment tracking metadata", () => {
  it("tags exposure and CTA click events with experiment, variant, locale, model, and slot", () => {
    expect(
      buildGrowthTrackingMetadata({
        experiment: "model-starter-v1",
        event: "exposure",
        variant: "treatment",
        locale: "en-US",
        model: "glm-5.3-flash-uncensored",
      }),
    ).toEqual({
      abTestVariant: "treatment",
      customData: {
        experiment: "model-starter-v1",
        event: "exposure",
        locale: "en-US",
        model: "glm-5.3-flash-uncensored",
      },
    });

    for (const slot of ["hero", "plan", "footer"] as const) {
      expect(
        buildGrowthTrackingMetadata({
          experiment: "model-starter-v1",
          event: "cta_click",
          variant: "control",
          locale: "de-DE",
          model: "kimi-k3.1-pro-uncensored",
          slot,
        }),
      ).toEqual({
        abTestVariant: "control",
        customData: {
          experiment: "model-starter-v1",
          event: "cta_click",
          locale: "de-DE",
          model: "kimi-k3.1-pro-uncensored",
          slot,
        },
      });
    }
  });
});
