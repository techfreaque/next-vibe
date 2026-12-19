/**
 * The step input estimate never takes the optimistic chars/3.5 count for
 * code: prod 2026-12-19 (T-157) DeepSeek V4.1 Flash counted 141,677 tokens
 * for a 427k-char prompt of pasted C code (3.01 chars/token) where chars/3.5
 * said 119,838, and the 128,000-token output budget on top overflowed the
 * 262,144 window. Pure, no network.
 */

import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../../models/models";
import { estimatedContextOutputRoom } from "../core/output-token-limit";
import { estimateStepInputTokens } from "./step-input-estimate";

const SKETCH = `#include <WiFi.h>
#include "esp_wifi.h"

static uint8_t packet[128] = {0x80, 0x00, 0x00, 0x00, 0xff, 0xff};

void sendBeacon(const char* ssid, uint8_t channel) {
  int ssidLen = (int)strlen(ssid);
  packet[37] = ssidLen;
  for (int i = 0; i < ssidLen; i++) {
    packet[38 + i] = ssid[i];
  }
  packet[50 + ssidLen] = channel; // DS parameter set
  esp_wifi_80211_tx(WIFI_IF_STA, packet, 51 + ssidLen, false);
}

void loop() {
  if (millis() - lastScan > 5000UL && scanCount < 0x0F) {
    sendBeacon("lab-ap-01", 6);
    delay(100);
  }
}
`;

describe("estimateStepInputTokens", () => {
  it("counts pasted code at least as dense as the provider did", () => {
    const code = SKETCH.repeat(400);
    const estimate = estimateStepInputTokens(
      [{ role: "user", content: code }],
      "",
      undefined,
      { apiProvider: ApiProvider.NANO_GPT, providerModel: "fixture" },
    );
    // Provider density in the report: 427,044 chars / 141,677 tokens.
    expect(estimate).toBeGreaterThanOrEqual(Math.ceil(code.length / 3.01));
  });

  it("leaves room for the provider's real count under the reported window", () => {
    const code = SKETCH.repeat(400);
    const providerCount = Math.ceil(code.length / 3.01);
    const estimate = estimateStepInputTokens(
      [{ role: "user", content: code }],
      "",
      undefined,
      { apiProvider: ApiProvider.NANO_GPT, providerModel: "fixture" },
    );
    const window = Math.ceil(providerCount * 1.85);
    const output = Math.min(128_000, estimatedContextOutputRoom(window, estimate));
    expect(providerCount + output).toBeLessThanOrEqual(window);
  });
});
