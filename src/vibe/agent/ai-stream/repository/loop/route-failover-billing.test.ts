/**
 * Prod 2026-12-15 (r1215c): NanoGPT GLM 5.3 Uncensored dropped streams before
 * any answer and the request failed over to OpenUncensored as designed, but
 * the failover request was never billed: the loop read the failover charges
 * from the refusal-failover WRAPPER of the NanoGPT model, which hides the
 * NanoGPT model class, so `takeNanoGptRouteFailoverCharges` returned nothing
 * (no "Failover request settled" log, turn charge 0). This drives the real
 * `StreamLoop.run()` with the same provider wiring as ProviderFactory.
 * Synthetic provider streams, no network.
 */

import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import * as accountAccess from "next-vibe/identity/auth/account-access";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ThreadStreamingState } from "../../../chat/enum";
import * as envAvailability from "../../../availability/env-availability";
import { agentEnv } from "../../../env";
import { OPENUNCENSORED_BASE_URL } from "../../../models/model-prices/providers/openuncensored";
import { ApiProvider, calculateCreditCost, upstreamCostToCredits } from "../../../models/models";
import { ChatModelId, type ChatModelOption, chatModelOptionsPool } from "../../models";
import * as recorder from "../../provider-costs/recorder";
import { createGabAI } from "../../providers/gab-ai/gab-ai";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { clearRouteStalls } from "../../providers/routing/route-stall-breaker";
import { createVeniceAI } from "../../providers/venice-ai";
import { scopedTranslation } from "../../stream/i18n";
import { ProviderFactory } from "../model-choice/infra";
import * as stream from "../run-state/stream";
import { StreamLoop } from "./loop";

const locale = "en-US";
const { t } = scopedTranslation.scopedT(locale);

// Model defaults use the local catalog without a database lookup.
mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({ hasSystem: false, forceSystem: false }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

let previousRouterKey: typeof agentEnv.OPENROUTER_API_KEY;
beforeEach(() => {
  previousRouterKey = agentEnv.OPENROUTER_API_KEY;
  // The SDK validates credentials before sending the synthetic requests.
  agentEnv.OPENROUTER_API_KEY = "local-provider-fixture";
});

afterEach(() => {
  agentEnv.OPENROUTER_API_KEY = previousRouterKey;
  mock.restore();
  clearRouteStalls();
});

const OU_ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);
const NANO_ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.NANO_GPT,
);
const OU_COST_USD = 0.0017;
const MALFORMED =
  "Partial response received, but the final tool call was malformed and was not executed.";

function sse(...chunks: ReadonlyArray<object>): string {
  return chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("");
}

/** A NanoGPT attempt with reasoning only, ending on a malformed tool call. */
const NANO_ATTEMPT = `${sse(
  {
    choices: [
      { index: 0, delta: { reasoning_content: "Planning a tool call" } },
    ],
  },
  { error: { message: MALFORMED } },
)}data: [DONE]\n\n`;

const OU_BODY = `${sse(
  { choices: [{ index: 0, delta: { content: "Full answer" } }] },
  { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
  {
    choices: [],
    usage: { prompt_tokens: 40, completion_tokens: 12, cost: OU_COST_USD },
  },
)}data: [DONE]\n\n`;

/** Every provider flag off; lists such as ended routes stay what they are. */
function providersOff(
  available: envAvailability.AgentEnvAvailability,
): Record<string, false> {
  return Object.fromEntries(
    Object.entries(available)
      .filter(([, value]) => value === true)
      .map(([key]) => [key, false]),
  );
}

