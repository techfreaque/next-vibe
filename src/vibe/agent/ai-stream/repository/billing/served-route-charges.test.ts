/**
 * A refusal failover (route-refusal-failover.ts) moves the rest of a turn to
 * the model's next route. Each route gets its own charge row, labelled with
 * the route that served its steps and priced at that route's rates; the
 * turn's own row (which settles the credit holds) keeps only the steps its
 * current route served.
 */

import { type GenerateTextEndEvent, streamText } from "ai";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
} from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { scopedTranslation } from "../../stream/i18n";
import * as stream from "../run-state/stream";
import { accruedModelCreditsForTask } from "./route-charges";
import { billCompletedSteps } from "./early-end-charge";
import { complete } from "../loop/finalize";
import { StreamLoop } from "../loop/loop";
import { TokenAccumulator } from "./token-accumulator";

afterEach(() => mock.restore());

const MODEL = ChatModelId.CLAUDE_SONNET_5_5;

function route(apiProvider: ApiProvider): ChatModelOption {
  const option = chatModelOptionsPool.find(
    (candidate) =>
      candidate.id === MODEL && candidate.apiProvider === apiProvider,
  );
  if (!option) {
    throw new Error(`fixture route ${apiProvider} missing`);
  }
  return option;
}

const firstStep = {
  inputTokens: 1200,
  outputTokens: 300,
  cachedInputTokens: 200,
  cacheWriteTokens: 0,
};
const secondStep = {
  inputTokens: 2400,
  outputTokens: 500,
  cachedInputTokens: 0,
  cacheWriteTokens: 0,
};

function setup(): {
  loop: StreamLoop;
  ctx: stream.ToolExecutionContextImpl;
  deduct: ReturnType<
    typeof spyOn<
      stream.ToolExecutionContextImpl["dbWriter"],
      "deductAndEmitCredits"
    >
  >;
  refused: ChatModelOption;
  serving: ChatModelOption;
} {
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "info").mockImplementation(() => undefined);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const threadId = crypto.randomUUID();
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const toolExecutionContext = rootlessToolExecutionContext();
  toolExecutionContext.threadId = threadId;
  toolExecutionContext.rootFolderId = DefaultFolderId.INCOGNITO;
  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
    locale: defaultLocale,
    wsEmit: (): EmitResult => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  spyOn(stream, "clearStreamingState").mockResolvedValue({
    state: ThreadStreamingState.IDLE,
    updatedAt: new Date(),
  });
  spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "emitContentDone").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "writeTokenMetadataOnly").mockResolvedValue(undefined);
  const deduct = spyOn(ctx.dbWriter, "deductAndEmitCredits").mockImplementation(
    async ({ onSettled, amount }) => {
      onSettled?.(amount);
    },
  );
  const refused = route(ApiProvider.NANO_GPT);
  // A different tariff than NanoGPT, so a wrong split shows in the amounts.
  const serving = route(ApiProvider.UNBOTTLED);
  const provider = createNanoGPT(logger, fetch);
  const loop = new StreamLoop({
    provider,
    modelConfig: refused,
    messages: [],
    streamAbortController: new AbortController(),
    systemPrompt: "",
    tools: undefined,
    toolsConfig: new Map(),
    activeToolNames: null,
    ctx,
    threadId,
    model: MODEL,
    skill: "fixture",
    isIncognito: true,
    userId: undefined,
    emittedToolResultIds: undefined,
    ttsHandler: null,
    user,
    locale: defaultLocale,
    logger,
    t,
    toolExecutionContext,
    creditBalance: 1000,
    modelCost: 1,
    midStreamCompactingThreshold: 1,
    midStreamCompactingParams: {
      model: MODEL,
      skill: "fixture",
      threadId,
      isIncognito: true,
      userId: undefined,
      user,
      providerModel: provider.chat(refused.providerModel),
      t,
    },
  });
  // Step 1 on NanoGPT, then NanoGPT refuses step 2 and the next route serves it.
  TokenAccumulator.accumulate(ctx, firstStep);
  ctx.providerJobIds.push("nano-step-1");
  loop.servedRouteSwitches.push({
    modelConfig: loop.p.modelConfig,
    counters: TokenAccumulator.snapshot(ctx),
    providerJobCount: ctx.providerJobIds.length,
  });
  loop.p.modelConfig = serving;
  TokenAccumulator.accumulate(ctx, secondStep);
  ctx.providerJobIds.push("next-step-2");
  ctx.turnHasAnswerText = true;
  return { loop, ctx, deduct, refused, serving };
}

