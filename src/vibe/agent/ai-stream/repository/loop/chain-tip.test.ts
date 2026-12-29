/**
 * One chain for a whole turn: a mid-stream summary hangs off the last row of
 * the finished tool batch, whichever tool finished last and however slowly the
 * rows are written. The real StreamLoop and SDK run; only the model wire, the
 * row writes and the summarizer call are replaced.
 */

import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { tool } from "ai";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { OpenRouterGenerationAttempts } from "../../providers/openrouter/generation-attempts";
import { scopedTranslation } from "../../stream/i18n";
import * as compactingCore from "../compacting/core";
import { COMPACT_TRIGGER } from "../run-state/constants";
import * as stream from "../run-state/stream";
import { StreamLoop } from "./loop";

afterEach(() => mock.restore());

const locale = "en-US";
const NAMES = ["first", "middle", "last"] as const;
const WRITE_MS = 5;
const SLOW_TOOL_MS = 60;

interface Row {
  id: string;
  parentId: string | null;
  kind: string;
}

it.each([
  ...[...NAMES, "none" as const].map((slowest) => ({ slowest, fails: false })),
  { slowest: "middle" as const, fails: true },
])(
  "keeps one chain through a compaction at the default trigger: $slowest slowest, summary fails: $fails",
  async ({ slowest, fails }) => {
    const { t } = scopedTranslation.scopedT(locale);
    const logger = createEndpointLogger(false, locale);
    const threadId = crypto.randomUUID();
    const leafBefore = crypto.randomUUID();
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
      initialParentId: leafBefore,
      initialAssistantMessageId: crypto.randomUUID(),
      isIncognito: true,
      logger,
      creditsT: creditsTranslation.scopedT(locale).t,
      locale,
      wsEmit: () => ({ delivered: false, relayed: false, dropped: true }),
      emitTitle: () => undefined,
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

    // Every row write takes time, as it does against the database.
    const rows: Row[] = [];
    const write = async (row: Row): Promise<void> => {
      await Bun.sleep(WRITE_MS);
      rows.push(row);
    };
    const { dbWriter } = ctx;
    spyOn(dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);
    spyOn(dbWriter, "emitPlaceholderAssistantMessage").mockImplementation(
      (row) =>
        write({ id: row.messageId, parentId: row.parentId, kind: "assistant" }),
    );
    spyOn(dbWriter, "emitMessageCreated").mockImplementation((row) =>
      write({ id: row.messageId, parentId: row.parentId, kind: "answer" }),
    );
    spyOn(dbWriter, "emitToolCall").mockImplementation((row) =>
      write({
        id: row.toolMessageId,
        parentId: row.parentId,
        kind: row.toolCall.toolName,
      }),
    );
    spyOn(dbWriter, "emitToolResult").mockImplementation(async () => {
      await Bun.sleep(WRITE_MS);
    });
    spyOn(dbWriter, "emitCompactingMessageCreated").mockImplementation((row) =>
      write({ id: row.messageId, parentId: row.parentId, kind: "summary" }),
    );
    const summarize = spyOn(
      compactingCore,
      "runCompactingLLM",
    ).mockResolvedValue(
      fails
        ? { status: "exception", error: new Error("The connection was reset") }
        : { status: "done", compactedSummary: "Earlier work." },
    );

    const requests: string[] = [];
    const replay = Object.assign(
      async (
        _url: RequestInfo | URL,
        init?: RequestInit,
      ): Promise<Response> => {
        requests.push(String(init?.body));
        const answers = requests.length === 2;
        const id = `fixture-${requests.length}`;
        const parts = [
          {
            id,
            choices: [
              {
                index: 0,
                finish_reason: null,
                delta: answers
                  ? { content: "Finished." }
                  : {
                      tool_calls: NAMES.map((name, index) => ({
                        index,
                        id: `call-${name}`,
                        type: "function",
                        function: { name, arguments: "{}" },
                      })),
                    },
              },
            ],
          },
          {
            id,
            choices: [
              {
                index: 0,
                delta: {},
                finish_reason: answers ? "stop" : "tool_calls",
              },
            ],
            usage: {
              prompt_tokens: 120_000,
              completion_tokens: 4,
              total_tokens: 120_004,
              cost: 0.00001,
            },
          },
        ];
        return new Response(
          `${parts.map((part) => `data: ${JSON.stringify(part)}\n\n`).join("")}data: [DONE]\n\n`,
          { headers: { "content-type": "text/event-stream" } },
        );
      },
      { preconnect: fetch.preconnect },
    );
    const router = createOpenRouter({ apiKey: "fixture", fetch: replay });
    const model = ChatModelId.KIMI_K3;
    const modelConfig = {
      ...getChatModelById(model),
      apiProvider: ApiProvider.OPENROUTER,
      providerModel: "moonshotai/kimi-k3",
    };
    const finish = (name: (typeof NAMES)[number]) => async () => {
      if (name === slowest) {
        await Bun.sleep(SLOW_TOOL_MS);
      }
      return `Result of ${name}`;
    };
    const inputSchema = z.object({});
    const loop = new StreamLoop({
      provider: {
        chat: (modelId): ReturnType<typeof router.chat> => router.chat(modelId),
        generationAttempts: new OpenRouterGenerationAttempts({
          recorder: {
            started: async () => undefined,
            ended: async () => undefined,
          },
          modelId: model,
        }),
      },
      modelConfig,
      messages: [
        { role: "user", content: "Read the archive." },
        {
          role: "assistant",
          content: "The archive holds many pages. ".repeat(20_000),
        },
        { role: "user", content: "Run all three tools." },
      ],
      streamAbortController: new AbortController(),
      systemPrompt: "",
      tools: {
        first: tool({ inputSchema, execute: finish("first") }),
        middle: tool({ inputSchema, execute: finish("middle") }),
        last: tool({ inputSchema, execute: finish("last") }),
      },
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
      midStreamCompactingThreshold: COMPACT_TRIGGER,
      midStreamCompactingParams: {
        model,
        skill: "fixture",
        threadId,
        isIncognito: true,
        userId: undefined,
        user,
        providerModel: router.chat(modelConfig.providerModel),
        t,
      },
    });

    await loop.run();

    expect(summarize).toHaveBeenCalledTimes(1);
    expect(requests).toHaveLength(2);
    expect(rows.map((row) => row.kind)).toEqual([
      "assistant",
      ...NAMES,
      "summary",
      "answer",
    ]);
    expect(rows.map((row) => row.parentId)).toEqual([
      leafBefore,
      ...rows.slice(0, -1).map((row) => row.id),
    ]);
    // The same turn's next request carries every result of the batch.
    for (const name of NAMES) {
      expect(requests[1]).toContain(`Result of ${name}`);
    }
  },
);
