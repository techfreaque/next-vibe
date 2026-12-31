import { describe, expect, it } from "bun:test";

import type { ProviderKeyReading } from "@/finance/sources/provider-balance";

import type { ProviderKeyState } from "./schema";
import { providerKeyStatus } from "./status";

const wallet = (
  amount: number,
  lowBelow: number | null = 5,
): ProviderKeyReading => ({
  state: "working",
  balance: {
    amount,
    unit: "usd",
    lowBelow,
    readAt: "2026-12-05T06:00:00.000Z",
  },
});

const state = (
  reading: ProviderKeyReading | null,
  rest: {
    hasKey?: boolean;
    pending?: "saved" | "removed";
    pausedUntil?: number;
  } = {},
): ProviderKeyState =>
  providerKeyStatus({
    hasKey: rest.hasKey ?? true,
    pending: rest.pending ?? null,
    reading,
    pausedUntil: rest.pausedUntil ?? null,
  }).state;

describe("provider key status", () => {
  it("follows the balance", () => {
    expect(state(wallet(20))).toBe("working");
    expect(state(wallet(5))).toBe("low");
    expect(state(wallet(4.99))).toBe("low");
    expect(state(wallet(0))).toBe("empty");
    expect(state(wallet(-1, null))).toBe("empty");
    expect(state(wallet(1, null))).toBe("working");
  });

  it("names why a key does not work", () => {
    expect(state({ state: "rejected" })).toBe("rejected");
    expect(state({ state: "unreachable", detail: "HTTP 500" })).toBe(
      "unreachable",
    );
    expect(state(wallet(20), { pausedUntil: Date.now() + 1000 })).toBe(
      "paused",
    );
  });

  it("does not call a key working that nobody could check", () => {
    expect(state({ state: "unmeasured", balance: null })).toBe("saved");
  });

  it("separates no key from a saved key that is not loaded", () => {
    expect(state(null, { hasKey: false })).toBe("missing");
    expect(state(null, { hasKey: false, pending: "saved" })).toBe("restart");
    expect(state(wallet(20), { pending: "saved" })).toBe("restart");
    expect(state(wallet(20), { pending: "removed" })).toBe("removed");
  });
});
