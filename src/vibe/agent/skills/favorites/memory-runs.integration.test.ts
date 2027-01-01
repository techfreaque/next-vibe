/**
 * What the model really receives of a person's memory, measured at the model
 * call: in the chat itself, in a run that chat delegates, on a connected
 * instance that answers for it, in incognito and for a guest.
 */

import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import * as remoteCall from "next-vibe/execute-tool/repository/run-endpoint-remote";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { remoteConnections } from "next-vibe/remote-connection/db";
import { SyncScopeSchema } from "next-vibe/remote-connection/schema";
import { ExecuteToolRouting } from "next-vibe/remote-connection/routing";
import type { RemoteTarget } from "next-vibe/remote-connection/types";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ChatModelId } from "../../ai-stream/models";
import { AiStreamRepository } from "../../ai-stream/repository";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { runRelayBranch } from "../../ai-stream/repository/relay/caller";
import { runWsProviderStream } from "../../ai-stream/repository/relay/receiver";
import { HeadlessRun } from "../../ai-stream/run/headless-run";
import definitions, {
  type AiStreamPostRequestInput,
  type AiStreamPostRequestOutput,
} from "../../ai-stream/stream/definition";
import { scopedTranslation } from "../../ai-stream/stream/i18n";
import { buildDebugSystemPrompt } from "../../ai-stream/system-prompt/debug/repository";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import * as envAvailability from "../../availability/env-availability";
import { chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { cortexNodes } from "../../cortex/db";
import * as autoEmbed from "../../cortex/embeddings/auto-embed";
import * as messageEmbed from "../../cortex/embeddings/message-embed";
import { CortexNodeType } from "../../cortex/enum";
import { agentEnv } from "../../env";
import { NO_SKILL_ID } from "../constants";
import { chatFavorites } from "./db";
import { buildFavoriteConfig } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const TIMEOUT = 90_000;
const PEER = "memory-peer";
const PINNED = "Runs fixture: the copper lantern is number 57.";
const restore: Array<() => void> = [];
let account: Awaited<ReturnType<typeof createE2ECreditUser>>;

/** Every prompt the scripted model was asked with, newest last. */
const prompts: string[] = [];
const notesIn = (prompt: string): number =>
  (prompt.match(/Fact \d+ of the fixture\. ?/g) ?? []).join("").length;
/** Characters of notes in the prompts `run` leads to. */
async function sent(run: () => Promise<{ success: boolean; message?: string }>): Promise<number> {
  prompts.length = 0;
  const result = await run();
  expect(result.success ? null : result.message).toBeNull();
  expect(prompts.length).toBeGreaterThan(0);
  return notesIn(prompts[0] ?? "");
}

const USAGE = {
  inputTokens: { total: 100, noCache: 100, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 5, text: 5, reasoning: undefined },
};
const model = new MockLanguageModelV4({
  doStream: async ({ prompt }) => {
    prompts.push(JSON.stringify(prompt));
    return {
      stream: simulateReadableStream<LanguageModelV4StreamPart>({
        chunks: [
          { type: "stream-start", warnings: [] },
          { type: "text-start", id: "answer" },
          { type: "text-delta", id: "answer", delta: "Done." },
          { type: "text-end", id: "answer" },
          { type: "finish", finishReason: { unified: "stop", raw: "stop" }, usage: USAGE },
        ],
      }),
    };
  },
});

beforeAll(async () => {
  account = await createE2ECreditUser("memory-runs", 0);
  const funded = await CreditRepository.addUserCredits(
    account.user.id, 1_000, "permanent", logger,
    creditsTranslation.scopedT(defaultLocale).t,
  );
  expect(funded.success).toBe(true);
  await db.insert(cortexNodes).values(
    Array.from({ length: 120 }, (_, index) => ({
      userId: account.user.id,
      path: `/memories/life/run-${index}.md`,
      nodeType: CortexNodeType.FILE,
      content: `Note ${index}. ${`Fact ${index} of the fixture. `.repeat(60)}`,
    })),
  );
  await db.insert(cortexNodes).values({
    userId: account.user.id,
    path: "/memories/runs-pinned.md",
    nodeType: CortexNodeType.FILE,
    content: PINNED,
    frontmatter: { pinned: true },
  });
  await db.insert(remoteConnections).values({
    userId: account.user.id,
    instanceId: PEER,
    remoteUrl: "http://localhost:9",
    token: "fixture-only",
    leadId: account.user.leadId,
    syncScope: SyncScopeSchema.parse({}),
  });
  const key = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "fixture-only";
  const spies = [
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      openRouter: true,
    }),
    spyOn(ProviderFactory, "getProviderForModel").mockReturnValue({ chat: () => model }),
    spyOn(messageEmbed, "embedMessageContent").mockResolvedValue(null),
    spyOn(autoEmbed, "queueEmbedding").mockImplementation(() => undefined),
  ];
  restore.push(
    () => { agentEnv.OPENROUTER_API_KEY = key; },
    ...spies.map((spy) => (): void => spy.mockRestore()),
  );
}, TIMEOUT);

