import { afterEach, describe, expect, it } from "bun:test";

import {
  ENDPOINTS_META_LOADERS,
  warmAllEndpointsMeta,
} from "next-vibe/help-tool/repository/meta-loader";
import { warmDefaultAiTools } from "next-vibe/platforms/ai/tools-loader";
import {
  RENDERER_WARMUP_HEADER,
  RENDERER_WARMUP_TOKEN_ENV,
} from "next-vibe/platforms/web/renderer-warmup-token";

import { DEFAULT_AI_PINNED_IDS } from "@/generated/endpoints/meta/default-pins";

import { handleAiStreamWarmupGet } from "./warmup";

const TEST_TOKEN = "w".repeat(48);

describe("ai-stream/stream boot warm-up GET", () => {
  const originalToken = process.env[RENDERER_WARMUP_TOKEN_ENV];

  afterEach(() => {
    if (originalToken === undefined) {
      delete process.env[RENDERER_WARMUP_TOKEN_ENV];
    } else {
      process.env[RENDERER_WARMUP_TOKEN_ENV] = originalToken;
    }
  });

  it("returns 405 Allow: POST for requests without the boot warm-up token", async () => {
    process.env[RENDERER_WARMUP_TOKEN_ENV] = TEST_TOKEN;
    const response = await handleAiStreamWarmupGet(
      new Request("http://127.0.0.1:3100/api/en-US/vibe/agent/ai-stream/stream"),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
  });

  it("returns 405 Allow: POST for requests with a wrong warm-up token", async () => {
    process.env[RENDERER_WARMUP_TOKEN_ENV] = TEST_TOKEN;
    const response = await handleAiStreamWarmupGet(
      new Request("http://127.0.0.1:3100/api/en-US/vibe/agent/ai-stream/stream", {
        headers: { [RENDERER_WARMUP_HEADER]: "x".repeat(48) },
      }),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
  });

  it("warms default AI tool definitions and still answers 405 for authenticated boot warm-up", async () => {
    process.env[RENDERER_WARMUP_TOKEN_ENV] = TEST_TOKEN;
    const response = await handleAiStreamWarmupGet(
      new Request("http://127.0.0.1:3100/api/en-US/vibe/agent/ai-stream/stream", {
        headers: { [RENDERER_WARMUP_HEADER]: TEST_TOKEN },
      }),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
    const expectedCount = new Set(Object.values(DEFAULT_AI_PINNED_IDS).flat())
      .size;
    const warmedCount = await warmDefaultAiTools();
    expect(warmedCount).toBe(expectedCount);
    const warmedMetaCount = await warmAllEndpointsMeta();
    expect(warmedMetaCount).toBe(Object.keys(ENDPOINTS_META_LOADERS).length);
  });
});
