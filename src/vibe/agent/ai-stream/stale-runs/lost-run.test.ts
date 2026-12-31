/**
 * An answer survives the loss of its server. Process A (this file, started
 * again) writes a replayed answer and is killed at a named point. The test
 * process is server B: its sweep goes on with the answer.
 */

import { mkdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { and, eq, inArray, like, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRoleDB } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { creditHolds, creditTransactions } from "@/credits/db";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { envAvailability } from "../../availability/env-availability";
import { cortexNodes } from "../../cortex/db";
import * as messageEmbedding from "../../cortex/embeddings/message-embed";
import { agentEnv } from "../../env";
import {
  getFreeTierCreditRatio,
  upstreamCostToCredits,
} from "../../models/models";
import { NO_SKILL_ID } from "../../skills/constants";
import { ChatModelId, getChatModelById } from "../models";
import { AiStreamRepository } from "../repository";
import { TurnCreditHolds } from "../repository/billing/credit-holds";
import { MessageDbWriter } from "../repository/messages/message-db-writer";
import { drainActiveLoops } from "../repository/run-state/active-loops";
import { scopedTranslation } from "../stream/i18n";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../testing/e2e-credit-user";
import { until } from "../testing/e2e-chat";
import { cacheDir } from "../testing/fetch-cache";
import { seedFixtureThread } from "../testing/fixture-seed";
import { fixtures } from "../testing/fixtures.db";
import { CHAT_RUN_HEARTBEAT_MS, CHAT_RUN_LEASE_MS, LOST_RUN_MAX_TAKEOVERS } from "./constants";
import { scopedTranslation as staleRunTranslation } from "./i18n";
import { type SeenLeases, StaleRunReaperRepository } from "./repository";
import { startStaleRunWorker } from "./worker";

const logger = createEndpointLogger(false, defaultLocale);
const model = ChatModelId.UNCENSORED_LM_V1_2;
const ANSWER = "The lookup is complete.";
const READY = "PAUSED\n";
/** Between two chunks of a recorded reply. */
const CHUNK = "|";

/** Where server A stops for good. */
const pausePoint = z.enum([
  "before-first-token",
  "in-text",
  "tool",
  "between-steps",
  "before-charge",
  "after-charge",
  "shutdown",
]);
type PausePoint = z.infer<typeof pausePoint>;

const writerInput = z.object({
  threadId: z.string(),
  pauseAt: pausePoint,
  user: z.object({
    isPublic: z.literal(false),
    id: z.string(),
    leadId: z.string(),
    roles: z.array(z.enum(UserRoleDB)),
  }),
});
// Every reply is replayed, so the provider needs a key by name only.
agentEnv.UNCENSORED_AI_API_KEY ??= "replayed";
envAvailability.uncensoredAI = true;

const writerEnv = process.env["VIBE_TEST_LOST_RUN_WRITER"];

// Message search embeddings are independent of provider inference and billing.
spyOn(messageEmbedding, "embedMessageContent").mockResolvedValue(null);
spyOn(messageEmbedding, "embedAssistantMessageRow").mockResolvedValue();

function startTurn(
  threadId: string,
  user: JwtPrivatePayloadType,
  parentMessageId: string | null = null,
  content = "Look it up and report the result.",
): ReturnType<typeof AiStreamRepository.createAiStream> {
  return AiStreamRepository.createAiStream({
    locale: defaultLocale,
    logger,
    user,
    request: undefined,
    t: scopedTranslation.scopedT(defaultLocale).t,
    subAgentDepth: 0,
    skipUncensoredConsentGate: true,
    fixtureScopeId: threadId,
    data: {
      operation: "send",
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      userMessageId: crypto.randomUUID(),
      parentMessageId,
      content,
      role: ChatMessageRole.USER,
      model,
      skill: NO_SKILL_ID,
      favoriteConfig: null,
      toolConfirmations: null,
      messageHistory: [],
      voiceMode: { enabled: false },
      audioInput: { file: null },
      resumeToken: null,
      timezone: "UTC",
      attachments: null,
      // The page sends these with every message.
      imageSize: "post.size.square1024",
      imageQuality: "post.quality.standard",
      musicDuration: "post.duration.medium",
      executionContext: { mode: "local" },
    },
  });
}

if (writerEnv) {
  it("writes an answer up to its pause", async () => {
    const { threadId, pauseAt, user } = writerInput.parse(
      JSON.parse(writerEnv),
    );
    const resumed = Promise.withResolvers<void>();
    let left: Promise<number> | null = null;
    process.stdin.once("data", () => resumed.resolve());
    const pause = async (): Promise<void> => {
      process.stdout.write(READY);
      await resumed.promise;
    };
    const writer = MessageDbWriter.prototype;
    if (pauseAt === "before-first-token" || pauseAt === "shutdown") {
      const write = writer.emitMessageCreated;
      spyOn(writer, "emitMessageCreated").mockImplementation(async function (
        this: MessageDbWriter,
        params,
      ) {
        if (pauseAt === "before-first-token") {
          await pause();
          return write.call(this, params);
        }
        const created = await write.call(this, params);
        left = drainActiveLoops(0);
        await pause();
        return created;
      });
    }
    if (pauseAt === "in-text") {
      const write = writer.emitContentDone;
      spyOn(writer, "emitContentDone").mockImplementation(async function (
        this: MessageDbWriter,
        params,
      ) {
        await this.engine.flush(params.messageId);
        await pause();
        return write.call(this, params);
      });
    }
    if (pauseAt === "tool") {
      const write = writer.emitToolResult;
      spyOn(writer, "emitToolResult").mockImplementation(async function (
        this: MessageDbWriter,
        params,
      ) {
        await pause();
        return write.call(this, params);
      });
    }
    if (pauseAt === "between-steps") {
      const { reserve } = TurnCreditHolds.prototype;
      let requests = 0;
      spyOn(TurnCreditHolds.prototype, "reserve").mockImplementation(
        async function (this: TurnCreditHolds, params) {
          requests += 1;
          if (requests === 2) {
            await pause();
          }
          return reserve.call(this, params);
        },
      );
    }
    if (pauseAt === "before-charge" || pauseAt === "after-charge") {
      const charge = CreditRepository.deductCreditsForModelUsage;
      spyOn(CreditRepository, "deductCreditsForModelUsage").mockImplementation(
        async (...args) => {
          if (pauseAt === "before-charge") {
            await pause();
            return charge(...args);
          }
          const booked = await charge(...args);
          await pause();
          return booked;
        },
      );
    }
    const started = await startTurn(threadId, user);
    expect(started.success).toBe(true);
    // Only a server that comes back gets here: it must notice and end.
    await resumed.promise;
    await left;
    await drainBackgroundWork(20_000);
  }, 90_000);
} else {
  /** One recorded reply per model request, in order. */
  const reply = (text: string): string =>
    JSON.stringify({
      type: "sse",
      url: "https://mkstqjtsujvcaobdksxs.functions.supabase.co/functions/v1/uncensoredlm-api",
      status: 200,
      headers: { "content-type": "text/event-stream" },
      events: [
        ...text
          .split(CHUNK)
          .map(
            (content) =>
              `data: ${JSON.stringify({ id: "f", model: "uncensored-lm", choices: [{ index: 0, delta: { role: "assistant", content }, finish_reason: null }] })}`,
          ),
        `data: ${JSON.stringify({ id: "f", model: "uncensored-lm", choices: [{ index: 0, delta: {}, finish_reason: "stop" }] })}`,
        "data: [DONE]",
      ],
    });
  const callTool = (toolName: string, input: Record<string, string>): string =>
    `I'll check. <tool_calls>${JSON.stringify([{ name: "execute-tool", arguments: { toolName, input } }])}</tool_calls>`;

  describe("an answer whose server was lost", () => {
    let buyer: E2ECreditUser;
    const files: string[] = [];
    const folders: string[] = [];
    const threadIds: string[] = [];

    beforeAll(async () => {
      buyer = await createE2ECreditUser("lost-run", 500);
    }, 60_000);
    afterAll(async () => {
      if (threadIds.length > 0) {
        await db.delete(fixtures).where(inArray(fixtures.threadId, threadIds));
      }
      await buyer.remove();
      files.forEach((path) => unlinkSync(path));
      folders.forEach((path) => rmdirSync(path));
    });

    async function writerPausedAt(pauseAt: PausePoint, replies: string[]) {
      const threadId = crypto.randomUUID();
      const folder = cacheDir(`lost-run-${threadId}`);
      threadIds.push(threadId);
      mkdirSync(folder, { recursive: true });
      folders.push(folder);
      replies.forEach((text, index) => {
        const path = join(
          folder,
          `${String(index + 1).padStart(4, "0")}-atlas-uncensored-lm-res.json`,
        );
        writeFileSync(path, reply(text));
        files.push(path);
      });
      await seedFixtureThread(threadId, `lost-run-${threadId}`, false);
      const writer = Bun.spawn(
        [process.execPath, "test", "--isolate", import.meta.path],
        {
          env: {
            ...process.env,
            VIBE_TEST_LOST_RUN_WRITER: JSON.stringify({
              threadId,
              pauseAt,
              user: buyer.user,
            }),
          },
          stdin: "pipe",
          stdout: "pipe",
          stderr: "inherit",
        },
      );
      const reader = writer.stdout.getReader();
      const decoder = new TextDecoder();
      let output = "";
      while (!output.includes(READY)) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        output += decoder.decode(value);
      }
      expect(output).toContain(READY);
      const { streamingRunId: runId } = await thread(threadId);
      return { threadId, writer, runId: z.uuid().parse(runId) };
    }

    async function thread(threadId: string) {
      const [row] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      return row;
    }

    async function rows(threadId: string) {
      return db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.threadId, threadId))
        .orderBy(chatMessages.createdAt);
    }

    /** The lease ran out: skips the wait, the claim itself stays as A left it. */
    async function expireLease(threadId: string, agoMs = CHAT_RUN_LEASE_MS) {
      await db
        .update(chatThreads)
        .set({
          streamingHeartbeatAt: sql`(clock_timestamp() AT TIME ZONE 'UTC') - ${agoMs + 1_000} * interval '1 millisecond'`,
        })
        .where(eq(chatThreads.id, threadId));
    }

    /** Two servers look at the same time, each `looks` times: one goes on. */
    async function sweep(threadId: string, looks = 2): Promise<void> {
      const servers: SeenLeases[] = [new Map(), new Map()];
      for (let look = 1; look <= looks; look++) {
        if (look > 1) {
          await Bun.sleep(CHAT_RUN_HEARTBEAT_MS);
        }
        await Promise.all(
          servers.map((seen) =>
            StaleRunReaperRepository.reapExpiredLeases(
              defaultLocale,
              logger,
              seen,
            ),
          ),
        );
      }
      await until(
        "server B has ended the turn",
        async () =>
          (await thread(threadId)).streamingState === ThreadStreamingState.IDLE,
      );
      expect(await drainBackgroundWork(20_000)).toBe(true);
    }

    async function requests(threadId: string): Promise<number | undefined> {
      const [row] = await db
        .select()
        .from(fixtures)
        .where(eq(fixtures.threadId, threadId));
      return row?.counter;
    }

    /** What the thread's answers cost, in credits at the paid price. */
    async function booked(threadId: string): Promise<number[]> {
      const ids = (await rows(threadId)).map(({ id }) => id);
      const pool = await CreditRepository.getUserPool(
        buyer.user.id,
        logger,
        creditsTranslation.scopedT(defaultLocale).t,
        defaultLocale,
      );
      const wallets = pool.success
        ? [...pool.data.leadWallets, pool.data.userWallet].flatMap((wallet) =>
            wallet ? [wallet.id] : [],
          )
        : [];
      const ledger = await db
        .select()
        .from(creditTransactions)
        .where(
          and(
            inArray(creditTransactions.walletId, wallets),
            inArray(creditTransactions.assistantMessageId, ids),
          ),
        );
      const freeRatio = getFreeTierCreditRatio(
        getChatModelById(model).apiProvider,
      );
      const charges = new Map<string, number>();
      for (const { amount, messageId, metadata } of ledger) {
        const free =
          "freeCreditsUsed" in metadata ? (metadata.freeCreditsUsed ?? 0) : 0;
        const key = messageId ?? "none";
        charges.set(
          key,
          (charges.get(key) ?? 0) - amount - free + free / freeRatio,
        );
      }
      return [...charges.values()];
    }

    const perRequest = upstreamCostToCredits(0.05, getChatModelById(model));
    async function expectBooked(threadId: string, count: number) {
      const charges = await booked(threadId);
      const sum = charges.reduce((total, charge) => total + charge, 0);
      expect(sum).toBeCloseTo(count * perRequest, 4);
    }

    async function kill(writer: { kill: (s: "SIGKILL") => void; exited: Promise<number> }) {
      writer.kill("SIGKILL");
      await writer.exited;
    }

    async function answers(threadId: string) {
      const all = await rows(threadId);
      expect(all.filter((r) => r.role === ChatMessageRole.ERROR)).toEqual([]);
      return all.filter((r) => r.role === ChatMessageRole.ASSISTANT);
    }

    it("starts the answer when no word was written yet", async () => {
      const { threadId, writer, runId } = await writerPausedAt(
        "before-first-token",
        ["Never seen.", ANSWER],
      );
      await kill(writer);
      const prefix = `${runId.slice(0, 28)}%`;
      const held = () =>
        db
          .select()
          .from(creditHolds)
          .where(like(sql`${creditHolds.id}::text`, prefix));
      expect((await held()).length).toBeGreaterThan(0);
      await expireLease(threadId);
      await sweep(threadId);
      expect((await answers(threadId)).map((r) => r.content)).toEqual([ANSWER]);
      expect(await held()).toEqual([]);
      await expectBooked(threadId, 1);
    }, 90_000);

    it("goes on in the same message, on the real lease", async () => {
      const { threadId, writer } = await writerPausedAt("in-text", [
        "The lookup is compl",
        "complete.",
      ]);
      const [before] = await answers(threadId);
      const stop = new AbortController();
      const killedAt = Date.now();
      await kill(writer);
      startStaleRunWorker(defaultLocale, logger, stop.signal);
      try {
        await until(
          "the answer is complete",
          async () =>
            (await thread(threadId)).streamingState ===
            ThreadStreamingState.IDLE,
        );
      } finally {
        stop.abort();
      }
      logger.info("[test] the answer was complete again", {
        afterMs: Date.now() - killedAt,
      });
      await drainBackgroundWork(20_000);
      const written = await answers(threadId);
      expect(written.map(({ id, content }) => ({ id, content }))).toEqual([
        { id: before.id, content: ANSWER },
      ]);
      expect(written[0]?.metadata?.isStreaming ?? false).toBe(false);
      // The cut request is ours.
      await expectBooked(threadId, 1);
    }, 90_000);

    it("never repeats a tool that may have had its effect", async () => {
      const path = `/documents/lost-run-${crypto.randomUUID()}.md`;
      const { threadId, writer } = await writerPausedAt("tool", [
        callTool("cortex-write", { path, content: "written once" }),
        ANSWER,
      ]);
      await kill(writer);
      const file = () =>
        db
          .select()
          .from(cortexNodes)
          .where(
            and(
              eq(cortexNodes.path, path),
              eq(cortexNodes.userId, buyer.user.id),
            ),
          );
      const [first] = await file();
      expect(first?.content).toContain("written once");
      await expireLease(threadId);
      await sweep(threadId);
      const [after] = await file();
      expect(after?.updatedAt).toEqual(first?.updatedAt);
      const tools = (await rows(threadId)).filter(
        (r) => r.role === ChatMessageRole.TOOL,
      );
      expect(tools).toHaveLength(1);
      expect(tools[0]?.metadata?.toolCall?.error?.message).toBe(
        staleRunTranslation
          .scopedT(defaultLocale)
          .t("interrupted.toolOutcomeUnknown"),
      );
      expect((await answers(threadId)).at(-1)?.content).toBe(ANSWER);
      expect(await requests(threadId)).toBe(2);
      // The step whose tool was cut never finished: it is ours.
      await expectBooked(threadId, 1);
    }, 90_000);

    it("keeps a finished tool result and pays its step once", async () => {
      const { threadId, writer, runId } = await writerPausedAt(
        "between-steps",
        [callTool("cortex-list", { path: "/documents" }), ANSWER],
      );
      await kill(writer);
      await expireLease(threadId);
      await sweep(threadId);
      const tools = (await rows(threadId)).filter(
        (r) => r.role === ChatMessageRole.TOOL,
      );
      expect(tools).toHaveLength(1);
      expect(tools[0]?.metadata?.toolCall?.error).toBeUndefined();
      expect((await answers(threadId)).at(-1)?.content).toBe(ANSWER);
      await expectBooked(threadId, 2);
      const lostCharge = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.messageId, runId));
      expect(lostCharge.length).toBeGreaterThan(0);
    }, 90_000);

    it.each(["before-charge", "after-charge"] as const)(
      "books a finished answer once when killed %s",
      async (pauseAt) => {
        const { threadId, writer } = await writerPausedAt(pauseAt, [ANSWER]);
        await kill(writer);
        await expireLease(threadId);
        await sweep(threadId);
        expect((await answers(threadId)).map((r) => r.content)).toEqual([
          ANSWER,
        ]);
        expect(await requests(threadId)).toBe(1);
        await expectBooked(threadId, 1);
      },
      90_000,
    );

    it("ignores a server that comes back", async () => {
      const { threadId, writer } = await writerPausedAt("in-text", [
        "The lookup is compl",
        "complete.",
      ]);
      writer.kill("SIGSTOP");
      await expireLease(threadId);
      await sweep(threadId);
      const [before] = await answers(threadId);
      expect(before?.content).toBe(ANSWER);
      writer.stdin.write("go\n");
      await writer.stdin.flush();
      writer.kill("SIGCONT");
      expect(await writer.exited).toBe(0);
      expect(await answers(threadId)).toEqual([before]);
      await expectBooked(threadId, 1);
    }, 90_000);

    it("hands a turn over at shutdown without waiting for the lease", async () => {
      const { threadId, writer } = await writerPausedAt("shutdown", [
        // Long enough that the provider is still writing at the shutdown.
        `The lookup is compl${"|e".repeat(3_000)}`,
        "complete.",
      ]);
      writer.stdin.write("go\n");
      await writer.stdin.flush();
      expect(await writer.exited).toBe(0);
      await sweep(threadId, 1);
      expect((await answers(threadId)).map((r) => r.content)).toEqual([ANSWER]);
      await expectBooked(threadId, 1);
    }, 90_000);

    it("leaves a stopped answer as it is", async () => {
      const { threadId, writer } = await writerPausedAt("in-text", [
        "The lookup is compl",
      ]);
      await kill(writer);
      await db
        .update(chatThreads)
        .set({ streamingState: ThreadStreamingState.ABORTING })
        .where(eq(chatThreads.id, threadId));
      await expireLease(threadId);
      await sweep(threadId);
      expect((await answers(threadId)).map((r) => r.content)).toEqual([
        "The lookup is compl",
      ]);
      expect(await requests(threadId)).toBe(1);
      await expectBooked(threadId, 0);
    }, 90_000);

    it("answers a message sent in the gap instead", async () => {
      const { threadId, writer } = await writerPausedAt("in-text", [
        "The lookup is compl",
        "The new answer.",
      ]);
      const [cut] = await answers(threadId);
      await kill(writer);
      const sent = await startTurn(
        threadId,
        buyer.user,
        cut.id,
        "Something else, please.",
      );
      expect(sent.success).toBe(true);
      await expireLease(threadId, CHAT_RUN_LEASE_MS + 60_000);
      await sweep(threadId);
      expect((await answers(threadId)).map((r) => r.content)).toEqual([
        "The lookup is compl",
        "The new answer.",
      ]);
      await expectBooked(threadId, 1);
    }, 90_000);

    it.each([
      ["lost too many servers", "interrupted.lostRepeatedly"],
      ["was left for hours", "interrupted.serverLost"],
    ] as const)(
      "shows the card when the turn %s",
      async (...[, text]) => {
        const { threadId, writer, runId } = await writerPausedAt("in-text", [
          "The lookup is compl",
        ]);
        await kill(writer);
        if (text === "interrupted.lostRepeatedly") {
          await db
            .update(chatMessages)
            .set({
              metadata: sql`jsonb_set(${chatMessages.metadata}, '{turnRun,takeovers}', ${String(LOST_RUN_MAX_TAKEOVERS)}::jsonb)`,
            })
            .where(
              sql`${chatMessages.metadata}->'turnRun'->>'runId' = ${runId}`,
            );
          await expireLease(threadId);
        } else {
          await expireLease(threadId, 7 * 60 * 60_000);
        }
        await sweep(threadId);
        const cards = (await rows(threadId)).filter(
          (r) => r.role === ChatMessageRole.ERROR,
        );
        expect(cards.map((r) => r.content)).toEqual([
          staleRunTranslation.scopedT(defaultLocale).t(text),
        ]);
        expect(await requests(threadId)).toBe(1);
          await expectBooked(threadId, 0);
      },
      90_000,
    );
  });
}