/** One turn of the real loop on `route`: its charge rows and what it answered. */
async function runTurn(
  route: ChatModelOption,
  createProvider: (
    logger: EndpointLogger,
  ) => ConstructorParameters<typeof StreamLoop>[0]["provider"],
  streamAbortController = stream.AbortControllerSetup.setupAbortController(),
): Promise<{
  rows: Parameters<
    stream.ToolExecutionContextImpl["dbWriter"]["deductAndEmitCredits"]
  >[0][];
  answer: string | null;
  /** What the person reads at the end. */
  shown: string;
  errorMessages: number;
  /** One entry per attempt that ended without a finish event. */
  quietEnds: (LoggerMetadata | undefined)[];
}> {
  const logger = createEndpointLogger(false, locale);
  spyOn(accountAccess, "isAgentAccessSuspended").mockResolvedValue(false);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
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
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<stream.ToolExecutionContextImpl["wsEmit"]> => ({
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
  spyOn(CreditRepository, "reserveModelRequest").mockImplementation(
    async ({ desired }) =>
      success({
        holdId: crypto.randomUUID(),
        granted: desired,
        available: desired,
        spendable: desired,
        reserved: 0,
      }),
  );
  spyOn(CreditRepository, "releaseCreditHolds").mockResolvedValue(undefined);
  spyOn(CreditRepository, "shrinkCreditHold").mockResolvedValue(undefined);
  const errorMessages = spyOn(
    ctx.dbWriter,
    "emitErrorMessage",
  ).mockResolvedValue(undefined);
  const deduction = spyOn(
    ctx.dbWriter,
    "deductAndEmitCredits",
  ).mockResolvedValue(undefined);

  let shown = "";
  const emitDelta = ctx.dbWriter.emitDeltaAndSchedule.bind(ctx.dbWriter);
  spyOn(ctx.dbWriter, "emitDeltaAndSchedule").mockImplementation(
    (messageId, delta, content) => {
      shown = content;
      emitDelta(messageId, delta, content);
    },
  );
  const emitCreated = ctx.dbWriter.emitMessageCreated.bind(ctx.dbWriter);
  spyOn(ctx.dbWriter, "emitMessageCreated").mockImplementation((params) => {
    shown = params.content;
    return emitCreated(params);
  });
  const emitReplaced = ctx.dbWriter.emitContentReplaced.bind(ctx.dbWriter);
  spyOn(ctx.dbWriter, "emitContentReplaced").mockImplementation(
    (messageId, content) => {
      shown = content;
      emitReplaced(messageId, content);
    },
  );

  const model = route.id;
  const provider = createProvider(logger);
  const loop = new StreamLoop({
    provider,
    modelConfig: route,
    shownPrice: route,
    messages: [{ role: "user", content: "Answer me." }],
    streamAbortController,
    systemPrompt: "",
    tools: undefined,
    toolsConfig: new Map(),
    activeToolNames: null,
    ctx,
    threadId,
    model,
    skill: "fixture",
    isIncognito: true,
    userId: undefined,
    emittedToolResultIds: undefined,
    ttsHandler: null,
    user,
    locale,
    logger,
    t,
    toolExecutionContext,
    creditBalance: 100_000,
    modelCost: 1,
    midStreamCompactingThreshold: 0,
    midStreamCompactingParams: {
      model,
      skill: "fixture",
      threadId,
      isIncognito: true,
      userId: undefined,
      user,
      providerModel: provider.chat(route.providerModel),
      t,
    },
  });

  await loop.run();
  return {
    rows: deduction.mock.calls.map(([params]) => params),
    answer: ctx.answerContent,
    shown,
    errorMessages: errorMessages.mock.calls.length,
    quietEnds: errors.mock.calls.flatMap(([message, evidence]) =>
      message.includes("ended before the completion event") ? [evidence] : [],
    ),
  };
}

it("bills the request a NanoGPT turn failed over to OpenUncensored as its own row", async () => {
  if (!OU_ROUTE || !NANO_ROUTE) {
    expect.unreachable(
      "GLM 5.3 Uncensored needs an OpenUncensored and a NanoGPT route",
    );
  }
  let ouRequests = 0;
  const handler = (input: RequestInfo | URL): Promise<Response> => {
    if (String(input) === `${OPENUNCENSORED_BASE_URL}/chat/completions`) {
      ouRequests += 1;
      return Promise.resolve(
        new Response(OU_BODY, {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": "ou_failover_fixture",
          },
        }),
      );
    }
    return Promise.resolve(
      new Response(NANO_ATTEMPT, {
        headers: { "content-type": "text/event-stream" },
      }),
    );
  };
  const fetchImpl = Object.assign(handler, { preconnect: fetch.preconnect });
  // Same wiring as ProviderFactory (repository/model-choice/infra.ts).
  const { rows } = await runTurn(NANO_ROUTE, (logger) => createNanoGPT(logger, fetchImpl, undefined, NANO_ROUTE.id, {
    providerModel: NANO_ROUTE.providerModel,
    route: OU_ROUTE,
    send: createOpenUncensored(logger, fetchImpl, undefined, OU_ROUTE, fetchImpl)
      .chatCompletionRequest,
  }));


  expect(ouRequests).toBe(1);
  const failoverRows = rows.filter(
    (row) =>
      row.type === "model" && row.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  expect(failoverRows).toHaveLength(1);
  const shown = calculateCreditCost(NANO_ROUTE, 40, 12);
  const oldCharge = upstreamCostToCredits(OU_COST_USD, OU_ROUTE);
  expect(failoverRows[0]).toMatchObject({
    amount: shown,
    meterChargeKey: "failover:0",
    providerJob: { providerJobId: "ou_failover_fixture" },
    upstreamCost: {
      upstreamCostUsd: OU_COST_USD,
      shownPriceCarriedUsd: expect.closeTo(OU_COST_USD * (1 - shown / oldCharge), 10),
      upstreamProvider: ApiProvider.OPENUNCENSORED,
      billingBasis: "upstream_cost",
    },
  });
  // The turn's own row settles the holds and comes first.
  const turnRow = rows[0];
  expect(turnRow?.type === "model" && turnRow.apiProvider).toBe(
    ApiProvider.NANO_GPT,
  );
}, 120_000);

/** Prod 2026-12-25 4thcmuSS6kglWsLX: Venice broke off after 378 characters. */
const VENICE_BROKEN = sse(
  { id: "venice_broken", choices: [{ index: 0, delta: { content: "Half an ans" } }] },
  { error: { message: "The stream was inactive for too long", code: "stream_inactivity_timeout" } },
);
const WHOLE = `${sse(
  { id: "whole", choices: [{ index: 0, delta: { content: "Whole answer" } }] },
  { id: "whole", choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
  { id: "whole", choices: [], usage: { prompt_tokens: 40, completion_tokens: 12, total_tokens: 52 } },
)}data: [DONE]\n\n`;

function answering(bodies: string[]): typeof fetch & { calls: () => number } {
  let calls = 0;
  return Object.assign(
    (): Promise<Response> => {
      const body = bodies[Math.min(calls, bodies.length - 1)];
      calls += 1;
      return Promise.resolve(
        new Response(body, { headers: { "content-type": "text/event-stream" } }),
      );
    },
    { preconnect: fetch.preconnect, calls: () => calls },
  );
}

// The loop asked only five providers for raw chunks, so the shared layer never
// saw a broken answer of the others. Only a whole turn shows that.
it.each([true, false])(
  "a turn whose Venice answer breaks off ends with one whole answer, paid once (another host: %s)",
  async (anotherHost) => {
    const route = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.GEMMA_4_UNCENSORED &&
        option.apiProvider === ApiProvider.VENICE_AI,
    );
    if (!route) {
      expect.unreachable("Gemma 4 Uncensored needs a Venice route");
    }
    const available = await envAvailability.getEnvAvailability();
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...available,
      ...providersOff(available),
      veniceAI: true,
      openUncensored: anotherHost,
    });
    spyOn(recorder, "recordAbsorbedProviderCharge").mockResolvedValue(undefined);
    const next = answering([WHOLE]);
    spyOn(ProviderFactory, "getProviderForModel").mockImplementation(() =>
      createNanoGPT(createEndpointLogger(false, locale), next),
    );
    const venice = answering([VENICE_BROKEN, WHOLE]);
    const { rows, answer, errorMessages } = await runTurn(route, (logger) =>
      createVeniceAI(logger, venice),
    );

    expect(venice.calls()).toBe(anotherHost ? 1 : 2);
    expect(next.calls()).toBe(anotherHost ? 1 : 0);
    expect(answer).toBe("Whole answer");
    expect(errorMessages).toBe(0);
    const paid = rows.filter((row) => row.type === "model" && row.amount > 0);
    expect(paid).toHaveLength(1);
    expect(paid[0]).toMatchObject({
      apiProvider: anotherHost ? ApiProvider.OPENUNCENSORED : ApiProvider.VENICE_AI,
    });
  },
  20_000,
);

