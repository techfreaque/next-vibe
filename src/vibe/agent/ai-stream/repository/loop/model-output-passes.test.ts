/**
 * The model's output reaches the user as the provider sent it, repeats
 * included, and only the user's Stop ends a running request. Synthetic
 * provider stream, no network.
 */

import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ThreadStreamingState } from "../../../chat/enum";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { splitThinking } from "../../../chat/threads/[threadId]/messages/widget/details-display";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool, getChatModelById } from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { clearRouteStalls } from "../../providers/routing/route-stall-breaker";
import { scopedTranslation } from "../../stream/i18n";
import {
  AbortReason,
  isStreamAbort,
  StreamAbortError,
} from "../run-state/constants";
import * as stream from "../run-state/stream";
import * as answerFileLinks from "./answer-file-links";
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

const ANSWER = "All three files are updated and the build is green. ";
const LOOP_UNIT = "Done. ";
const LOOP_CHUNKS = 4_000;
const REASONING_WITH_DELIMITER = ["Planning </Th", "InK> private reasoning."];

function sse(content: string): string {
  return `data: ${JSON.stringify({
    id: "loop-fixture",
    choices: [{ index: 0, delta: { content }, finish_reason: null }],
  })}\n\n`;
}

function setup(
  output: "answer" | "reasoning" | "failover-reasoning" | "tool" | "retry-content-filter" | "reasoning-delimiter" = "answer",
  /** Press Stop once the provider sent this many chunks. */
  stopAfterChunks?: number,
): {
  loop: StreamLoop;
  ctx: stream.ToolExecutionContextImpl;
  pulled: () => number;
  requestSignal: () => AbortSignal | undefined;
} {
  const logger = createEndpointLogger(false, locale);
  const model = output === "tool" || output === "failover-reasoning"
    ? ChatModelId.GLM_5_3_UNCENSORED
    : ChatModelId.GROK_4_7;
  const nanoRoute = chatModelOptionsPool.find((option) => option.id === model && option.apiProvider === ApiProvider.NANO_GPT);
  const modelConfig = output === "tool"
    ? nanoRoute
    : output === "failover-reasoning"
      ? chatModelOptionsPool.find((option) => option.id === model && option.apiProvider === ApiProvider.OPENUNCENSORED)
      : getChatModelById(model);
  if (!modelConfig) {
    expect.unreachable("Missing fixture model route");
  }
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
  spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(success(null));

  // The provider streams the answer, then repeats itself for 4,000 chunks; the
  // stream is pulled lazily so the test sees how far a stopped request got.
  const streamAbortController =
    stream.AbortControllerSetup.setupAbortController();
  let pulledChunks = 0;
  let signal: AbortSignal | undefined;
  const encoder = new TextEncoder();
  const replay = mock(
    async (url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      if (output === "failover-reasoning" && !String(url).startsWith("https://api.nano-gpt.com/")) {
        if (String(url).endsWith("/chat/completions")) {
          const error = JSON.stringify({ error: { message: "Model stopped responding" } });
          return new Response(`data: ${error}\n\n`, {
            headers: { "content-type": "text/event-stream", "x-ou-provider": "fixture-host" },
          });
        }
        return Response.json({
          id: modelConfig.providerModel,
          providers: [{ name: "fixture-host", status: "online", pricing: { input_per_mtok: 1, output_per_mtok: 2 } }],
        });
      }
      signal = init?.signal ?? undefined;
      const body = new ReadableStream<Uint8Array>({
        pull(controller): void {
          if (signal?.aborted) {
            controller.error(signal.reason);
            return;
          }
          if (output === "reasoning-delimiter") {
            const deltas = [
              ...REASONING_WITH_DELIMITER.map((text) => ({ reasoning_content: text })),
              { content: ANSWER },
            ];
            for (const delta of deltas) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                id: "reasoning-delimiter-fixture",
                choices: [{ index: 0, delta, finish_reason: null }],
              })}\n\n`));
            }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              id: "reasoning-delimiter-fixture",
              choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
              usage: { prompt_tokens: 10, completion_tokens: 16 },
            })}\n\ndata: [DONE]\n\n`));
            controller.close();
            return;
          }
          if (output === "retry-content-filter") {
            const events = [
              `data: ${JSON.stringify({
                id: "gen-fixture-first",
                choices: [{ index: 0, delta: { content: "Partial" }, finish_reason: null }],
              })}\n\n`,
              `data: ${JSON.stringify({
                choices: [],
                unbottled_attempt_replaced: { rule: "upstream-body-read", host: "HostA" },
              })}\n\n`,
              `data: ${JSON.stringify({
                id: "gen-fixture-replacement",
                choices: [{ index: 0, delta: {}, finish_reason: "content_filter" }],
                usage: { prompt_tokens: 100, completion_tokens: 0 },
              })}\n\ndata: [DONE]\n\n`,
            ];
            for (const event of events) {
              controller.enqueue(encoder.encode(event));
            }
            controller.close();
            pulledChunks += 1;
            return;
          }
          if (pulledChunks <= LOOP_CHUNKS && output !== "answer") {
            const toolArguments = pulledChunks === 0
              ? '{"path":"chapter.md","content":"'
              : "The door stood open and footsteps echoed in the dark hall.\\n";
            const delta = output === "tool"
              ? { tool_calls: [{
                  index: 0,
                  ...(pulledChunks === 0 ? { id: "call-fixture", type: "function" } : {}),
                  function: {
                    ...(pulledChunks === 0 ? { name: "cortex-write" } : {}),
                    arguments: toolArguments,
                  },
                }] }
              : { reasoning_content: LOOP_UNIT };
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              id: "loop-fixture",
              choices: [{ index: 0, delta, finish_reason: null }],
            })}\n\n`));
          } else if (pulledChunks === 0) {
            controller.enqueue(encoder.encode(sse(ANSWER)));
          } else if (pulledChunks <= LOOP_CHUNKS) {
            controller.enqueue(encoder.encode(sse(LOOP_UNIT)));
          } else {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  id: "loop-fixture",
                  choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
                  usage: { prompt_tokens: 50, completion_tokens: 8_000 },
                })}\n\ndata: [DONE]\n\n`,
              ),
            );
            controller.close();
          }
          pulledChunks += 1;
          if (pulledChunks === stopAfterChunks) {
            streamAbortController.abort(
              new StreamAbortError(AbortReason.USER_CANCELLED),
            );
          }
        },
      });
      return new Response(body, {
        headers: { "content-type": "text/event-stream" },
      });
    },
  );
  const fetchImpl = Object.assign(replay, { preconnect: fetch.preconnect });
  const provider = output === "failover-reasoning"
    ? createOpenUncensored(logger, fetchImpl, undefined, modelConfig, fetchImpl, nanoRoute)
    : createNanoGPT(logger, fetchImpl);
  const loop = new StreamLoop({
    provider,
    modelConfig,
    messages: [{ role: "user", content: "Update the three files." }],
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
      providerModel: provider.chat("fixture"),
      t,
    },
  });
  return {
    loop,
    ctx,
    pulled: () => pulledChunks,
    requestSignal: () => signal,
  };
}

