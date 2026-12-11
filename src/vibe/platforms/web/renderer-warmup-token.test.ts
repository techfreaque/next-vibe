import { expect, it } from "bun:test";

import { isRendererWarmupRequest } from "./renderer-warmup-token";

it("accepts only this boot's exact token", () => {
  const token = "a".repeat(48);
  expect(isRendererWarmupRequest(token, token)).toBe(true);
  expect(isRendererWarmupRequest("b".repeat(48), token)).toBe(false);
  expect(isRendererWarmupRequest(null, token)).toBe(false);
});

it("never matches without a usable token", () => {
  expect(isRendererWarmupRequest("", "")).toBe(false);
  expect(isRendererWarmupRequest("short", "short")).toBe(false);
  expect(isRendererWarmupRequest("x".repeat(48), undefined)).toBe(false);
});