const HALF = sse(
  { id: "half", provider: "HostA", choices: [{ index: 0, delta: { content: "Half an ans" } }] },
);
const THINKING = sse(
  { id: "thinking", provider: "HostB", choices: [{ index: 0, delta: { reasoning: "Hm", reasoning_content: "Hm" } }] },
);
const TOO_LONG = sse(
  { id: "long", choices: [{ index: 0, delta: { content: "Half an ans" } }] },
  { id: "long", choices: [{ index: 0, delta: {}, finish_reason: "length" }], usage: { prompt_tokens: 40, completion_tokens: 12, total_tokens: 52 } },
);

const QUIET_END_HOSTS: readonly [string, ApiProvider, (typeof ChatModelId)[keyof typeof ChatModelId]][] = [
  ["OpenRouter", ApiProvider.OPENROUTER, ChatModelId.INTELLECT_4],
  ["Gab AI", ApiProvider.GAB_AI, ChatModelId.GEMINI_4_ARGON],
  ["Gab Arya", ApiProvider.GAB_AI, ChatModelId.GAB_AI_ARYA],
];

// Both sent the half answer as the whole one, or left it with a note, and
// asked nobody again: each layer relied on the other for the repeat.
describe.each(QUIET_END_HOSTS)("a stream of %s that ends quietly", (_, apiProvider, modelId) => {
  const run = async (
    bodies: string[],
    stop?: AbortController,
  ): Promise<Awaited<ReturnType<typeof runTurn>> & { calls: number }> => {
    const route = chatModelOptionsPool.find(
      (option) => option.id === modelId && option.apiProvider === apiProvider,
    );
    if (!route) {
      expect.unreachable("The model needs a route on this host");
    }
    const available = await envAvailability.getEnvAvailability();
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...available,
      ...providersOff(available),
    });
    spyOn(recorder, "recordAbsorbedProviderCharge").mockResolvedValue(undefined);
    const answers = answering(bodies);
    // The stop reaches the request and its body ends without a finish event.
    const stopped = (): Promise<Response> =>
      Promise.resolve(
        new Response(
          new ReadableStream<Uint8Array>({
            async pull(controller): Promise<void> {
              if (stop?.signal.aborted) {
                controller.close();
                return;
              }
              controller.enqueue(new TextEncoder().encode(HALF));
              await Bun.sleep(30);
              stop?.abort(new DOMException("User stopped", "AbortError"));
            },
          }),
          { headers: { "content-type": "text/event-stream" } },
        ),
      );
    let stoppedCalls = 0;
    const host = stop
      ? Object.assign(
          (): Promise<Response> => {
            stoppedCalls += 1;
            return stopped();
          },
          { preconnect: fetch.preconnect, calls: () => stoppedCalls },
        )
      : answers;
    if (apiProvider === ApiProvider.OPENROUTER) {
      spyOn(globalThis, "fetch").mockImplementation(host);
    }
    const result = await runTurn(route, (logger) =>
      apiProvider === ApiProvider.OPENROUTER
        ? ProviderFactory.getProviderForModel(route, logger, rootlessToolExecutionContext(), undefined, "chat-stream")
        : createGabAI(logger, host),
      stop,
    );
    return { ...result, calls: host.calls() };
  };
  const paid = (rows: Awaited<ReturnType<typeof runTurn>>["rows"]): number =>
    rows.filter((row) => row.type === "model" && row.amount > 0).length;

  it("keeps the half answer when the repeat does not start or breaks before its first text", async () => {
    for (const second of ["", THINKING]) {
      const { calls, shown, errorMessages, rows, quietEnds } = await run([HALF, second]);
      expect(calls).toBe(2);
      expect(shown).toBe("Half an ans");
      expect(errorMessages).toBe(1);
      expect(paid(rows)).toBe(0);
      expect(quietEnds).toHaveLength(2);
      mock.restore();
      clearRouteStalls();
    }
  }, 20_000);

  it("replaces shown text with one whole answer, paid once, and records the break", async () => {
    const { calls, shown, answer, errorMessages, rows, quietEnds } = await run([HALF, WHOLE]);
    expect(calls).toBe(2);
    expect(shown).toBe("Whole answer");
    expect(answer).toBe("Whole answer");
    expect(errorMessages).toBe(0);
    expect(paid(rows)).toBe(1);
    expect(quietEnds).toEqual([
      expect.objectContaining({
        recovered: true,
        occurrenceEvidence: expect.objectContaining({
          upstreamFailureKind: "eof-before-finish",
          host: "HostA",
          recovered: true,
        }),
      }),
    ]);
  }, 20_000);

  it("asks again when nothing was shown yet", async () => {
    const { calls, shown, errorMessages } = await run(["", WHOLE]);
    expect(calls).toBe(2);
    expect(shown).toBe("Whole answer");
    expect(errorMessages).toBe(0);
  }, 20_000);

  it("takes a reached length limit for an end, not for a break", async () => {
    const { calls, shown, quietEnds } = await run([TOO_LONG, WHOLE]);
    expect(calls).toBe(1);
    expect(shown).toBe("Half an ans");
    expect(quietEnds).toHaveLength(0);
  }, 20_000);

  it("does not ask again after the person stopped the answer", async () => {
    const { calls, shown, quietEnds } = await run([], new AbortController());
    expect(calls).toBe(1);
    expect(shown).toBe("Half an ans");
    expect(quietEnds).toHaveLength(0);
  }, 20_000);
});