afterAll(async () => {
  for (const undo of restore) {
    undo();
  }
  await account?.remove();
});

async function favorite(
  values: Pick<typeof chatFavorites.$inferInsert, "memoryLimit" | "memoryEnabled">,
): Promise<typeof chatFavorites.$inferSelect> {
  const [row] = await db.insert(chatFavorites).values({
    userId: account.user.id,
    skillId: NO_SKILL_ID,
    slug: `runs-${crypto.randomUUID()}`,
    position: 0,
    ...values,
  }).returning();
  return row;
}

const message = (
  overrides: Partial<AiStreamPostRequestInput>,
): AiStreamPostRequestOutput =>
  definitions.POST.requestSchema.parse({
    ...definitions.POST.examples.requests.default,
    operation: "send",
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId: crypto.randomUUID(),
    userMessageId: crypto.randomUUID(),
    parentMessageId: null,
    content: "Hello",
    role: ChatMessageRole.USER,
    model: ChatModelId.KIMI_K3,
    skill: NO_SKILL_ID,
    favoriteConfig: null,
    messageHistory: [],
    timezone: "UTC",
    ...overrides,
  });

const chat = (
  user: JwtPayloadType,
  overrides: Partial<AiStreamPostRequestInput>,
  favoriteIdOverride?: string,
): Promise<{ success: boolean; message?: string }> =>
  AiStreamRepository.createAiStream({
    locale: defaultLocale, logger, user, t,
    request: undefined,
    awaitResult: true,
    subAgentDepth: 0,
    skipUncensoredConsentGate: true,
    favoriteIdOverride,
    data: message(overrides),
  });

