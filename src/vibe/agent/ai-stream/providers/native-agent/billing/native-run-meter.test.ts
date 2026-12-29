import { describe, expect, it } from "bun:test";

import {
  calculateTokenCostUsd,
  listedCostToCredits,
} from "../../../../models/models";
import { ChatModelId, getChatModelById } from "../../../models";
import {
  NATIVE_OVERHEAD_INPUT_TOKENS,
  NativeRunMeter,
  takeNativeWireCharge,
} from "./native-run-meter";
import { upstreamBudgetUsd } from "../../../repository/billing/output-cost-cap";

// Haiku has a pricing tier above 100k prompt tokens: per-request pricing matters.
const haiku = getChatModelById(ChatModelId.NATIVE_CLAUDE_HAIKU);

const request = (
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens = 0,
): {
  type: "usage";
  scope: "request";
  usage: {
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    cacheWriteTokens: number;
  };
} => ({
  type: "usage",
  scope: "request",
  usage: { inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens: 0 },
});

describe("NativeRunMeter", () => {
  it("keeps an estimate at the gateway until measured usage arrives", () => {
    const meter = new NativeRunMeter(haiku);
    meter.noteSeedChars(1_000);
    expect(meter.liveCredits()).toBe(0);
    meter.noteGatewayToolStarted();
    expect(meter.reading()).toMatchObject({ estimated: true, requestCount: 1 });
    expect(meter.liveCredits()).toBeGreaterThan(0);
    meter.observe(request(6_000, 100));
    expect(meter.reading()).toMatchObject({
      inputTokens: 6_000,
      estimated: false,
    });
  });

  it("limits collection to reserved credits without changing the measured usage or billing twice", () => {
    const meter = new NativeRunMeter(haiku);
    meter.observe(request(6_000, 100));
    const measured = meter.reading();
    const reserved = measured.credits / 2;
    expect(takeNativeWireCharge(meter, "chat-turn", reserved)).toMatchObject({
      credits: reserved,
      upstreamCost: { fallbackCostUsd: measured.usd },
    });
    expect(meter.reading()).toEqual(measured);
    expect(takeNativeWireCharge(meter, "chat-turn", reserved)).toBeNull();
  });

  it("prices every hidden request on its own, so a summed total never trips a tier", () => {
    const meter = new NativeRunMeter(haiku);
    meter.observe(request(10_000, 500, 50_000));
    meter.observe(request(12_000, 800, 50_000));
    const reading = meter.reading();
    const perRequestUsd =
      calculateTokenCostUsd(haiku, 60_000, 500, 50_000) +
      calculateTokenCostUsd(haiku, 62_000, 800, 50_000);
    expect(reading.usd).toBeCloseTo(perRequestUsd, 12);
    // One 122k "request" would be priced at the >100k tier.
    expect(reading.usd).toBeLessThan(
      calculateTokenCostUsd(haiku, 122_000, 1_300, 100_000),
    );
    expect(reading.credits).toBe(
      listedCostToCredits(perRequestUsd, haiku.apiProvider),
    );
    expect(reading).toMatchObject({
      inputTokens: 122_000,
      outputTokens: 1_300,
      cachedInputTokens: 100_000,
      requestCount: 2,
      estimated: false,
    });
  });

  it("lets a larger turn total raise the measured usage, never lower it", () => {
    const meter = new NativeRunMeter(haiku);
    meter.observe(request(1_000, 100));
    meter.observe({
      type: "usage",
      scope: "turn",
      usage: {
        inputTokens: 500,
        outputTokens: 400,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      },
    });
    const reading = meter.reading();
    // input stays at the measured 1,000; output rises to the reported 400.
    expect(reading.inputTokens).toBe(1_000);
    expect(reading.outputTokens).toBe(400);
    expect(reading.usd).toBeCloseTo(
      calculateTokenCostUsd(haiku, 1_000, 100) +
        calculateTokenCostUsd(haiku, 0, 300),
      12,
    );
  });

  it("charges a conservative estimate when the CLI reports no usage", () => {
    const meter = new NativeRunMeter(haiku);
    meter.noteSeedChars(4_000);
    meter.observe({
      type: "text-delta",
      blockId: "b",
      text: "x".repeat(1_000),
    });
    meter.observe({ type: "tool-start", callId: "c", tool: "Read", input: {} });
    meter.observe({
      type: "tool-end",
      callId: "c",
      output: "ok",
      isError: false,
    });
    const reading = meter.reading();
    const prompt = 2_000 + NATIVE_OVERHEAD_INPUT_TOKENS;
    // Two requests (first + one tool round), each re-sending the prompt uncached.
    expect(reading).toMatchObject({
      estimated: true,
      requestCount: 2,
      inputTokens: 2 * prompt,
    });
    expect(reading.outputTokens).toBeGreaterThanOrEqual(500);
  });

  it("charges nothing for a run whose CLI never produced an event", () => {
    const meter = new NativeRunMeter(haiku);
    meter.noteSeedChars(4_000);
    expect(meter.reading()).toMatchObject({ credits: 0, requestCount: 0 });
    expect(takeNativeWireCharge(meter, "chat-turn")?.credits).toBe(0);
  });

  it("uses the step's finish usage only when no live usage arrived (fixture replay)", () => {
    const replay = new NativeRunMeter(haiku);
    replay.observeStepUsage({
      inputTokens: 58_000,
      outputTokens: 133,
      cachedInputTokens: 40_000,
      cacheWriteTokens: 1_000,
      hourWriteTokens: 0,
    });
    expect(replay.reading()).toMatchObject({
      inputTokens: 58_000,
      cachedInputTokens: 40_000,
      cacheWriteTokens: 1_000,
      outputTokens: 133,
      estimated: false,
    });

    const live = new NativeRunMeter(haiku);
    live.observe(request(100, 10));
    live.observeStepUsage({
      inputTokens: 9_999,
      outputTokens: 9_999,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
      hourWriteTokens: 0,
    });
    expect(live.reading().inputTokens).toBe(100);
  });

  it("bills once and keeps the CLI's own cost as evidence only", () => {
    const meter = new NativeRunMeter(haiku);
    meter.observe(request(1_000, 100));
    meter.observe({
      type: "turn-end",
      status: "completed",
      finalText: "",
      costUsd: 9,
    });
    const charge = takeNativeWireCharge(meter, "chat-turn");
    expect(charge?.upstreamCost).toMatchObject({
      upstreamCostUsd: 0,
      billingBasis: "token_price",
      requestType: "chat-turn",
    });
    expect(charge?.credits).toBeLessThan(
      listedCostToCredits(9, haiku.apiProvider),
    );
    expect(takeNativeWireCharge(meter, "chat-turn")).toBeNull();
  });

  it("notifies on usage, exposes the spend cap as USD and stops through its signal", () => {
    const meter = new NativeRunMeter(haiku);
    let updates = 0;
    meter.onUpdate(() => {
      updates += 1;
    });
    expect(meter.budgetUsd()).toBeNull();
    meter.setSpendCap(50);
    expect(meter.budgetUsd()).toBeCloseTo(upstreamBudgetUsd(50), 12);
    meter.observe(request(10, 1));
    expect(updates).toBe(1);
    expect(meter.signal.aborted).toBe(false);
    meter.stop();
    expect(meter.signal.aborted).toBe(true);
  });

  it("ends a run with a step limit once the tools of its last step are done", () => {
    const meter = new NativeRunMeter(haiku);
    let stops = 0;
    meter.enforceStepLimit(2, () => {
      stops += 1;
    });
    const step = (...callIds: string[]): void => {
      meter.observe(request(100, 10));
      for (const callId of callIds) {
        meter.observe({ type: "tool-start", callId, tool: "Read", input: {} });
      }
    };
    const end = (callId: string): void =>
      meter.observe({ type: "tool-end", callId, output: "ok", isError: false });
    step("a", "b");
    end("a");
    end("b");
    step("c", "d");
    end("c");
    expect(meter.signal.aborted).toBe(false);
    end("d");
    expect(meter.signal.aborted).toBe(true);
    end("late");
    expect(stops).toBe(1);
  });

  it("counts a step whose usage comes after its tools, and lets an answer finish", () => {
    const meter = new NativeRunMeter(haiku);
    let stops = 0;
    meter.enforceStepLimit(2, () => {
      stops += 1;
    });
    const tool = (callId: string): void => {
      meter.observe({ type: "tool-start", callId, tool: "shell", input: {} });
      meter.observe({ type: "tool-end", callId, output: "ok", isError: false });
    };
    tool("a");
    meter.observe(request(100, 10));
    expect(stops).toBe(0);
    tool("b");
    meter.observe(request(100, 10));
    expect(stops).toBe(1);

    const answered = new NativeRunMeter(haiku);
    answered.enforceStepLimit(2, () => {
      stops += 1;
    });
    answered.observe(request(100, 10));
    answered.observe({ type: "tool-start", callId: "a", tool: "Read", input: {} });
    answered.observe({ type: "tool-end", callId: "a", output: "ok", isError: false });
    answered.observe(request(100, 10));
    expect(answered.signal.aborted).toBe(false);
  });
});
