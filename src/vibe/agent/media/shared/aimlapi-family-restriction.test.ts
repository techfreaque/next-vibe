import { afterEach, describe, expect, it } from "bun:test";

import {
  activeProviderFamilyHold,
  activeProviderFamilyRouteHolds,
  clearRouteStalls,
  PROVIDER_FAMILY_REPROBE_MS,
  recordProviderFamilyHold,
} from "../../ai-stream/providers/routing/route-stall-breaker";
import { ApiProvider } from "../../models/models";
import {
  isRouteProviderPaused,
  providerModelFamily,
} from "../../availability/route-availability";
import { parseAimlApiFamilyRestriction } from "./aimlapi-family-restriction";

afterEach(() => {
  clearRouteStalls();
});

describe("parseAimlApiFamilyRestriction", () => {
  it("parses err_trust_provider_closed JSON payloads and extracts the family label", () => {
    const body = JSON.stringify({
      title: "Forbidden",
      status: 403,
      message:
        "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider. Other models remain available.",
      error: {
        name: "ForbiddenException",
        message:
          "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider. Other models remain available.",
        data: { kind: "err_trust_provider_closed" },
      },
    });
    expect(parseAimlApiFamilyRestriction(403, body)).toEqual({
      familyLabel: "openai",
    });
  });

  it("parses plain text account policy restriction messages", () => {
    expect(
      parseAimlApiFamilyRestriction(
        403,
        "Usage policy restriction: access to google models is closed for this account after usage policy violations reported by the provider.",
      ),
    ).toEqual({ familyLabel: "google" });
  });

  it("ignores non-403 statuses and per-user / prompt refusals", () => {
    expect(
      parseAimlApiFamilyRestriction(
        400,
        "Usage policy restriction: access to google models is closed for this account after usage policy violations.",
      ),
    ).toBeNull();
    expect(
      parseAimlApiFamilyRestriction(
        403,
        'Usage policy restriction: requests for this end user (the "user"/"safety_identifier" you sent) are blocked until 2026-12-15T16:48:35Z after usage policy violations reported by the provider.',
      ),
    ).toBeNull();
  });
});

describe("provider family holds in route availability", () => {
  it("pauses only the restricted family on that provider and leaves other families available", () => {
    const now = Date.now();
    recordProviderFamilyHold(
      ApiProvider.AIMLAPI,
      "google/gemini-nano-banana-3",
      {
        until: now + PROVIDER_FAMILY_REPROBE_MS,
        familyLabel: "google",
        refusal: {
          status: 403,
          statusText: "Forbidden",
          body: "restricted",
          contentType: "application/json",
        },
      },
      now,
    );

    expect(
      activeProviderFamilyHold(ApiProvider.AIMLAPI, "google/veo-3.1-t2v", now),
    ).toBeDefined();
    expect(providerModelFamily("google/veo-3.1-t2v")).toBe("google");

    const heldRoutes = activeProviderFamilyRouteHolds(now);
    expect(heldRoutes).toHaveLength(1);
    expect(heldRoutes[0]).toMatchObject({
      apiProvider: ApiProvider.AIMLAPI,
      family: "google",
      code: "model-family-restricted",
    });

    // Any Google route on AI/ML API is paused (image, video, chat)
    expect(
      isRouteProviderPaused(
        {
          apiProvider: ApiProvider.AIMLAPI,
          providerModel: "google/gemini-nano-banana-3",
        },
        { heldRoutes },
        now,
      ),
    ).toBeDefined();
    expect(
      isRouteProviderPaused(
        {
          apiProvider: ApiProvider.AIMLAPI,
          providerModel: "google/veo-3.1-t2v-fast",
        },
        { heldRoutes },
        now,
      ),
    ).toBeDefined();

    // Non-Google families on AI/ML API (e.g. Seedream) remain available
    expect(
      isRouteProviderPaused(
        {
          apiProvider: ApiProvider.AIMLAPI,
          providerModel: "aimlapi/seedream-5.5-uncensored",
        },
        { heldRoutes },
        now,
      ),
    ).toBeUndefined();

    // Same Google model on another provider (ModelsLab / NanoGPT) remains available
    expect(
      isRouteProviderPaused(
        {
          apiProvider: ApiProvider.MODELSLAB,
          providerModel: "veo-3.1-fast",
        },
        { heldRoutes },
        now,
      ),
    ).toBeUndefined();
    expect(
      isRouteProviderPaused(
        {
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "google/gemini-4-neon",
        },
        { heldRoutes },
        now,
      ),
    ).toBeUndefined();
  });
});
