/** The input of a request before it is sent: its size, and what it costs at least and at most. */

import { worstCaseInputCredits, worstCaseInputTokenCost } from "./step-price";
import type { ModelMessage } from "ai";
import { describe, expect, it } from "vitest";

import { CREDIT_DECIMAL_PLACES, toLedgerCredits } from "@/credits/precision";
import { CREDIT_VALUE_USD } from "@/products/constants";

import {
  ApiProvider,
  getProviderFundingFactor,
  getProviderMarkupFactor,
} from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { estimatePreflightInputTokens, minimumInputCredits } from "./input-cost-gate";

const kimi = getChatModelById(ChatModelId.KIMI_K3);
const NO_COMPACT = Number.MAX_SAFE_INTEGER;

/** A user message of ~`tokens` estimated tokens (chars / 3.5) */
function userMessage(tokens: number): ModelMessage {
  return { role: "user", content: "x".repeat(Math.round(tokens * 3.5)) };
}

const estimate = (
  output: Extract<ModelMessage, { role: "tool" }>["content"][number] & {
    type: "tool-result";
  },
): Promise<number> =>
  estimatePreflightInputTokens({
    messages: [{ role: "tool", content: [output] }],
    systemPrompt: "",
    tools: undefined,
    compactTrigger: NO_COMPACT,
  });

describe("minimum input price", () => {
  it("prices the prompt at the lowest listed input price, cached if listed", () => {
    const tokens = 10_000;
    const listed = kimi.inputTokenCost ?? 0;
    const cached = kimi.cacheReadTokenCost ?? listed;
    expect(cached).toBeLessThan(listed);
    const minimum = minimumInputCredits(kimi, 1, tokens);
    expect(minimum).toBeGreaterThan(0);
    expect(minimum).toBeLessThan(worstCaseInputCredits(kimi, tokens));
    expect(
      minimum / minimumInputCredits(kimi, 1, tokens / 2),
    ).toBeCloseTo(2, 1);
    expect(minimumInputCredits(kimi, 0, tokens)).toBe(0);
  });
});

describe("worst-case input price", () => {
  it("kimi-k3 prices input at its most expensive endpoint, not the cheapest listed one", () => {
    expect(kimi.inputTokenCost).toBeLessThan(1);
    expect(worstCaseInputTokenCost(kimi)).toBe(4.5);
  });

  it("OpenRouter models without maxInputTokenCost buffer the listed price", () => {
    const model = { ...kimi, maxInputTokenCost: undefined };
    expect(worstCaseInputTokenCost(model)).toBe((kimi.inputTokenCost ?? 0) * 1.5);
  });

  it("covers a full one-hour cache write on Claude routes", () => {
    const model = getChatModelById(ChatModelId.CLAUDE_SONNET_5_5);
    expect(worstCaseInputTokenCost(model)).toBeGreaterThanOrEqual(
      (model.inputTokenCost ?? 0) * 2,
    );
  });

  it("charges the funded worst-case input price", () => {
    // $4.50 x the OpenRouter funding factor x the OpenRouter markup. Derived
    // from the price constants so a markup or funding change keeps this
    // test true (it went stale when OpenRouter got its own markup, 2352ee743a).
    const expected = toLedgerCredits(
      (4.5 / CREDIT_VALUE_USD) *
        getProviderFundingFactor(ApiProvider.OPENROUTER) *
        getProviderMarkupFactor(ApiProvider.OPENROUTER),
    );
    expect(kimi.apiProvider).toBe(ApiProvider.OPENROUTER);
    expect(worstCaseInputCredits(kimi, 1_000_000)).toBe(expected);
    expect(worstCaseInputCredits(kimi, 0)).toBe(0);
  });
});

describe("prompt token estimate", () => {
  it("counts system prompt, tools and every message", async () => {
    const tokens = await estimatePreflightInputTokens({
      messages: [userMessage(1000), userMessage(2000)],
      systemPrompt: "s".repeat(3500),
      tools: undefined,
      compactTrigger: NO_COMPACT,
    });
    expect(tokens).toBe(1000 + 1000 + 2000 + 12);
  });

  it("prices a structured tool image as vision input and inline JSON as text", async () => {
    const data = "A".repeat(1_540_000);
    const call = {
      type: "tool-result",
      toolCallId: "image",
      toolName: "generate_image",
    } as const;
    const vision = await estimate({
      ...call,
      output: {
        type: "content",
        value: [
          { type: "image-data", data, mediaType: "image/png" },
          { type: "text", text: "Image generated." },
        ],
      },
    });
    expect(vision).toBeGreaterThan(400);
    expect(vision).toBeLessThan(500);
    expect(
      await estimate({ ...call, output: { type: "json", value: { data } } }),
    ).toBeGreaterThan(600_000);
  });

  it("history past the compact trigger is summarised; the newest message counts in full", async () => {
    const tokens = await estimatePreflightInputTokens({
      messages: [userMessage(50_000), userMessage(50_000), userMessage(10_000)],
      systemPrompt: "",
      tools: undefined,
      compactTrigger: 32_000,
    });
    expect(tokens).toBe(32_000 + 10_004);
  });
});

it("keeps the newest user message in the estimate when a system note follows it", async () => {
  const tokens = await estimatePreflightInputTokens({
    messages: [userMessage(30_000), { role: "system", content: "Keep the source references." }],
    systemPrompt: "",
    tools: undefined,
    compactTrigger: 1_000,
  });
  expect(tokens).toBeGreaterThan(30_000);
});
