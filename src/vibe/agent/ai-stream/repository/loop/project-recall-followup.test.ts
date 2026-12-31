import { PGlite } from "@electric-sql/pglite";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { tool } from "ai";
import { afterAll, afterEach, expect, it, mock, spyOn } from "bun:test";
import { eq, sql, type SQL, type SQLWrapper } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { z } from "zod";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import * as promptFragments from "@/generated/prompt-fragments/server";

import { chatFolders, chatMessages, chatThreads } from "../../../chat/db";
import { chatPublicBans } from "../../../chat/moderation/public-ban/db";
import {
  ChatMessageRole,
  ThreadModerationStatus,
  ThreadStreamingState,
} from "../../../chat/enum";
import { folderProjectFragment } from "../../../chat/folders/system-prompt";
import * as ranking from "../../../chat/folders/subfolders/[subFolderId]/project/recall-ranking";
import { createProjectRecallCache } from "../../../chat/folders/subfolders/[subFolderId]/project/recall-cache";
import { knowledgePath } from "../../../chat/folders/subfolders/[subFolderId]/project/repository";
import { cortexNodes } from "../../../cortex/db";
import { CortexNodeType } from "../../../cortex/enum";
import { cortexRuleRecords } from "../../../cortex/rules/db";
import { cortexPinnedRulesFragment } from "../../../cortex/system-prompt";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { OpenRouterGenerationAttempts } from "../../providers/openrouter/generation-attempts";
import { scopedTranslation } from "../../stream/i18n";
import {
  buildSystemPrompt,
  type SystemPromptParams,
} from "../../system-prompt/builder";
import {
  MID_STREAM_SUMMARY_NOTE,
  MID_STREAM_SUMMARY_PREFIX,
} from "../compacting/mid-stream-partition";
import { MidStreamCompactingHandler } from "../compacting/mid-stream";
import * as stream from "../run-state/stream";
import { requestHoldCredits } from "../billing/credit-holds";
import { StreamLoop } from "./loop";
import * as stepEstimate from "../billing/step-input-estimate";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
void mock.module("next-vibe/database", () => ({
  db: fixtureDb,
  jsonbBool: (column: SQLWrapper, key: string): SQL =>
    sql`(${column}->>${key})::boolean`,
}));
void mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({
    hasSystem: false,
    forceSystem: false,
  }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

afterEach(() => mock.restore());

afterAll(async () => {
  await pg.close();
});

const wire = z.object({
  messages: z.array(
    z.object({
      role: z.string(),
      content: z
        .union([
          z.string(),
          z.array(
            z.object({
              type: z.string(),
              text: z.string().optional(),
              cache_control: z
                .object({ type: z.string(), ttl: z.string() })
                .optional(),
            }),
          ),
        ])
        .nullable(),
    }),
  ),
  tool_choice: z.string().optional(),
});

it("refreshes SHARED project instructions on the SDK wire after tools, compaction, queueing and revocation", async () => {
  // The prompt reads row timestamps and records which rule revisions it used.
  // This fixture does no vector ranking, so it only needs a placeholder type.
  for (const table of [
    chatFolders,
    chatThreads,
    chatMessages,
    cortexNodes,
    cortexRuleRecords,
    userRoles,
    users,
    chatPublicBans,
  ]) {
    await pg.exec(looseTable(table).replace(/\bvector\(\d+\)/g, "text"));
  }

  const rootFolderId = DefaultFolderId.SHARED;
  const ownerId = crypto.randomUUID();
  const parentId = crypto.randomUUID();
  const projectId = crypto.randomUUID();
  const otherProjectId = crypto.randomUUID();
  const threadId = crypto.randomUUID();
  const initialId = crypto.randomUUID();
  const queuedId = crypto.randomUUID();
  const compactedId = crypto.randomUUID();
  const user: JwtPrivatePayloadType = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
  await pg.query(
    "INSERT INTO users (id, is_banned, is_active) VALUES ($1, false, true)",
    [user.id],
  );
  const rolesView = [UserPermissionRole.CUSTOMER];
  await fixtureDb.insert(chatFolders).values([
    {
      id: parentId,
      userId: ownerId,
      rootFolderId,
      rolesView,
      name: "Shared world",
      instructions: "Keep the lighthouse log.",
    },
    {
      id: projectId,
      parentId,
      userId: ownerId,
      rootFolderId,
      name: "Shared chapter",
    },
    {
      id: otherProjectId,
      userId: ownerId,
      rootFolderId,
      rolesView,
      name: "Other project",
    },
  ]);
  await fixtureDb.insert(chatThreads).values({
    id: threadId,
    userId: ownerId,
    rootFolderId,
    folderId: projectId,
    title: "Shared chapter",
    moderationStatus: ThreadModerationStatus.VISIBLE,
  });
  const initial = "Find the lighthouse";
  const queued = "Continue with the orchard";
  const summary = "Earlier notes concern a quartermaster.";
  await fixtureDb.insert(chatMessages).values({
    id: initialId,
    threadId,
    role: ChatMessageRole.USER,
    content: initial,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  const source = `${knowledgePath(parentId)}/canon.md`;
  await fixtureDb.insert(cortexNodes).values([
    {
      path: source,
      userId: ownerId,
      nodeType: CortexNodeType.FILE,
      isDeleted: false,
      content: "# Lighthouse\nThe lighthouse bell rings twice.",
    },
    {
      path: `${knowledgePath(otherProjectId)}/isolation.md`,
      userId: ownerId,
      nodeType: CortexNodeType.FILE,
      isDeleted: false,
      content: "The lighthouse secret of another project.",
    },
    {
      path: "/memories/rules.md",
      userId: user.id,
      nodeType: CortexNodeType.FILE,
      isDeleted: false,
      content: "Sign every page in blue ink.",
      frontmatter: { pinned: true },
    },
  ]);

  const locale = "en-US";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const toolExecutionContext = rootlessToolExecutionContext();
  toolExecutionContext.threadId = threadId;
  toolExecutionContext.rootFolderId = rootFolderId;
  const promptParams: SystemPromptParams = {
    user,
    logger,
    locale,
    rootFolderId,
    subFolderId: projectId,
    threadId,
    skillId: null,
    subAgentDepth: 0,
    callMode: null,
    toolExecutionContext,
  };
  // Keep unrelated prompt loaders out of this fixture, while exercising the
  // real builder slot, project fragment and ordinary trailing refresh.
  spyOn(promptFragments, "loadAllPromptFragments").mockImplementation(
    async (params, trailingOnly) => {
      const project = trailingOnly
        ? null
        : await folderProjectFragment.build(params);
      const rules = trailingOnly
        ? null
        : await cortexPinnedRulesFragment.build(params);
      return {
        leading: trailingOnly
          ? []
          : [
              { id: "base", priority: 600, str: "Base instructions." },
              ...(project
                ? [
                    {
                      id: folderProjectFragment.id,
                      priority: folderProjectFragment.priority,
                      str: project,
                    },
                  ]
                : []),
              {
                id: "formatting",
                priority: 700,
                str: "Formatting instructions.",
              },
              ...(rules
                ? [
                    {
                      id: cortexPinnedRulesFragment.id,
                      priority: cortexPinnedRulesFragment.priority,
                      str: rules,
                    },
                  ]
                : []),
            ],
        trailing: [
          { id: "cortex", priority: 300, str: "Account-wide memory fixture." },
        ],
        byId: {},
      };
    },
  );

  const rank = spyOn(ranking, "rankProjectExcerpts");
  const prompt = await buildSystemPrompt(promptParams, undefined, true);
  const appended = "\n\nTool catalog fixture.";
  const projectRefresh = prompt.bindProjectRefresh?.(appended);
  if (!projectRefresh) {
    expect.unreachable("Expected project recall to be enabled");
  }
  promptParams.projectPromptRefresh = projectRefresh;

  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: initialId,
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
  spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);
  const reserve = spyOn(
    CreditRepository,
    "reserveModelRequest",
  ).mockImplementation(async ({ desired }) =>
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

  const requests: Array<z.infer<typeof wire>> = [];
  const estimate = spyOn(stepEstimate, "estimateStepInputTokens");
  const inputEstimates: Array<number | undefined> = [];
  const estimatedInstructions: Array<string | undefined> = [];
  const replay = Object.assign(
    async (_url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      requests.push(wire.parse(JSON.parse(String(init?.body))));
      inputEstimates.push(ctx.estimatedInputTokens);
      estimatedInstructions.push(estimate.mock.calls.at(-1)?.[1]);
      const step = requests.length;
      const isAnswer = step === 4;
      const id = `fixture-${step}`;
      const parts = [
        {
          id,
          choices: [
            {
              index: 0,
              finish_reason: null,
              delta: isAnswer
                ? { content: "Finished." }
                : {
                    tool_calls: [
                      {
                        index: 0,
                        id,
                        type: "function",
                        function: {
                          name: "fixture_tool",
                          arguments: JSON.stringify({ step }),
                        },
                      },
                    ],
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
              finish_reason: isAnswer ? "stop" : "tool_calls",
            },
          ],
          usage: {
            prompt_tokens: 1,
            completion_tokens: 4,
            total_tokens: 5,
            cost: 0.00001,
          },
        },
      ];
      return new Response(
        `${parts.map((part) => `data: ${JSON.stringify(part)}\n\n`).join("")}data: [DONE]\n\n`,
        {
          headers: { "content-type": "text/event-stream" },
        },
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
  const compact = spyOn(
    MidStreamCompactingHandler,
    "compact",
  ).mockImplementation(async ({ stepMessages }) => {
    await fixtureDb.insert(chatMessages).values({
      id: compactedId,
      threadId,
      parentId: initialId,
      role: ChatMessageRole.ASSISTANT,
      content: summary,
      metadata: { isCompacting: true },
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return {
      compactingMessageId: compactedId,
      messages: [
        ...stepMessages,
        {
          role: "system",
          content: `${MID_STREAM_SUMMARY_PREFIX}${summary}${MID_STREAM_SUMMARY_NOTE}`,
        },
      ],
    };
  });
  const tools = {
    fixture_tool: tool({
      inputSchema: z.object({ step: z.number() }),
      execute: async ({ step }): Promise<string> => {
        if (step === 2) {
          await fixtureDb
            .update(cortexNodes)
            .set({
              content:
                "# Orchard\nThe orchard ledger is under the stone.\n## Handoff\nThe quartermaster signs with a green seal.",
            })
            .where(eq(cortexNodes.path, source));
          await fixtureDb
            .update(cortexNodes)
            .set({ content: "Sign every page in green ink." })
            .where(eq(cortexNodes.path, "/memories/rules.md"));
          await fixtureDb.insert(chatMessages).values({
            id: queuedId,
            threadId,
            role: ChatMessageRole.USER,
            content: queued,
            metadata: { isQueued: true },
            createdAt: new Date(),
            updatedAt: new Date(),
          });
          stream.QueueRegistry.push(threadId, {
            id: queuedId,
            content: queued,
            metadata: { isQueued: true },
            createdAt: new Date(),
          });
          loop.p.midStreamCompactingThreshold = 1;
        }
        if (step === 3) {
          await fixtureDb
            .update(chatFolders)
            .set({ rolesView: [] })
            .where(eq(chatFolders.id, parentId));
          ctx.forceAnswerNextStep = true;
        }
        return `Result ${step}`;
      },
    }),
  };
  const initialMessages = [
    { role: "user" as const, content: initial },
    { role: "system" as const, content: prompt.trailingSystemMessage },
  ];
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
    messages: initialMessages,
    streamAbortController: new AbortController(),
    systemPrompt: prompt.systemPrompt + appended,
    systemPromptParams: promptParams,
    tools,
    toolsConfig: new Map(),
    activeToolNames: null,
    ctx,
    threadId,
    model,
    skill: "fixture",
    isIncognito: true,
    userId: user.id,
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
      userId: user.id,
      user,
      providerModel: router.chat(modelConfig.providerModel),
      t,
    },
  });

  try {
    await loop.run();
  } finally {
    stream.QueueRegistry.clear(threadId);
  }
  expect(requests).toHaveLength(4);
  expect(compact).toHaveBeenCalledTimes(1);
  expect(rank).toHaveBeenCalledTimes(2);
  expect(reserve).toHaveBeenCalledTimes(4);
  const leading = requests.map((request) => request.messages[0]?.content);
  const asText = (content: (typeof leading)[number]): string =>
    typeof content === "string"
      ? content
      : (content ?? []).map((part) => part.text ?? "").join("");
  const system = leading.map(asText);
  expect(system[0]).toContain("The lighthouse bell rings twice.");
  expect(system[1]).toBe(system[0]);
  expect(system[2]).toContain("The orchard ledger is under the stone.");
  expect(system[2]).toContain("The quartermaster signs with a green seal.");
  expect(system[2]).not.toContain("The lighthouse bell rings twice.");
  expect(JSON.stringify(requests[2]?.messages)).toContain(queued);
  expect(JSON.stringify(requests[2]?.messages)).toContain(summary);
  expect(JSON.stringify(requests[3]?.messages)).not.toContain(
    "Keep the lighthouse log.",
  );
  expect(JSON.stringify(requests[3]?.messages)).not.toContain(
    "The orchard ledger is under the stone.",
  );
  expect(JSON.stringify(requests[3]?.messages)).not.toContain(
    "The quartermaster signs with a green seal.",
  );
  // The pinned rule is in every request once: before and after it changed in
  // the turn, and after the compaction in between.
  expect(
    requests.map((request) => {
      const text = JSON.stringify(request.messages);
      return ["blue", "green"].map(
        (ink) => text.split(`Sign every page in ${ink} ink.`).length - 1,
      );
    }),
  ).toEqual([
    [1, 0],
    [1, 0],
    [0, 1],
    [0, 1],
  ]);
  expect(requests[3]?.tool_choice).toBe("none");
  expect(JSON.stringify(requests)).not.toContain("another project");
  for (const [index, raw] of leading.entries()) {
    expect(Array.isArray(raw) ? raw[0]?.cache_control : null).toEqual({
      type: "ephemeral",
      ttl: "1h",
    });
    expect(system[index]).toContain("Base instructions.");
    expect(system[index]).toContain(
      "Formatting instructions.\n\n## Pinned Cortex rules",
    );
    expect(JSON.stringify(requests[index]?.messages)).toContain(
      "Account-wide memory fixture.",
    );
  }
  expect(system[3]).toBe(
    projectRefresh.withoutProject.replace("blue ink", "green ink"),
  );
  expect(estimatedInstructions).toEqual(system);
  for (const [index, inputTokens] of inputEstimates.entries()) {
    if (inputTokens === undefined) {
      expect.unreachable("Expected an admission estimate before dispatch");
    }
    const hold = requestHoldCredits({
      model: modelConfig,
      modelCost: 1,
      inputTokens,
      cap: { kind: "uncapped" },
    });
    const reserved = reserve.mock.calls[index]?.[0];
    expect(reserved?.desired).toBe(hold.desired);
    if (index === 0) {
      expect(reserved).toMatchObject({
        minimum: Math.min(hold.minimum, 10),
        minimumWithOtherHolds: hold.minimum,
      });
      continue;
    }
    // A later step needs what the last one paid suggests (nextStepCredits),
    // at most the worst case.
    expect(reserved?.minimum).toBeGreaterThan(0);
    expect(reserved?.minimum).toBeLessThanOrEqual(hold.minimum);
    expect(reserved?.minimumWithOtherHolds).toBe(reserved?.minimum);
  }
  console.info("Project wire replay", {
    leadingBytes: system.map((text) => Buffer.byteLength(text)),
    projectRanks: rank.mock.calls.length,
    estimatedInputTokens: inputEstimates,
    interceptedRequests: requests.length,
    creditDebits: 0,
  });
}, 20_000);

it("reuses only an exact authorized ranking snapshot within one stream", () => {
  const rank = mock(ranking.rankProjectExcerpts);
  const recall = createProjectRecallCache(rank);
  const initial = {
    instructions: [],
    ownerUserId: "owner",
    knowledgeDir: "/documents/projects/project",
    readableFolderIds: ["ancestor", "project"],
    files: [
      {
        name: "canon.md",
        path: "/documents/projects/project/canon.md",
        content: "The lighthouse rescue happened on Tuesday.",
        embedding: null,
      },
    ],
    query: [{ text: "lighthouse rescue", embedding: null, weight: 1 }],
  };
  const first = recall("viewer", "project", "thread", initial);
  expect(recall("viewer", "project", "thread", structuredClone(initial))).toBe(
    first,
  );
  expect(rank).toHaveBeenCalledTimes(1);

  const changedFile = {
    ...initial,
    files: initial.files.map((file) => ({
      ...file,
      content: "The lighthouse rescue happened on Friday.",
    })),
  };
  expect(recall("viewer", "project", "thread", changedFile)[0]?.text).toContain(
    "Friday",
  );
  const vectorArrived = {
    ...initial,
    files: initial.files.map((file) => ({ ...file, embedding: [1, 0] })),
    query: initial.query.map((message) => ({ ...message, embedding: [1, 0] })),
  };
  const vectorRank = recall("viewer", "project", "thread", vectorArrived);
  expect(
    recall("viewer", "project", "thread", {
      ...vectorArrived,
      query: [{ text: "orchard", embedding: null, weight: 1 }],
    }),
  ).toEqual([]);
  expect(rank).toHaveBeenCalledTimes(4);
  expect(
    recall("viewer", "project", "thread", { ...initial, files: [] }),
  ).toEqual([]);
  expect(recall("viewer", "project", "thread", vectorArrived)).not.toBe(
    vectorRank,
  );
  expect(recall("viewer", "project", "thread", null)).toEqual([]);
  expect(recall("viewer", "project", "thread", initial)).not.toBe(first);

  const changedScope = recall("viewer", "project", "thread", initial);
  expect(
    recall("viewer", "project", "thread", {
      ...initial,
      readableFolderIds: ["project"],
    }),
  ).not.toBe(changedScope);
  expect(
    recall("other-viewer", "other-project", "other-thread", initial),
  ).not.toBe(changedScope);
  expect(
    createProjectRecallCache(rank)("viewer", "project", "thread", initial),
  ).not.toBe(changedScope);
  expect(rank).toHaveBeenCalledTimes(9);
});
