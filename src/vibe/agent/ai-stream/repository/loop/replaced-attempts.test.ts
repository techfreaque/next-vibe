/**
 * A provider attempt replaced in the middle of a step must not reach the
 * model again. Real provider wrapper, real SDK loop, scripted responses: the
 * first attempt thinks and writes, then its tool call breaks; the re-sent
 * attempt calls the tool. The next step's request is what the model reads.
 */

import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  type ModelMessage,
  type TextStreamPart,
  tool,
  type ToolSet,
} from "ai";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { ATTEMPT_REPLACED_MARKER_KEY } from "../../providers/openrouter/replacement-attempts";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { clearRouteStalls } from "../../providers/routing/route-stall-breaker";
import { scopedTranslation } from "../../stream/i18n";
import * as stream from "../run-state/stream";
import { TurnTiming } from "../timing/turn-timing";
import { turnTimingSchema } from "../timing/turn-timing-schema";
import { StreamLoop } from "./loop";
import { ReplacedAttempts, replayedReasoningChars } from "./replaced-attempts";

const locale = "en-US";
const { t } = scopedTranslation.scopedT(locale);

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

interface FixtureDelta {
  content?: string;
  reasoning_content?: string;
  tool_calls?: {
    index: number;
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }[];
}

function sse(delta: FixtureDelta, finish: string | null = null): string {
  return `data: ${JSON.stringify({
    id: "replaced-fixture",
    choices: [{ index: 0, delta, finish_reason: finish }],
    ...(finish && { usage: { prompt_tokens: 50, completion_tokens: 20 } }),
  })}\n\n`;
}

const BROKEN = `data: ${JSON.stringify({
  error: { message: "Malformed tool call", code: "malformed_tool_call" },
})}\n\n`;
const DONE = "data: [DONE]\n\n";
const CALL = sse({
  tool_calls: [
    {
      index: 0,
      id: "call-1",
      type: "function",
      function: { name: "look", arguments: "{}" },
    },
  ],
});

const requestSchema = z.object({
  messages: z.array(
    z.looseObject({
      role: z.string(),
      content: z.string().nullish(),
      reasoning_content: z.string().optional(),
    }),
  ),
});

function setup(replies: string[][]): {
  loop: StreamLoop;
  timing: TurnTiming;
  bodies: string[];
} {
  const logger = createEndpointLogger(false, locale);
  const model = ChatModelId.GLM_5_3_UNCENSORED;
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === model && option.apiProvider === ApiProvider.OPENUNCENSORED,
  );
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
  spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);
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

  const bodies: string[] = [];
  const replay = async (
    url: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (!String(url).endsWith("/chat/completions")) {
      return new Response(null, { status: 404 });
    }
    const parts = [...(replies[bodies.length] ?? [])];
    bodies.push(String(init?.body));
    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream<Uint8Array>({
        pull(controller): void {
          const next = parts.shift();
          if (next === undefined) {
            controller.close();
            return;
          }
          controller.enqueue(encoder.encode(next));
        },
      }),
      { headers: { "content-type": "text/event-stream" } },
    );
  };
  const fetchImpl = Object.assign(replay, { preconnect: fetch.preconnect });
  const provider = createOpenUncensored(
    logger,
    fetchImpl,
    undefined,
    modelConfig,
    fetchImpl,
  );
  const timing = new TurnTiming(performance.now());
  const loop = new StreamLoop({
    provider,
    modelConfig,
    messages: [{ role: "user", content: "Look it up." }],
    streamAbortController: stream.AbortControllerSetup.setupAbortController(),
    systemPrompt: "",
    tools: {
      look: tool({
        inputSchema: z.object({}),
        execute: async () => "found",
      }),
    },
    toolsConfig: new Map(),
    activeToolNames: null,
    ctx,
    timing,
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
  return { loop, timing, bodies };
}

const REPLACEMENT = [
  sse({ reasoning_content: "I should look it up." }),
  sse({ content: "Looking." }),
  CALL,
  sse({}, "tool_calls"),
  DONE,
];
const ANSWER = [sse({ content: "Found it." }), sse({}, "stop"), DONE];

it.each([
  [
    "reasoning and text",
    [sse({ reasoning_content: "I should lo" }), sse({ content: "Look" })],
  ],
  ["reasoning only", [sse({ reasoning_content: "I should lo" })]],
])(
  "sends the next step only the attempt the user kept (dropped: %s)",
  async (_name, dropped) => {
    const { loop, timing, bodies } = setup([
      [...dropped, BROKEN],
      REPLACEMENT,
      ANSWER,
    ]);

    await loop.run();

    expect(bodies).toHaveLength(3);
    const sent = requestSchema.parse(JSON.parse(bodies[2] ?? "{}"));
    const assistant = sent.messages.filter(({ role }) => role === "assistant");
    expect(assistant).toHaveLength(1);
    expect(assistant[0]).toMatchObject({
      content: "Looking.",
      reasoning_content: "I should look it up.",
    });

    // The stored timing keeps each step's request settings and the size (not
    // the text) of the reasoning it replayed.
    const steps = turnTimingSchema.parse(timing.snapshot()).steps;
    expect(steps.map(({ request }) => request?.replayedReasoningChars)).toEqual(
      [0, "I should look it up.".length],
    );
    expect(steps[0]?.request).toMatchObject({ temperature: 1, topP: 0.95 });
    expect(JSON.stringify(steps)).not.toContain("look it up");
  },
);

const marker: TextStreamPart<ToolSet> = {
  type: "raw",
  rawValue: {
    choices: [],
    [ATTEMPT_REPLACED_MARKER_KEY]: { rule: "route-failover", host: "HostA" },
  },
};

it("counts every replaced attempt of a step and starts the next step clean", () => {
  const attempts = new ReplacedAttempts();
  const text = (value: string): TextStreamPart<ToolSet> => ({
    type: "text-delta",
    id: "txt-0",
    text: value,
  });
  const step: TextStreamPart<ToolSet> = {
    type: "start-step",
    request: {},
    warnings: [],
  };
  for (const chunk of [step, text("one"), marker, text("two"), marker]) {
    attempts.observe(chunk);
  }
  attempts.observe(text("three"));
  expect(attempts.keptText("onetwothree")).toBe("three");
  const joined: ModelMessage[] = [
    {
      role: "assistant",
      content: [
        { type: "text", text: "one" },
        { type: "text", text: "twothree" },
      ],
    },
  ];
  expect(attempts.apply(joined)).toEqual([
    { role: "assistant", content: [{ type: "text", text: "three" }] },
  ]);

  attempts.observe(step);
  attempts.observe(text("four"));
  expect(attempts.keptText("four")).toBe("four");
  expect(attempts.apply(joined)).toBe(joined);
});

it("measures replayed reasoning without counting the answer", () => {
  expect(
    replayedReasoningChars([
      { role: "user", content: "hi" },
      {
        role: "assistant",
        content: [
          { type: "reasoning", text: "abcd" },
          { type: "text", text: "answer" },
        ],
      },
    ]),
  ).toBe(4);
});