describe("memory at the model call", () => {
  it("follows the favorite in the chat itself", async () => {
    const { user } = account;
    const standard = await sent(() => chat(user, {}));
    const small = await sent(async () => chat(user, {}, (await favorite({ memoryLimit: 500 })).id));
    const large = await sent(async () => chat(user, {}, (await favorite({ memoryLimit: 17_500 })).id));
    const off = await sent(async () =>
      chat(user, {}, (await favorite({ memoryLimit: 17_500, memoryEnabled: false })).id));
    logger.info("chat", { standard, small, large, off });
    expect(standard).toBeGreaterThan(15_000);
    expect(small).toBeGreaterThan(0);
    expect(small).toBeLessThanOrEqual(2_000);
    expect(large).toBeGreaterThan(standard * 1.5);
    expect(off).toBe(0);
  }, TIMEOUT);

  it("goes on into a run the chat delegates, unless that run has its own choice", async () => {
    const delegate = (
      parent: Pick<ToolExecutionContext, "memoryDisabled" | "memoryLimit">,
      favoriteId?: string,
    ): Promise<number> =>
      sent(() =>
        HeadlessRun.runAndWait({
          data: {
            prompt: "Look it up",
            model: ChatModelId.KIMI_K3,
            skill: NO_SKILL_ID,
            favoriteId,
            rootFolderId: DefaultFolderId.BACKGROUND,
            maxTurns: 1,
            appendThreadId: undefined,
            subFolderId: undefined,
            excludeMemories: false,
          },
          user: account.user,
          locale: defaultLocale,
          logger,
          t,
          toolExecutionContext: {
            ...makeHeadlessContext(undefined, undefined, "UTC"),
            ...parent,
          },
        }),
      );
    const own = await favorite({ memoryLimit: 17_500 });
    const inherited = await delegate({ memoryLimit: 500 });
    const plain = await delegate({});
    const chosen = await delegate({ memoryLimit: 500 }, own.id);
    const off = await delegate({ memoryDisabled: true });
    // Off for the chat is off for everything it starts.
    const offDespiteOwn = await delegate({ memoryDisabled: true }, own.id);
    logger.info("sub agent", { inherited, plain, chosen, off, offDespiteOwn });
    expect(inherited).toBeGreaterThan(0);
    expect(inherited).toBeLessThanOrEqual(2_000);
    expect(plain).toBeGreaterThan(15_000);
    expect(chosen).toBeGreaterThan(plain * 1.5);
    expect(off).toBe(0);
    expect(offDespiteOwn).toBe(0);
  }, TIMEOUT);

  it("sends nothing in incognito and to a guest's model, whatever is set", async () => {
    const guest = {
      isPublic: true as const,
      leadId: account.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const choice = buildFavoriteConfig({
      ...(await favorite({ memoryLimit: 45_000 })),
      availableTools: null,
      pinnedTools: null,
    });
    const incognito = await sent(() =>
      chat(account.user, { rootFolderId: DefaultFolderId.INCOGNITO, favoriteConfig: choice }));
    const guestChat = await sent(() =>
      chat(guest, { rootFolderId: DefaultFolderId.INCOGNITO, favoriteConfig: choice }));
    expect([incognito, guestChat]).toEqual([0, 0]);
  }, TIMEOUT);
});

describe("a connected instance", () => {
  /** What this instance sends for a favorite; the peer refuses, the text counts. */
  async function request(
    choice: Parameters<typeof favorite>[0],
    throughFolder: boolean,
  ): Promise<AiStreamPostRequestOutput> {
    const target: RemoteTarget = {
      instanceId: PEER,
      remoteUrl: "http://localhost:9",
      token: "",
      leadId: account.user.leadId,
      transportMode: "direct-http",
      remoteTransportMode: null,
      useRemoteContext: false,
      isReverseEntry: false,
    };
    const asked: AiStreamPostRequestOutput[] = [];
    const spies = [
      spyOn(ExecuteToolRouting, "resolveTarget").mockResolvedValue(throughFolder ? target : null),
      spyOn(ExecuteToolRouting, "resolveInferenceProvider").mockResolvedValue(target),
      spyOn(remoteCall, "runEndpointRemote").mockImplementation(async ({ input }) => {
        asked.push(definitions.POST.requestSchema.parse(input));
        return fail({
          message: t("post.errors.serviceUnavailable.title"),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }),
    ];
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: account.user.id,
      title: "peer",
      rootFolderId: DefaultFolderId.PRIVATE,
      ...(throughFolder && { loopInstanceId: PEER }),
    });
    try {
      await runRelayBranch({
        data: message({ threadId }),
        locale: defaultLocale, logger, user: account.user,
        userId: account.user.id, leadId: account.user.leadId, ipAddress: undefined,
        headless: true, turnStepLimit: 10, turnCreditLimit: 100, aiStreamT: t,
        subAgentDepth: 0, lease: {},
        favoriteIdOverride: (await favorite(choice)).id,
        admitTurn: async () => null,
        takeThread: async () => undefined,
      });
    } finally {
      for (const spy of spies) {
        spy.mockRestore();
      }
      await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    }
    const [input] = asked;
    return input ?? expect.unreachable("nothing was sent to the peer");
  }

  it("as a model behind this chat gets the pinned rules only while memory is on", async () => {
    const shipped = async (choice: Parameters<typeof favorite>[0]): Promise<string> => {
      const { executionContext } = await request(choice, false);
      expect(executionContext.mode).toBe("inference-provider");
      return JSON.stringify(executionContext);
    };
    expect(await shipped({})).toContain(PINNED);
    const off = await shipped({ memoryEnabled: false });
    expect(off).not.toContain(PINNED);
    expect(notesIn(off)).toBe(0);
    expect(off).toContain('"memoryDisabled":true');
  }, TIMEOUT);

  it("that runs the chat itself gets the choice, not a prompt", async () => {
    const { executionContext } = await request({ memoryLimit: 500 }, true);
    expect(executionContext).toMatchObject({ mode: "relay", memoryDisabled: false, memoryLimit: 500 });
    expect((await request({ memoryEnabled: false }, true)).executionContext).toMatchObject({
      mode: "relay",
      memoryDisabled: true,
    });
  }, TIMEOUT);

  it("that runs the chat itself holds its own memory to the choice sent along", async () => {
    const answer = (
      context: { memoryLimit?: number | null; memoryDisabled?: boolean },
    ): Promise<number> =>
      sent(async () => {
        const data = message({
          executionContext: { mode: "relay", instanceId: PEER, threadMirrorMode: "both", ...context },
        });
        return data.executionContext.mode === "local"
          ? expect.unreachable("the relay context was dropped")
          : runWsProviderStream({
              data, executionContext: data.executionContext,
              locale: defaultLocale, logger, user: account.user, t,
            });
      });
    const standard = await answer({});
    const small = await answer({ memoryLimit: 500 });
    const off = await answer({ memoryDisabled: true, memoryLimit: 500 });
    logger.info("executing peer", { standard, small, off });
    expect(standard).toBeGreaterThan(15_000);
    expect(small).toBeGreaterThan(0);
    expect(small).toBeLessThanOrEqual(2_000);
    expect(off).toBe(0);
  }, TIMEOUT);

  it("that only lends its prompt holds it to the same choice", async () => {
    const lend = async (
      choice: { memoryLimit?: number; memoryDisabled?: boolean },
    ): Promise<number> => {
      const prompt = await buildDebugSystemPrompt({
        ...choice,
        rootFolderId: DefaultFolderId.PRIVATE,
        user: account.user, logger, locale: defaultLocale,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
        imageGenModelSelection: null, musicGenModelSelection: null,
        videoGenModelSelection: null,
      });
      return prompt.success
        ? notesIn(`${prompt.data.systemPrompt}${prompt.data.trailingSystemMessage ?? ""}`)
        : expect.unreachable(prompt.message);
    };
    expect(await lend({ memoryLimit: 500 })).toBeLessThanOrEqual(2_000);
    expect(await lend({})).toBeGreaterThan(15_000);
    expect(await lend({ memoryDisabled: true })).toBe(0);
  }, TIMEOUT);
});
