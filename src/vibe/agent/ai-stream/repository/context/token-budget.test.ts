import type { ModelMessage } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  estimateLatestUserMessageTokens,
  truncateToContextWindow,
} from "./token-budget";

function text(role: "user" | "assistant", chars: number): ModelMessage {
  return { role, content: "x".repeat(chars) };
}

describe("truncateToContextWindow", () => {
  it("measures the current user input separately from history for the pre-compaction gate", () => {
    const user: ModelMessage = {
      role: "user",
      content: [
        { type: "text", text: "Read this file." },
        { type: "text", text: "x".repeat(3_594_000) },
      ],
    };
    expect(estimateLatestUserMessageTokens([
      text("user", 50_000),
      user,
      { role: "system", content: "Remember the user's preference." },
    ])).toBe(898_504);
    expect(estimateLatestUserMessageTokens([text("assistant", 50_000)])).toBe(0);
  });

  it("logs one row with the outcome when older messages are dropped", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn");
    const messages = [
      text("user", 35_000),
      text("assistant", 35_000),
      text("user", 3_500),
    ];
    const result = truncateToContextWindow(
      messages,
      12_000,
      logger,
      "",
      undefined,
      "test-model",
    );
    expect(result).toHaveLength(1);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toBe(
      "[Truncation] Messages exceed context window - dropped older messages",
    );
    expect(warn.mock.calls[0]?.[1]).toMatchObject({
      droppedCount: 2,
      stillOverLimit: false,
    });
  });

  it("names the over-budget outcome when the protected message alone is too big", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn");
    const result = truncateToContextWindow(
      [text("user", 350_000)],
      32_768,
      logger,
      "",
      undefined,
      "test-model",
    );
    expect(result).toHaveLength(1);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toBe(
      "[Truncation] Protected messages still exceed the context window",
    );
    expect(warn.mock.calls[0]?.[1]).toMatchObject({
      droppedCount: 0,
      stillOverLimit: true,
    });
  });
});