it("checks file links in the published answer after repairing a malformed storage URL", async () => {
  const { loop, ctx } = setup();
  const report = spyOn(answerFileLinks, "reportMissingFileLinks").mockResolvedValue(
    undefined,
  );
  const published = spyOn(ctx.dbWriter, "emitContentDone").mockResolvedValue(
    undefined,
  );
  const filename = "33333333-3333-4333-8333-333333333333.png";
  await loop.finalizeAssistant({
    currentAssistantMessageId: crypto.randomUUID(),
    currentAssistantContent: `![Picture](${buildStorageFilePath("bad-thread", filename)})`,
    isInReasoningBlock: false,
    finishReason: "stop",
    totalTokens: null,
    promptTokens: null,
    completionTokens: null,
  });

  const content = published.mock.calls[0]?.[0].content;
  expect(content).toBe(`![Picture](${buildStorageFilePath(loop.p.threadId, filename)})`);
  expect(report).toHaveBeenCalledWith(
    expect.objectContaining({ answer: content }),
  );
});

it("keeps typed provider reasoning out of every live and final answer projection", async () => {
  const { loop, ctx } = setup("reasoning-delimiter");
  const delta = spyOn(ctx.dbWriter, "emitDeltaAndSchedule");
  const done = spyOn(ctx.dbWriter, "emitContentDone");
  spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);

  await loop.run();

  expect(delta.mock.calls.length).toBeGreaterThan(0);
  for (const [, , snapshot] of delta.mock.calls) {
    expect(["", ANSWER.trim()]).toContain(splitThinking(snapshot).text);
  }
  const finalContent = done.mock.calls[0]?.[0].content ?? "";
  expect(splitThinking(finalContent)).toEqual({
    thinking: [REASONING_WITH_DELIMITER.join("")],
    thinkingOpen: false,
    text: ANSWER.trim(),
  });
});

it.each(["answer", "reasoning"] as const)(
  "delivers a repeating %s whole and bills the reported usage",
  async (output) => {
    const { loop, ctx, pulled, requestSignal } = setup(output);
    const done = spyOn(ctx.dbWriter, "emitContentDone");
    const doneRaw = spyOn(ctx.dbWriter, "emitContentDoneRaw");
    const notice = spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(
      undefined,
    );
    const deduction = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);

    await loop.run();

    expect(requestSignal()?.aborted).toBe(false);
    expect(pulled()).toBeGreaterThanOrEqual(LOOP_CHUNKS + 2);
    const content = [...done.mock.calls, ...doneRaw.mock.calls]
      .map(([event]) => event.content)
      .join("");
    // Every repeat reaches the saved message.
    expect(content.split("Done.").length - 1).toBe(
      output === "answer" ? LOOP_CHUNKS : LOOP_CHUNKS + 1,
    );
    expect(
      notice.mock.calls.filter(
        ([event]) => event.errorType === "REPETITION_LOOP",
      ),
    ).toEqual([]);
    if (output === "answer") {
      expect(notice).not.toHaveBeenCalled();
      const charged = deduction.mock.calls.reduce(
        (sum, [event]) => sum + event.amount,
        0,
      );
      expect(charged).toBeGreaterThan(0);
    }
  },
);

it.each(["answer", "reasoning", "tool", "failover-reasoning"] as const)(
  "the user's Stop ends the upstream request of a running %s",
  async (output) => {
    const { loop, ctx, pulled, requestSignal } = setup(output, 40);
    spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
    spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);

    await loop.run();

    const reason: Error | undefined = requestSignal()?.reason;
    expect(
      reason instanceof Error && isStreamAbort(reason) ? reason.reason : null,
    ).toBe(AbortReason.USER_CANCELLED);
    // The provider is not read any further.
    expect(pulled()).toBeLessThan(60);
  },
);

it("clears activeProviderRequestId on provider retry so the replacement attempt id is recorded", async () => {
  const { loop, ctx } = setup("retry-content-filter");
  spyOn(ctx.dbWriter, "emitContentReplaced").mockImplementation(() => undefined);
  spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);

  await loop.run();

  expect(ctx.activeProviderRequestId).toBe("gen-fixture-replacement");
  expect(ctx.stepHasAnswerText).toBe(false);
  expect(ctx.turnHasAnswerText).toBe(false);
});