function priced(option: ChatModelOption, step: typeof firstStep): number {
  const counters = TokenAccumulator.emptyCounters();
  TokenAccumulator.accumulate(counters, step);
  return TokenAccumulator.resolveCharge(
    counters,
    option,
    TokenAccumulator.billableTokens(counters),
  ).credits;
}

function expectOneRowPerRoute(
  deduct: ReturnType<typeof setup>["deduct"],
  refused: ChatModelOption,
  serving: ChatModelOption,
): void {
  const rows = deduct.mock.calls.map(([params]) => params);
  expect(rows).toHaveLength(2);
  const [turnRow, refusedRow] = rows;
  expect(turnRow).toMatchObject({
    type: "model",
    apiProvider: serving.apiProvider,
    amount: priced(serving, secondStep),
    settlesTurnHolds: true,
    providerJob: { providerJobId: "next-step-2" },
  });
  expect(refusedRow).toMatchObject({
    type: "model",
    apiProvider: refused.apiProvider,
    amount: priced(refused, firstStep),
    tokenUsage: { cachedInputTokens: 200, cacheWriteTokens: 0 },
    providerJob: { providerJobId: "nano-step-1" },
  });
  expect(refusedRow).not.toHaveProperty("settlesTurnHolds", true);
}

it("bills a turn ended early after a refusal failover once per serving route", async () => {
  const { loop, deduct, refused, serving } = setup();
  expect(priced(refused, firstStep)).not.toBe(priced(serving, firstStep));
  const expected = Number((priced(serving, secondStep) + priced(refused, firstStep)).toFixed(6));
  expect(accruedModelCreditsForTask(loop)).toBeCloseTo(expected, 6);
  const billed = await billCompletedSteps(loop);
  expectOneRowPerRoute(deduct, refused, serving);
  expect(billed?.creditCost).toBe(expected);
});

it("bills a completed turn after a refusal failover once per serving route", async () => {
  const { loop, deduct, refused, serving } = setup();
  const chunk = {
    id: "served-route-fixture",
    choices: [{ index: 0, delta: { content: "ok" }, finish_reason: "stop" }],
    usage: { prompt_tokens: 2400, completion_tokens: 500, total_tokens: 2900 },
  };
  const replay = Object.assign(
    async (): Promise<Response> =>
      new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`),
    { preconnect: fetch.preconnect },
  );
  let completion: GenerateTextEndEvent | undefined;
  const result = streamText({
    model: createNanoGPT(loop.p.logger, replay).chat(refused.providerModel),
    prompt: "fixture",
    onEnd: (event): void => {
      completion = event;
    },
  });
  for await (const part of result.fullStream) {
    expect(part.type).not.toBe("error");
  }
  await complete(loop, result, completion);
  expectOneRowPerRoute(deduct, refused, serving);
});

it("keeps one row when the refusal came before any finished step", async () => {
  const { loop, ctx, deduct, serving } = setup();
  loop.servedRouteSwitches.splice(0, 1, {
    modelConfig: loop.servedRouteSwitches[0]?.modelConfig ?? serving,
    counters: TokenAccumulator.emptyCounters(),
    providerJobCount: 0,
  });
  await billCompletedSteps(loop);
  const rows = deduct.mock.calls.map(([params]) => params);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    apiProvider: serving.apiProvider,
    amount: TokenAccumulator.resolveCharge(
      ctx,
      serving,
      TokenAccumulator.billableTokens(ctx),
    ).credits,
  });
});
