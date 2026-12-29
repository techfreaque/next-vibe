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

import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import * as accountAccess from "next-vibe/identity/auth/account-access";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ThreadStreamingState } from "../../../chat/enum";
import { OPENUNCENSORED_BASE_URL } from "../../../models/model-prices/providers/openuncensored";
import { ApiProvider, calculateCreditCost, upstreamCostToCredits } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { clearRouteStalls } from "../../providers/routing/route-stall-breaker";
import { scopedTranslation } from "../../stream/i18n";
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

afterEach(() => {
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

it("bills the request a NanoGPT turn failed over to OpenUncensored as its own row", async () => {
  if (!OU_ROUTE || !NANO_ROUTE) {
    expect.unreachable(
      "GLM 5.3 Uncensored needs an OpenUncensored and a NanoGPT route",
    );
  }
  const logger = createEndpointLogger(false, locale);
  spyOn(accountAccess, "isAgentAccessSuspended").mockResolvedValue(false);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  spyOn(logger, "error").mockImplementation(() => undefined);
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
  spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  const deduction = spyOn(
    ctx.dbWriter,
    "deductAndEmitCredits",
  ).mockResolvedValue(undefined);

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
  const provider = createNanoGPT(logger, fetchImpl, undefined, NANO_ROUTE.id, {
    providerModel: NANO_ROUTE.providerModel,
    route: OU_ROUTE,
    send: createOpenUncensored(logger, fetchImpl, undefined, OU_ROUTE, fetchImpl)
      .chatCompletionRequest,
  });
  const model = ChatModelId.GLM_5_3_UNCENSORED;
  const loop = new StreamLoop({
    provider,
    modelConfig: NANO_ROUTE,
    shownPrice: NANO_ROUTE,
    messages: [{ role: "user", content: "Answer me." }],
    streamAbortController: stream.AbortControllerSetup.setupAbortController(),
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
      providerModel: provider.chat(NANO_ROUTE.providerModel),
      t,
    },
  });

  await loop.run();

  expect(ouRequests).toBe(1);
  const rows = deduction.mock.calls.map(([params]) => params);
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
}, 20_000);