it("asks OpenRouter once more, then the model's other host", async () => {
  const route = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.MISTRAL_5_NANO &&
      option.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!route) {
    expect.unreachable("Mistral 5 Nano needs an OpenRouter route");
  }
  const available = await envAvailability.getEnvAvailability();
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...available,
    ...providersOff(available),
    veniceAI: true,
  });
  spyOn(recorder, "recordAbsorbedProviderCharge").mockResolvedValue(undefined);
  const openRouter = answering([HALF]);
  spyOn(globalThis, "fetch").mockImplementation(openRouter);
  const venice = answering([WHOLE]);
  const createReal = ProviderFactory.getProviderForModel.bind(ProviderFactory);
  spyOn(ProviderFactory, "getProviderForModel").mockImplementation((option, logger, ...rest) =>
    option.apiProvider === ApiProvider.VENICE_AI
      ? createVeniceAI(logger, venice)
      : createReal(option, logger, ...rest),
  );
  const { shown, errorMessages, rows, quietEnds } = await runTurn(route, (logger) =>
    createReal(route, logger, rootlessToolExecutionContext(), undefined, "chat-stream"),
  );
  expect(openRouter.calls()).toBe(2);
  expect(venice.calls()).toBe(1);
  expect(shown).toBe("Whole answer");
  expect(errorMessages).toBe(0);
  expect(rows.filter((row) => row.type === "model" && row.amount > 0)).toHaveLength(1);
  expect(quietEnds).toHaveLength(2);
}, 20_000);
