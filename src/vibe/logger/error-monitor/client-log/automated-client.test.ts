import { describe, expect, it } from "bun:test";

import {
  classifyAutomatedClient,
  currentChromeMajor,
} from "./automated-client";
import { CLIENT_LOG_FINGERPRINT_IGNORE_KEYS } from "./fingerprint-keys";

const NOW = Date.UTC(2026, 11, 18);
const FLEET_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36";
const CURRENT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";

describe("classifyAutomatedClient", () => {
  it("estimates the current Chrome major from the release train", () => {
    // Prod UAs on 2026-12-18 carry Chrome/158.
    expect(currentChromeMajor(NOW)).toBe(158);
  });

  it("names a stale browser on a cloud network an automated client (prod UKPfGQ4O2Dx4ztjM)", () => {
    expect(
      classifyAutomatedClient({
        hostingAsn: 45102,
        userAgent: FLEET_UA,
        acceptLanguage: "en",
        now: NOW,
      }),
    ).toEqual({
      automatedClient: true,
      automatedClientSignals: "hosting-network,stale-browser",
      uploaderHostingAsn: 45102,
      claimedChromeMajorsBehind: 23,
    });
    expect(
      classifyAutomatedClient({
        hostingAsn: 45102,
        userAgent: CURRENT_UA,
        acceptLanguage: null,
        now: NOW,
      }),
    ).toMatchObject({
      automatedClient: true,
      automatedClientSignals: "hosting-network,no-accept-language",
    });
  });

  it("keeps a current browser behind a VPN and any home network unlabelled", () => {
    expect(
      classifyAutomatedClient({
        hostingAsn: 45102,
        userAgent: CURRENT_UA,
        acceptLanguage: "de-DE,de;q=0.9",
        now: NOW,
      }),
    ).toMatchObject({ automatedClient: false });
    expect(
      classifyAutomatedClient({
        hostingAsn: null,
        userAgent: FLEET_UA,
        acceptLanguage: null,
        now: NOW,
      }),
    ).toBeNull();
  });

  it("splits fleets from visitors in the fingerprint only by the boolean", () => {
    for (const key of [
      "automatedClientSignals",
      "uploaderHostingAsn",
      "claimedChromeMajorsBehind",
    ]) {
      expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has(key)).toBe(true);
    }
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("automatedClient")).toBe(
      false,
    );
  });
});
