import { describe, expect, it } from "bun:test";

import { ENV_KEYS } from "@/generated/env/keys";

import { PROVIDER_KEY_GROUPS, PROVIDER_KEYS } from "./catalog";
import { translations as en } from "./i18n/en";

const UNLOCKS: Record<string, string> = en.keys;

describe("provider key catalog", () => {
  it("lists every agent API key, so a new provider cannot be missed", () => {
    const agentKeys = ENV_KEYS.filter(
      (meta) =>
        meta.module === "agent" &&
        /_(API_KEY|API_TOKEN)$/.test(meta.key) &&
        !meta.key.startsWith("S3_") &&
        // Second key of a listed provider, for development instances only.
        !meta.key.endsWith("_DEV_API_KEY") &&
        // Failover of the hosted fetcher; self-hosted instances never use it.
        meta.key !== "SCRAPINGBEE_API_KEY",
    ).map((meta) => meta.key);
    const listed = new Set(PROVIDER_KEYS.map((key) => key.envKey));
    expect(agentKeys.filter((key) => !listed.has(key))).toEqual([]);
  });

  it("gives every provider a key link and a one-line description", () => {
    for (const key of PROVIDER_KEYS) {
      expect(key.keyUrl, key.envKey).toMatch(/^https:\/\//);
      expect(UNLOCKS[key.envKey], key.envKey).toBeTruthy();
    }
    expect(Object.keys(UNLOCKS).toSorted()).toEqual(
      PROVIDER_KEYS.map((key) => key.envKey).toSorted(),
    );
  });

  it("groups providers in a fixed order, OpenRouter first", () => {
    expect(PROVIDER_KEY_GROUPS.map((entry) => entry.group)).toEqual([
      "chat",
      "uncensored",
      "media",
      "search",
    ]);
    expect(PROVIDER_KEY_GROUPS[0]?.keys[0]?.envKey).toBe("OPENROUTER_API_KEY");
  });

  it("uses https check endpoints only", () => {
    for (const key of PROVIDER_KEYS) {
      if (key.check) {
        expect(key.check.url, key.envKey).toMatch(/^https:\/\//);
      }
    }
  });

  it("checks Eden AI inference keys against the v3 credits endpoint", () => {
    expect(
      PROVIDER_KEYS.find((key) => key.envKey === "EDEN_AI_API_KEY")?.check,
    ).toEqual({
      url: "https://api.edenai.run/v3/credits",
      method: "GET",
      auth: "bearer",
    });
  });
});
