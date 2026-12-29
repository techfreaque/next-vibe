import { describe, expect, it } from "bun:test";

import {
  createAimlapiGuard,
  isStrictAimlapiFamily,
  parseAimlapiEndUserBlockUntil,
} from "./aimlapi-guard";

describe("aimlapi-guard", () => {
  it("identifies strict AI/ML API model families only", () => {
    expect(isStrictAimlapiFamily("google/gemini-nano-banana-3")).toBe(true);
    expect(isStrictAimlapiFamily("google/veo-3.1-t2v")).toBe(true);
    expect(isStrictAimlapiFamily("openai/gpt-image-2.6-sunburst")).toBe(true);
    expect(isStrictAimlapiFamily("blackforestlabs/flux-pro-1.1")).toBe(true);
    expect(isStrictAimlapiFamily("aimlapi/seedream-5.5-uncensored")).toBe(
      false,
    );
    expect(isStrictAimlapiFamily("aimlapi/seedance-2.5-uncensored")).toBe(
      false,
    );
  });

  it("parses end-user 403 block timestamps and ignores other errors", () => {
    const until = "2026-12-24T12:00:00Z";
    expect(
      parseAimlapiEndUserBlockUntil(
        403,
        `Usage policy restriction: requests for this end user (the "user"/"safety_identifier" you sent) are blocked until ${until} after usage policy violations reported by the provider.`,
      ),
    ).toBe(Date.parse(until));
    expect(parseAimlapiEndUserBlockUntil(400, `blocked until ${until}`)).toBe(
      undefined,
    );
    expect(
      parseAimlapiEndUserBlockUntil(
        403,
        "Usage policy restriction: access to google models is closed for this account.",
      ),
    ).toBe(undefined);
  });

  it("enforces per-account burst limits without banning and resets after the window", async () => {
    const guard = createAimlapiGuard({
      redis: () => undefined,
      kv: () => undefined,
      burstLimits: {
        media: { maxRequests: 2, windowMs: 60_000 },
        chat: { maxRequests: 3, windowMs: 60_000 },
      },
    });
    const t0 = 1_700_000_000_000;

    expect(await guard.consumeBurstLimit("user-a", "media", t0)).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });
    expect(
      await guard.consumeBurstLimit("user-a", "media", t0 + 10_000),
    ).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });
    // Third request inside 60s window is shaped with Retry-After, not banned.
    const blocked = await guard.consumeBurstLimit(
      "user-a",
      "media",
      t0 + 20_000,
    );
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(40);

    // Other accounts and other surfaces are unaffected.
    expect(
      await guard.consumeBurstLimit("user-b", "media", t0 + 20_000),
    ).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });
    expect(
      await guard.consumeBurstLimit("user-a", "chat", t0 + 20_000),
    ).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });

    // Once the first request ages out of the 60s window, user-a can proceed again.
    expect(
      await guard.consumeBurstLimit("user-a", "media", t0 + 61_000),
    ).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });
  });

  it("starts a temporary strict-family cooldown after repeated policy refusals without affecting non-strict models", async () => {
    const guard = createAimlapiGuard({
      redis: () => undefined,
      kv: () => undefined,
      policyThreshold: 3,
      policyWindowMs: 15 * 60_000,
      policyCooldownMs: 15 * 60_000,
    });
    const t0 = 1_700_000_000_000;

    expect(
      await guard.recordPolicyRefusal(
        "user-a",
        "google/gemini-nano-banana-3",
        t0,
      ),
    ).toBe(undefined);
    expect(
      await guard.recordPolicyRefusal(
        "user-a",
        "openai/gpt-image-2.6-sunburst",
        t0 + 60_000,
      ),
    ).toBe(undefined);
    expect(
      await guard.policyCooldownUntil(
        "user-a",
        "google/gemini-nano-banana-3",
        t0 + 60_000,
      ),
    ).toBe(undefined);

    // Third refusal within 15 minutes opens a 15-minute cooldown on strict families.
    const until = await guard.recordPolicyRefusal(
      "user-a",
      "blackforestlabs/flux-pro-1.1",
      t0 + 120_000,
    );
    expect(until).toBe(t0 + 120_000 + 15 * 60_000);
    expect(
      await guard.policyCooldownUntil(
        "user-a",
        "google/gemini-nano-banana-3",
        t0 + 180_000,
      ),
    ).toBe(until);

    // Non-strict models (e.g. Seedream) are never cooled down.
    expect(
      await guard.policyCooldownUntil(
        "user-a",
        "aimlapi/seedream-5.5-uncensored",
        t0 + 180_000,
      ),
    ).toBe(undefined);
    expect(
      await guard.recordPolicyRefusal(
        "user-b",
        "aimlapi/seedream-5.5-uncensored",
        t0,
      ),
    ).toBe(undefined);

    // Cooldown expires automatically after 15 minutes.
    expect(
      await guard.policyCooldownUntil(
        "user-a",
        "google/gemini-nano-banana-3",
        (until ?? 0) + 1,
      ),
    ).toBe(undefined);
  });
});
