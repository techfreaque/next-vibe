import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { and, eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  makeHeadlessContext,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { VibeMode } from "next-vibe/env/env-util";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  clearLocalBroadcast,
  getLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import { LocalPubSubAdapter } from "next-vibe/realtime/server/pubsub/local-adapter";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  creditHolds,
  creditPacks,
  creditTransactions,
  creditWallets,
} from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { TOOL_COST_PROVIDERS } from "@/credits/tool-cost-providers";
import { CREDIT_VALUE_USD } from "@/products/constants";

import {
  ChatModelId,
  chatModelOptionsPool,
  getChatModelById,
} from "../ai-stream/models";
import { QuotaProvider } from "../ai-stream/providers/native-agent/quota/schema";
import { replayOnRecordedModel } from "../ai-stream/providers/native-agent/tests/recorded-model.fixture";
import stream from "../ai-stream/stream/definition";
import { scopedTranslation as streamTranslation } from "../ai-stream/stream/i18n";
import { chatMessages, chatThreads } from "../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../chat/enum";
import {
  ApiProvider,
  calculateTokenCostUsd,
  getFreeTierCreditRatio,
  listedCostToCredits,
  upstreamCostToCredits,
} from "../models/models";
import { NO_SKILL_ID } from "../skills/constants";
import { agentUsageLedger } from "./db";
import { usageFooterSources } from "./footer";
import { measureLocalUsage } from "./measurement";

const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const { t } = streamTranslation.scopedT(defaultLocale);
const creditsT = creditsTranslation.scopedT(defaultLocale).t;
const initialMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const nativeModel = getChatModelById(ChatModelId.NATIVE_CLAUDE_HAIKU);
const apiModel = chatModelOptionsPool.find(
  (route) => route.apiProvider === ApiProvider.OPENROUTER,
);

const broadcast = new LocalPubSubAdapter();
const previousBroadcast = getLocalBroadcast();

beforeAll(async () => {
  registerLocalBroadcast({
    broadcastToAll: (channel, event, data) =>
      broadcast.publish(channel, event, data),
    broadcastBatch: (events) => {
      for (const { channel, event, data } of events) {
        broadcast.publish(channel, event, data);
      }
    },
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  const database = { ...(await import("next-vibe/database/index")) };
  const client = { ...(await import("next-vibe/database/client")) };
  void mock.module("next-vibe/database/index", () => ({
    ...database,
    db,
    isPglite: true,
    supportsAdvancedSql: false,
  }));
  void mock.module("next-vibe/database/client", () => ({
    ...client,
    isPglite: true,
    pool: {
      async query(query: string, values?: Array<string | number>) {
        return values
          ? await pg.query(query, values)
          : (await pg.exec(query)).at(-1);
      },
    },
  }));
  const { DatabaseMigrationRepository } =
    await import("next-vibe/database/migrate/repository");
  const { scopedTranslation } = await import("next-vibe/database/migrate/i18n");
  const migrated = await DatabaseMigrationRepository.runMigrations(
    scopedTranslation.scopedT(defaultLocale).t,
    logger,
  );
  expect(migrated.success).toBe(true);
}, 30_000);

afterAll(async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = initialMode;
  if (previousBroadcast) {
    registerLocalBroadcast(previousBroadcast);
  } else {
    clearLocalBroadcast();
  }
  await pg.close();
});

async function wallet(user: JwtPrivatePayloadType) {
  const { CreditRepository } = await import("@/credits/repository");
  const balance = await CreditRepository.getBalance(
    user,
    logger,
    creditsT,
    defaultLocale,
  );
  expect(balance.success).toBe(true);
  const debits = await db
    .select({ amount: creditTransactions.amount })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        or(
          eq(creditWallets.userId, user.id),
          eq(creditWallets.leadId, user.leadId),
        ),
      ),
    );
  return { total: balance.success ? balance.data.total : Number.NaN, debits };
}

const subscriptionRecording = "native-subscription-smoke";
const apiRecording =
  "e2e-agent-guest-chat-uncensored-variant-picked-in-the-compos";
const apiRecordedUsd = 0.001198284;

async function withOfflineStreamReplay(
  run: () => Promise<void>,
): Promise<void> {
  const { isFixtureReplayOnly } =
    await import("../ai-stream/testing/fetch-cache");
  const pubsub = await import("next-vibe/realtime/server/pubsub");
  const messageIndex = await import("../cortex/embeddings/message-embed");
  const desktop = await import("../tools/desktop/shared/repository");
  const replayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  const instanceMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
  const { agentEnv } = await import("../env");
  const previousRouterKey = agentEnv.OPENROUTER_API_KEY;
  // The SDK validates credentials before it reads the recording.
  agentEnv.OPENROUTER_API_KEY = "local-replay-fixture";
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
  const adapter = spyOn(pubsub, "getPubSubAdapter").mockReturnValue(broadcast);
  const inputIndex = spyOn(
    messageIndex,
    "embedMessageContent",
  ).mockResolvedValue(null);
  const replyIndex = spyOn(
    messageIndex,
    "embedAssistantMessageRow",
  ).mockResolvedValue(undefined);
  const monitors = spyOn(desktop, "listMonitors").mockResolvedValue([]);
  const outsideReplay = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      () => Promise.reject(new Error("Request escaped the provider recording")),
      globalThis.fetch,
    ),
  );
  try {
    expect(isFixtureReplayOnly(undefined)).toBe(true);
    await run();
    expect(outsideReplay).not.toHaveBeenCalled();
  } finally {
    adapter.mockRestore();
    inputIndex.mockRestore();
    replyIndex.mockRestore();
    monitors.mockRestore();
    outsideReplay.mockRestore();
    agentEnv.OPENROUTER_API_KEY = previousRouterKey;
    coreEnv.NEXT_PUBLIC_VIBE_MODE = instanceMode;
    if (replayMode === undefined) {
      delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    } else {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = replayMode;
    }
  }
}

async function replayOwnerBillingTurn(params: {
  model: ChatModelId;
  prefix: string;
  mode: typeof VibeMode.AGENT | typeof VibeMode.CLOUD;
  admin: boolean;
  credits: number;
}) {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = params.mode;
  const { createE2EUser, seedThread } =
    await import("../chat/testing/e2e-seed");
  const { CreditRepository } = await import("@/credits/repository");
  const { activeRunCount } =
    await import("../ai-stream/repository/loop/active-loops");
  const { seedFixtureThread } =
    await import("../ai-stream/testing/fixture-seed");
  const { fixtures } = await import("../ai-stream/testing/fixtures.db");
  const account = await createE2EUser(
    `owner-billing-${crypto.randomUUID()}@example.invalid`,
  );
  const { user } = account;
  if (params.admin) {
    user.roles.push(UserPermissionRole.ADMIN);
    await db
      .insert(userRoles)
      .values({ userId: user.id, role: UserPermissionRole.ADMIN });
  }
  await wallet(user);
  await db
    .update(creditWallets)
    .set({ freeCreditsRemaining: 0 })
    .where(eq(creditWallets.leadId, user.leadId));
  if (params.credits > 0) {
    const funded = await CreditRepository.addUserCredits(
      user.id,
      params.credits,
      "permanent",
      logger,
      creditsT,
    );
    expect(funded.success).toBe(true);
  }
  const before = await wallet(user);
  expect(before).toEqual({ total: params.credits, debits: [] });
  const threadId = await seedThread(account, {
    rootFolderId: DefaultFolderId.PRIVATE,
    title: "Owner billing replay",
  });
  // Each test owns its thread and counter. The public provider recordings are read-only.
  await seedFixtureThread(threadId, params.prefix, false);
  const ordinal = params.prefix === apiRecording ? 2 : 1;
  await db
    .update(fixtures)
    .set({ counter: ordinal - 1 })
    .where(eq(fixtures.threadId, threadId));
  const started = await sendTestRequest({
    endpoint: stream.POST,
    data: stream.POST.requestSchema.parse({
      ...stream.POST.examples.requests.default,
      operation: "send",
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      userMessageId: crypto.randomUUID(),
      parentMessageId: null,
      content:
        params.prefix === apiRecording
          ? "Say pong."
          : "Reply with exactly NATIVE_PARITY_OK. Use no tools.",
      model: params.model,
      skill: NO_SKILL_ID,
      favoriteConfig: null,
      executionContext: { mode: "local" },
    }),
    user,
    toolExecutionContext: makeHeadlessContext(undefined, threadId, "UTC"),
  });
  expect(started).toMatchObject({ success: true });
  const deadline = Date.now() + 10_000;
  while (activeRunCount() > 0 && Date.now() < deadline) {
    await Bun.sleep(20);
  }
  expect(activeRunCount()).toBe(0);
  const [thread] = await db
    .select()
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId));
  expect(thread).toMatchObject({
    streamingState: ThreadStreamingState.IDLE,
    streamingRunId: null,
  });
  const [played] = await db
    .select()
    .from(fixtures)
    .where(eq(fixtures.threadId, threadId));
  expect(played?.counter).toBe(ordinal);
  const messages = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId));
  expect(messages.filter(({ role }) => role === ChatMessageRole.ERROR)).toEqual(
    [],
  );
  const reply = messages.find(
    ({ role, content }) =>
      role === ChatMessageRole.ASSISTANT &&
      content
        ?.trimEnd()
        .endsWith(params.prefix === apiRecording ? "pong" : "NATIVE_PARITY_OK"),
  );
  expect(reply?.metadata?.finishReason).toBe("stop");
  const rows = await db
    .select()
    .from(agentUsageLedger)
    .where(eq(agentUsageLedger.threadId, threadId));
  expect(await db.select({ id: creditHolds.id }).from(creditHolds)).toEqual([]);
  return { user, before, after: await wallet(user), reply, rows };
}

async function expectPackDebit(params: {
  payer: JwtPrivatePayloadType;
  startingCredits: number;
  credits: number;
  model: ChatModelId;
  provider: ApiProvider;
  reportedUsd?: number;
}) {
  const { payer, startingCredits, credits, model, provider, reportedUsd } =
    params;
  const packs = await db
    .select({ id: creditPacks.id, amount: creditPacks.remaining })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditPacks.walletId, creditWallets.id))
    .where(eq(creditWallets.userId, payer.id));
  expect(packs).toEqual([
    {
      id: expect.any(String),
      amount: expect.closeTo(startingCredits - credits, 6),
    },
  ]);
  const usage = await db
    .select({
      amount: creditTransactions.amount,
      model: creditTransactions.modelId,
      packId: creditTransactions.packId,
      metadata: creditTransactions.metadata,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        eq(creditWallets.userId, payer.id),
      ),
    );
  expect(usage).toMatchObject([
    {
      amount: expect.closeTo(-credits, 6),
      model,
      packId: packs[0]?.id,
      metadata: {
        apiProvider: provider,
        ...(reportedUsd === undefined ? {} : { upstreamCostUsd: reportedUsd }),
      },
    },
  ]);
}

it(
  "replays native subscriptions through ai-stream with an empty self-hosted owner wallet",
  () =>
    withOfflineStreamReplay(async () => {
      const usage =
        await import("../ai-stream/providers/native-agent/quota/repository");
      const replay =
        await import("../ai-stream/testing/claude-code-fixture-store");
      const play = replay.withPartsFixture;
      const restoreModelSuccessor = replayOnRecordedModel(
        ChatModelId.NATIVE_AGY_NEON,
      );
      const beforeTime = Date.now() - 10_000;
      const resetsAt = new Date(beforeTime + 86_400_000).toISOString();
      let observed = false;
      const fixture = spyOn(replay, "withPartsFixture").mockImplementation(
        async (...args) => {
          const parts = await play(...args);
          observed = true;
          return parts;
        },
      );
      const quota = spyOn(usage, "readSavedQuota").mockImplementation(
        async (provider) => {
          const tracked = provider === QuotaProvider.CLAUDE_CODE;
          return {
            provider,
            capturedAt: tracked
              ? new Date(beforeTime + (observed ? 1000 : 0)).toISOString()
              : null,
            snapshotAgeHours: tracked ? 0 : null,
            stale: !tracked,
            weekly: tracked
              ? {
                  usedPercent: observed ? 33.25 : 32,
                  resetsAt,
                  targetPercent: null,
                }
              : null,
            fiveHour: null,
          };
        },
      );
      try {
        const recordings = [
          {
            model: ChatModelId.NATIVE_CLAUDE_HAIKU,
            source: QuotaProvider.CLAUDE_CODE,
            input: 28_660,
            output: 15,
            cacheRead: 12_108,
            cacheWrite: 16_550,
            hourWrite: 16_550,
          },
          {
            model: ChatModelId.NATIVE_CODEX_SOL,
            source: QuotaProvider.CODEX,
            input: 21_267,
            output: 9,
            cacheRead: 13_440,
            cacheWrite: 0,
            hourWrite: 0,
          },
          {
            model: ChatModelId.NATIVE_AGY_NEON,
            source: QuotaProvider.ANTIGRAVITY_GOOGLE,
            input: 16_312,
            output: 85,
            cacheRead: 0,
            cacheWrite: 0,
            hourWrite: 0,
          },
        ];
        for (const recording of recordings) {
          observed = false;
          const {
            model,
            source,
            input,
            output,
            cacheRead,
            cacheWrite,
            hourWrite,
          } = recording;
          const settled = await replayOwnerBillingTurn({
            model,
            prefix: subscriptionRecording,
            mode: VibeMode.AGENT,
            admin: true,
            credits: 0,
          });
          expect(settled.after).toEqual(settled.before);
          expect(settled.rows).toHaveLength(1);
          const [row] = settled.rows;
          const listValue = calculateTokenCostUsd(
            getChatModelById(model),
            input,
            output,
            cacheRead,
            cacheWrite,
            undefined,
            hourWrite,
          );
          expect(row).toMatchObject({
            actorId: settled.user.id,
            messageId: settled.reply?.id,
            modelId: model,
            source: `subscription:${source}`,
            reportedCostUsd: 0,
            estimatedCostUsd: null,
            remoteCredits: null,
            entry: {
              source: { kind: "subscription", provider: source },
              cashCost: { basis: "subscription", usd: 0 },
              settlement: "completed-turn",
              evidence: {
                requestCount: 1,
                quotaShare:
                  source === QuotaProvider.CLAUDE_CODE
                    ? {
                        kind: "account-window-change",
                        weeklyPercent: 1.25,
                        fiveHourPercent: null,
                      }
                    : { kind: "unavailable" },
              },
            },
          });
          expect(row?.entry.listValue.basis).toBe("listed-tariff");
          expect(row?.listValueUsd).toBeCloseTo(listValue, 10);
          expect(settled.reply?.metadata).toMatchObject({
            promptTokens: input,
            completionTokens: output,
            cachedInputTokens: cacheRead,
            creditCost: 0,
            usageMeter: row ? { [row.id]: row.entry } : {},
          });
          expect(
            usageFooterSources(settled.reply ? [settled.reply] : []),
          ).toMatchObject([
            {
              cashKnown: true,
              cashUsd: 0,
              valueUsd: expect.closeTo(listValue, 10),
              weeklyPercent: source === QuotaProvider.CLAUDE_CODE ? 1.25 : null,
            },
          ]);
        }
        const hostedOwner = await replayOwnerBillingTurn({
          model: ChatModelId.NATIVE_CLAUDE_HAIKU,
          prefix: subscriptionRecording,
          mode: VibeMode.CLOUD,
          admin: true,
          credits: 20,
        });
        expect(hostedOwner.after).toEqual(hostedOwner.before);
        expect(hostedOwner.rows).toHaveLength(1);
        expect(hostedOwner.rows[0]?.entry.cashCost).toEqual({
          basis: "subscription",
          usd: 0,
        });
      } finally {
        fixture.mockRestore();
        quota.mockRestore();
        restoreModelSuccessor();
      }
    }),
  30_000,
);

it(
  "replays a reported API-key charge through ai-stream and debits only billed actors",
  () =>
    withOfflineStreamReplay(async () => {
      const model = ChatModelId.KIMI_K3;
      const reportedUsd = apiRecordedUsd;
      for (const [mode, admin, credits] of [
        // Enough for the worst case a turn must be able to pay before it starts
        // (dearest endpoint plus a short answer): 20.6 credits here since the
        // price step of 2026-12-21, though this turn itself costs 0.2.
        [VibeMode.AGENT, true, 0],
        [VibeMode.AGENT, false, 40],
        [VibeMode.CLOUD, true, 40],
        [VibeMode.CLOUD, false, 40],
      ] as const) {
        const settled = await replayOwnerBillingTurn({
          model,
          prefix: apiRecording,
          mode,
          admin,
          credits,
        });
        const [row] = settled.rows;
        if (admin) {
          expect(settled.after).toEqual(settled.before);
          expect(settled.rows).toHaveLength(1);
          const listValue = calculateTokenCostUsd(
            getChatModelById(model),
            3159,
            34,
            0,
            0,
          );
          expect(row).toMatchObject({
            actorId: settled.user.id,
            messageId: settled.reply?.id,
            source: "api-key:openrouter",
            reportedCostUsd: reportedUsd,
            estimatedCostUsd: null,
            remoteCredits: null,
            entry: {
              cashCost: { basis: "reported", usd: reportedUsd },
              listValue: { basis: "listed-tariff" },
              settlement: "completed-turn",
              evidence: { provider: ApiProvider.OPENROUTER, quotaShare: null },
            },
          });
          expect(row?.listValueUsd).toBeCloseTo(listValue, 10);
          expect(settled.reply?.metadata).toMatchObject({
            creditCost: 0,
            usageMeter: row ? { [row.id]: row.entry } : {},
          });
        } else {
          const debit = upstreamCostToCredits(
            reportedUsd,
            ApiProvider.OPENROUTER,
          );
          expect(settled.rows).toEqual([]);
          expect(settled.reply?.metadata?.usageMeter).toBeUndefined();
          expect(settled.after.debits).toEqual([
            { amount: expect.closeTo(-debit, 6) },
          ]);
          expect(settled.after.total).toBeCloseTo(credits - debit, 6);
          await expectPackDebit({
            payer: settled.user,
            startingCredits: credits,
            credits: debit,
            model,
            provider: ApiProvider.OPENROUTER,
            reportedUsd,
          });
        }
      }
    }),
  30_000,
);

it("settles the three sources against disposable wallets across local, hosted and inbound actors", async () => {
  expect(apiModel).toBeDefined();
  if (!apiModel) {
    return;
  }
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const { CreditRepository } = await import("@/credits/repository");
  const { CreditValidatorHandler } =
    await import("../ai-stream/repository/core/credit-validator-handler");
  const { NativeRunMeter } =
    await import("../ai-stream/repository/core/native-run-meter");
  const { MessageDbWriter } =
    await import("../ai-stream/repository/core/message-db-writer");
  const { bindOwnerUsageRun } = await import("./stream-meter");
  const { recordOwnerRemoteUsage } = await import("./remote");
  const { getOwnerNestedMeter, settleOwnerNestedUsage } =
    await import("./nested");
  const { settleInferenceRelay } =
    await import("../ai-stream/repository/relay/billing");
  const { AgentUsageMeterRepository } = await import("./repository");
  const { createMessagesEmitter } =
    await import("../chat/threads/[threadId]/messages/emitter");
  const actorCells = [
    { mode: VibeMode.AGENT, admin: true, inbound: false, owner: true },
    { mode: VibeMode.DEV, admin: true, inbound: false, owner: true },
    { mode: VibeMode.AGENT, admin: false, inbound: false, owner: false },
    { mode: VibeMode.CLOUD, admin: true, inbound: false, owner: true },
    { mode: VibeMode.CLOUD, admin: false, inbound: false, owner: false },
    { mode: VibeMode.DEV, admin: true, inbound: true, owner: false },
  ];
  for (const cell of actorCells) {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = cell.mode;
    for (const source of [
      "api-key",
      "subscription",
      "remote-wallet",
    ] as const) {
      const model = source === "subscription" ? nativeModel : apiModel;
      const { user } = await createE2EUser(
        `meter-${crypto.randomUUID()}@example.invalid`,
      );
      if (cell.admin) {
        user.roles.push(UserPermissionRole.ADMIN);
        await db
          .insert(userRoles)
          .values({ userId: user.id, role: UserPermissionRole.ADMIN });
      }
      if (!cell.owner) {
        expect(
          (
            await CreditRepository.addUserCredits(
              user.id,
              100,
              "permanent",
              logger,
              creditsT,
            )
          ).success,
        ).toBe(true);
      }
      await wallet(user);
      if (cell.owner) {
        await db
          .update(creditWallets)
          .set({ freeCreditsRemaining: 0 })
          .where(eq(creditWallets.leadId, user.leadId));
      }
      const before = await wallet(user);
      if (cell.owner) {
        expect(before.total).toBe(0);
      } else {
        expect(before.total).toBeGreaterThan(0);
      }
      const runId = crypto.randomUUID();
      const threadId = crypto.randomUUID();
      const messageId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        userId: user.id,
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic metering",
      });
      await db.insert(chatMessages).values({
        id: messageId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        authorId: user.id,
        content: "synthetic",
        metadata: { finishReason: "stop" },
      });
      const executionLoad = cell.inbound
        ? "inbound-remote"
        : source === "remote-wallet"
          ? "outbound-remote"
          : "local";
      const admission = await CreditValidatorHandler.validateCredits({
        user,
        modelInfo: model,
        ipAddress: undefined,
        locale: defaultLocale,
        logger,
        t,
        executionLoad,
      });
      expect(admission.success).toBe(true);
      if (cell.owner) {
        expect(admission).toMatchObject({ data: { balance: 0, modelCost: 0 } });
      }
      if (source === "remote-wallet") {
        // The peer debits a separate synthetic account with the actual credit repository.
        const { user: peer } = await createE2EUser(
          `meter-peer-${crypto.randomUUID()}@example.invalid`,
        );
        expect(
          (
            await CreditRepository.addUserCredits(
              peer.id,
              100,
              "permanent",
              logger,
              creditsT,
            )
          ).success,
        ).toBe(true);
        const peerBefore = await wallet(peer);
        const remoteDebit = await CreditRepository.deductCreditsForModelUsage(
          peer,
          3,
          model.id,
          logger,
          creditsT,
          defaultLocale,
        );
        expect(remoteDebit.success).toBe(true);
        // Free credits go first, at the price from before the paid ramp.
        expect((await wallet(peer)).total).toBeCloseTo(
          peerBefore.total - 3 * getFreeTierCreditRatio(),
        );
        expect((await wallet(peer)).debits).toHaveLength(1);
        if (cell.owner) {
          const record = () =>
            recordOwnerRemoteUsage({
              user,
              runId,
              threadId,
              messageId,
              model,
              instanceId: "fixture-peer",
              remoteCredits: 3,
              listValueUsd: 0.02,
              logger,
              failureMessage: t("route.errors.creditValidationFailed"),
            });
          expect((await record()).success).toBe(true);
          expect((await record()).success).toBe(true);
        } else {
          expect(
            await settleInferenceRelay({
              user,
              executionLoad,
              model: model.id,
              providerCredits: 3,
              listedCost: 2,
              deliveredOutput: true,
              instanceId: "fixture-peer",
              logger,
              locale: defaultLocale,
            }),
          ).toBeGreaterThan(0);
        }
      } else {
        const context = rootlessToolExecutionContext();
        context.streamRunId = runId;
        context.threadId = threadId;
        context.relayReceiver = cell.inbound;
        bindOwnerUsageRun({ context, user, model, load: executionLoad });
        const meter = new NativeRunMeter(model);
        meter.observe({
          type: "usage",
          scope: "request",
          usage: {
            inputTokens: 1000,
            outputTokens: 100,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
          },
        });
        context.ownerUsageRun?.bindNativeMeter(() => meter.reading());
        const writer = new MessageDbWriter(
          false,
          logger,
          creditsT,
          defaultLocale,
          createMessagesEmitter(logger, user, {
            threadId,
            rootFolderId: DefaultFolderId.PRIVATE,
          }),
          () => undefined,
          context,
        );
        writer.lastAssistantMessageId = messageId;
        if (!cell.owner) {
          const hold = await CreditRepository.reserveModelRequest(
            {
              user,
              apiProvider: undefined,
              model: model.id,
              desired: 3,
              minimum: 3,
            },
            logger,
            creditsT,
            defaultLocale,
          );
          expect(hold.success && Boolean(hold.data.holdId)).toBe(true);
          if (hold.success && hold.data.holdId) {
            writer.creditHoldIds.push(hold.data.holdId);
          }
        }
        const charge = () =>
          writer.deductAndEmitCredits({
            user,
            type: "model",
            model: model.id,
            feature: model.id,
            apiProvider: model.apiProvider,
            amount: 3,
            settlesTurnHolds: true,
            upstreamCost: {
              billingBasis: "upstream_cost",
              upstreamCostUsd: 0.02,
              fallbackCostUsd: 0,
              upstreamProvider: "fixture",
            },
            turnBudget: {
              startingCredits: before.total,
              settlement: "ended-early",
              trackedModelSteps: 1,
              totalInputTokens: 1000,
              totalOutputTokens: 100,
              lastStepOutputTokenLimit: null,
            },
          });
        await charge();
        if (cell.owner) {
          await charge();
        }
        expect(writer.billingFailed).toBe(false);
        expect(writer.totalCreditsDeducted).toBe(cell.owner ? 0 : 3);
        const settledHold = await CreditRepository.reserveModelRequest(
          { user, apiProvider: undefined, desired: 0, minimum: 0 },
          logger,
          creditsT,
          defaultLocale,
        );
        expect(settledHold.success ? settledHold.data.reserved : null).toBe(0);
      }
      const [message] = await db
        .select({ metadata: chatMessages.metadata })
        .from(chatMessages)
        .where(eq(chatMessages.id, messageId));
      const rows = await db
        .select()
        .from(agentUsageLedger)
        .where(eq(agentUsageLedger.runId, runId));
      const after = await wallet(user);
      expect(message?.metadata?.finishReason).toBe("stop");
      if (cell.owner) {
        expect(after).toEqual({ total: 0, debits: [] });
        expect(rows).toHaveLength(1);
        const row = rows[0];
        expect(row?.entry.source.kind).toBe(source);
        expect(row?.entry.cashCost.basis).toBe(
          source === "api-key"
            ? "reported"
            : source === "subscription"
              ? "subscription"
              : "remote-wallet",
        );
        expect(row?.entry.listValue).toMatchObject({
          basis: "listed-tariff",
          usd: expect.any(Number),
        });
        expect(row?.listValueUsd).toBeGreaterThan(0);
        expect(message?.metadata?.usageMeter).toEqual(
          row ? { [row.id]: row.entry } : {},
        );
        if (row) {
          expect(
            await AgentUsageMeterRepository.spendInWindow({
              source: row.source,
              actorId: user.id,
              from: new Date(0),
              to: new Date(Date.now() + 1_000),
            }),
          ).toMatchObject({ runs: 1, listValueUsd: row.listValueUsd });
        }
        if (source === "subscription") {
          const nestedContext = rootlessToolExecutionContext();
          nestedContext.streamRunId = runId;
          nestedContext.threadId = threadId;
          nestedContext.aiMessageId = messageId;
          nestedContext.callerToolCallId = "fixture-tool-call";
          bindOwnerUsageRun({
            context: nestedContext,
            user,
            model,
            load: "local",
          });
          const meter = getOwnerNestedMeter(user, nestedContext);
          expect(meter).not.toBeNull();
          if (meter) {
            const settle = () =>
              settleOwnerNestedUsage({
                meter,
                feature: "synthetic-tool",
                amount: 2,
                provider: TOOL_COST_PROVIDERS.BRAVE.apiProvider,
                logger,
                failureMessage: t("route.errors.creditValidationFailed"),
              });
            const settlements = await Promise.all([settle(), settle()]);
            expect(settlements.every((result) => result.success)).toBe(true);
            const charges = await db
              .select()
              .from(agentUsageLedger)
              .where(eq(agentUsageLedger.runId, runId));
            expect(charges).toHaveLength(2);
            const nested = charges.find(
              (charge) =>
                charge.chargeKey === "tool:fixture-tool-call:synthetic-tool",
            );
            expect(nested?.entry.settlement).toBe("nested");
            expect(nested?.entry.cashCost.basis).toBe("estimated");
            const [parent] = await db
              .select({ metadata: chatMessages.metadata })
              .from(chatMessages)
              .where(eq(chatMessages.id, messageId));
            expect(
              Object.values(parent?.metadata?.usageMeter ?? {}),
            ).toHaveLength(2);
            expect(await wallet(user)).toEqual({ total: 0, debits: [] });
          }
        }
      } else {
        expect(after.total).toBeLessThan(before.total);
        expect(after.total).toBeGreaterThan(0);
        expect(after.debits.some((debit) => Math.abs(debit.amount) > 0)).toBe(
          true,
        );
        expect(rows).toHaveLength(0);
        expect(message?.metadata?.usageMeter).toBeUndefined();
      }
    }
  }
}, 90_000);

it("bounds the native model's live list value independently of the wallet", async () => {
  const { NativeRunMeter } =
    await import("../ai-stream/repository/core/native-run-meter");
  const meter = new NativeRunMeter(nativeModel);
  const stop = mock(() => undefined);
  meter.enforceListValueLimit(0.01, stop);
  expect(meter.budgetUsd()).toBe(0.01);
  expect(meter.signal.aborted).toBe(false);
  meter.observe({
    type: "usage",
    scope: "request",
    usage: {
      inputTokens: 100_000,
      outputTokens: 1000,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    },
  });
  expect(meter.signal.aborted).toBe(true);
  expect(stop).toHaveBeenCalledTimes(1);
  expect(meter.reading().usd).toBeGreaterThan(0.01);
});

it("meters shared feature, speech, and model settlement for a hosted admin", async () => {
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const { CreditRepository } = await import("@/credits/repository");
  const { CreditFeature } = await import("@/credits/enum");
  const { CreditUsageChannel } = await import("@/credits/usage-channel");
  const { runWithCreditUsageChannel } =
    await import("@/credits/usage-channel-context");
  const account = await createE2EUser(
    `shared-meter-${crypto.randomUUID()}@example.invalid`,
  );
  const { user } = account;
  user.roles.push(UserPermissionRole.ADMIN);
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  const provider = ApiProvider.NANO_GPT;
  const receipt = {
    upstreamCostUsd: 0.02,
    fallbackCostUsd: 0,
    upstreamProvider: null,
    billingBasis: "upstream_cost" as const,
  };
  const attribution = {
    modelId: ChatModelId.KIMI_K3,
    apiProvider: provider,
    providerJobId: "standalone-receipt",
  };
  try {
    const before = await wallet(user);
    for (const result of [
      await CreditRepository.deductCreditsForFeature(
        user,
        3,
        CreditFeature.MEMORY_WRITE,
        logger,
        creditsT,
        defaultLocale,
        attribution,
        receipt,
      ),
      await CreditRepository.deductCreditsForTTS(
        user,
        3,
        logger,
        defaultLocale,
        creditsT,
        attribution,
        receipt,
      ),
      await CreditRepository.deductCreditsForSTT(
        user,
        3,
        logger,
        creditsT,
        defaultLocale,
        attribution,
        receipt,
      ),
      await CreditRepository.deductCreditsForModelUsage(
        user,
        3,
        ChatModelId.KIMI_K3,
        logger,
        creditsT,
        defaultLocale,
        receipt,
        provider,
      ),
    ]) {
      expect(result.success).toBe(true);
    }
    expect(await wallet(user)).toEqual(before);
    const rows = await db
      .select()
      .from(agentUsageLedger)
      .where(eq(agentUsageLedger.actorId, user.id));
    expect(rows.map((row) => row.feature).sort()).toEqual(
      [
        CreditFeature.MEMORY_WRITE,
        CreditFeature.TEXT_TO_SPEECH,
        CreditFeature.SPEECH_TO_TEXT,
        ChatModelId.KIMI_K3,
      ].sort(),
    );
    for (const row of rows) {
      expect(row).toMatchObject({
        source: `api-key:${provider}`,
        reportedCostUsd: receipt.upstreamCostUsd,
        listValueUsd: 3 * CREDIT_VALUE_USD,
        remoteCredits: null,
      });
    }
    const remote = await runWithCreditUsageChannel(
      {
        channel: CreditUsageChannel.REMOTE,
        remoteConnectionId: crypto.randomUUID(),
        remoteInstanceLabel: "test-peer",
      },
      () =>
        CreditRepository.deductCreditsForModelUsage(
          user,
          3,
          ChatModelId.KIMI_K3,
          logger,
          creditsT,
          defaultLocale,
          receipt,
          provider,
        ),
    );
    expect(remote.success).toBe(true);
    expect((await wallet(user)).debits).toHaveLength(1);
    expect(
      await db
        .select()
        .from(agentUsageLedger)
        .where(eq(agentUsageLedger.actorId, user.id)),
    ).toHaveLength(4);
  } finally {
    await db
      .delete(agentUsageLedger)
      .where(eq(agentUsageLedger.actorId, user.id));
  }
});

it("runs a priced nested endpoint through the generic handler for local owners in agent and hosted modes", async () => {
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const { CreditRepository } = await import("@/credits/repository");
  const { runEndpoint } =
    await import("next-vibe/execute-tool/repository/run-endpoint");
  const { Platform } = await import("next-vibe/platforms/platforms");
  const { bindOwnerUsageRun } = await import("./stream-meter");
  const { FetchUrlContentRepository } =
    await import("../tools/fetch-url-content/repository");
  const definition = (await import("../tools/fetch-url-content/definition")).default
    .GET;
  const { tools } = await import("../tools/fetch-url-content/route");
  const { success } = await import("next-vibe/core/route/response.schema");
  const { spyOn } = await import("bun:test");
  const fetch = spyOn(FetchUrlContentRepository, "fetchUrl").mockResolvedValue(
    success(definition.examples.responses.default),
  );
  try {
    for (const mode of [VibeMode.AGENT, VibeMode.CLOUD]) {
      coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
      const { user } = await createE2EUser(
        `tool-meter-${crypto.randomUUID()}@example.invalid`,
      );
      user.roles.push(UserPermissionRole.ADMIN);
      const threadId = crypto.randomUUID();
      const messageId = crypto.randomUUID();
      const runId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        userId: user.id,
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic nested charge",
      });
      await db.insert(chatMessages).values({
        id: messageId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        authorId: user.id,
        content: "synthetic",
      });
      if (mode === VibeMode.CLOUD) {
        expect(
          (
            await CreditRepository.addUserCredits(
              user.id,
              100,
              "permanent",
              logger,
              creditsT,
            )
          ).success,
        ).toBe(true);
      } else {
        await wallet(user);
        await db
          .update(creditWallets)
          .set({ freeCreditsRemaining: 0 })
          .where(eq(creditWallets.leadId, user.leadId));
      }
      const before = await wallet(user);
      const context = rootlessToolExecutionContext();
      context.streamRunId = runId;
      context.threadId = threadId;
      context.aiMessageId = messageId;
      context.callerToolCallId = "synthetic-nested-call";
      bindOwnerUsageRun({ context, user, model: nativeModel, load: "local" });
      const result = await runEndpoint({
        definition,
        handler: tools.GET,
        user,
        logger,
        locale: defaultLocale,
        platform: Platform.CLI,
        toolExecutionContext: context,
        input: { url: "https://example.invalid/synthetic" },
      });
      expect(result).toMatchObject({ success: true });
      const after = await wallet(user);
      const rows = await db
        .select()
        .from(agentUsageLedger)
        .where(eq(agentUsageLedger.runId, runId));
      expect(after).toEqual(before);
      expect(rows).toHaveLength(1);
      expect(rows[0]?.entry).toMatchObject({
        settlement: "nested",
        cashCost: { basis: "estimated" },
      });
      const [message] = await db
        .select({ metadata: chatMessages.metadata })
        .from(chatMessages)
        .where(eq(chatMessages.id, messageId));
      expect(Object.values(message?.metadata?.usageMeter ?? {})).toEqual(
        rows.map((row) => row.entry),
      );
    }
    expect(fetch).toHaveBeenCalledTimes(2);
  } finally {
    fetch.mockRestore();
  }
});

it(
  "reconciles a replayed inference relay receipt to the owner ledger and leaves the debit on the peer",
  () =>
    withOfflineStreamReplay(async () => {
      coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.DEV;
      const { createE2EUser } = await import("../chat/testing/e2e-seed");
      const { CreditRepository } = await import("@/credits/repository");
      const { ExecuteToolRouting } =
        await import("next-vibe/remote-connection/routing");
      const { meteredPeerReply } = await import("./settlement.fixture");
      const { seedFixtureThread } =
        await import("../ai-stream/testing/fixture-seed");
      const { fixtures } = await import("../ai-stream/testing/fixtures.db");
      const { instanceIdentities, remoteConnections, SyncScopeSchema } =
        await import("next-vibe/remote-connection/db");
      const { RemoteEventBridgeRepository } =
        await import("next-vibe/realtime/remote-event-bridge/repository");
      const owner = (
        await createE2EUser(
          `relay-owner-${crypto.randomUUID()}@example.invalid`,
        )
      ).user;
      const peer = (
        await createE2EUser(`relay-peer-${crypto.randomUUID()}@example.invalid`)
      ).user;
      owner.roles.push(UserPermissionRole.ADMIN);
      peer.roles.push(UserPermissionRole.ADMIN);
      await db.insert(userRoles).values([
        { userId: owner.id, role: UserPermissionRole.ADMIN },
        { userId: peer.id, role: UserPermissionRole.ADMIN },
      ]);
      await wallet(owner);
      await wallet(peer);
      await db
        .update(creditWallets)
        .set({ freeCreditsRemaining: 0 })
        .where(
          or(
            eq(creditWallets.leadId, owner.leadId),
            eq(creditWallets.leadId, peer.leadId),
          ),
        );
      expect(
        (
          await CreditRepository.addUserCredits(
            peer.id,
            100,
            "permanent",
            logger,
            creditsT,
          )
        ).success,
      ).toBe(true);
      expect(await wallet(owner)).toEqual({ total: 0, debits: [] });
      const remoteBefore = await wallet(peer);
      expect(remoteBefore).toEqual({ total: 100, debits: [] });
      const threadId = crypto.randomUUID();
      const instanceId = "synthetic-meter-peer";
      const ownerInstance = "synthetic-meter-owner";
      await db.insert(instanceIdentities).values([
        { userId: owner.id, instanceId: ownerInstance },
        { userId: peer.id, instanceId },
      ]);
      await db.insert(remoteConnections).values({
        userId: peer.id,
        instanceId: ownerInstance,
        remoteUrl: "https://example.invalid",
        token: "synthetic",
        leadId: owner.leadId,
        syncScope: SyncScopeSchema.parse({}),
      });
      await db.insert(chatThreads).values({
        id: threadId,
        userId: owner.id,
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic relay",
      });
      await seedFixtureThread(threadId, apiRecording, false);
      await db
        .update(fixtures)
        .set({ counter: 1 })
        .where(eq(fixtures.threadId, threadId));
      const target = spyOn(
        ExecuteToolRouting,
        "resolveTarget",
      ).mockResolvedValue(null);
      const inference = spyOn(
        ExecuteToolRouting,
        "resolveInferenceProvider",
      ).mockResolvedValue({
        instanceId,
        remoteUrl: "https://example.invalid",
        token: "synthetic",
        leadId: peer.leadId,
        transportMode: "direct-http",
        remoteTransportMode: null,
        useRemoteContext: true,
        isReverseEntry: false,
      });
      const sync = await import("../chat/threads/sync-provider");
      const push = spyOn(sync, "pushThreadSync").mockResolvedValue(undefined);
      const prompt = spyOn(
        await import("../ai-stream/system-prompt/builder"),
        "buildSystemPrompt",
      ).mockResolvedValue({
        systemPrompt: "Synthetic metering fixture",
        trailingSystemMessage: "",
      });
      const connector = await import("next-vibe/realtime/server/connector");
      const syncConnection = spyOn(
        connector,
        "syncConnectionNow",
      ).mockResolvedValue(undefined);
      const bridge = spyOn(
        RemoteEventBridgeRepository,
        "pushRemoteEvent",
      ).mockResolvedValue(undefined);
      const remote = {
        ...(await import("next-vibe/execute-tool/repository/run-endpoint-remote")),
      };
      const model = ChatModelId.KIMI_K3;
      const debit = upstreamCostToCredits(
        apiRecordedUsd,
        ApiProvider.OPENROUTER,
      );
      const deliver = mock(meteredPeerReply({ peer, owner, threadId }));
      void mock.module(
        "next-vibe/execute-tool/repository/run-endpoint-remote",
        () => ({ ...remote, runEndpointRemote: deliver }),
      );
      try {
        const response = await sendTestRequest({
          endpoint: stream.POST,
          data: stream.POST.requestSchema.parse({
            ...stream.POST.examples.requests.default,
            operation: "send",
            content: "Say pong.",
            model,
            skill: NO_SKILL_ID,
            favoriteConfig: null,
            threadId,
            userMessageId: crypto.randomUUID(),
            parentMessageId: null,
            rootFolderId: DefaultFolderId.PRIVATE,
            executionContext: { mode: "local" },
          }),
          user: owner,
          toolExecutionContext: makeHeadlessContext(undefined, threadId, "UTC"),
        });
        expect(response).toMatchObject({
          success: true,
          data: {
            messageId: expect.any(String),
            responseThreadId: threadId,
          },
        });
        expect(deliver).toHaveBeenCalledTimes(1);
        const [played] = await db
          .select()
          .from(fixtures)
          .where(eq(fixtures.threadId, threadId));
        expect(played?.counter).toBe(2);
        expect(await wallet(owner)).toEqual({ total: 0, debits: [] });
        const remoteAfter = await wallet(peer);
        expect(remoteAfter.total).toBeCloseTo(remoteBefore.total - debit, 6);
        expect(remoteAfter.debits).toEqual([
          { amount: expect.closeTo(-debit, 6) },
        ]);
        await expectPackDebit({
          payer: peer,
          startingCredits: remoteBefore.total,
          credits: debit,
          model,
          provider: ApiProvider.OPENROUTER,
          reportedUsd: apiRecordedUsd,
        });
        const rows = await db
          .select()
          .from(agentUsageLedger)
          .where(eq(agentUsageLedger.threadId, threadId));
        expect(rows).toHaveLength(1);
        expect(rows[0]?.actorId).toBe(owner.id);
        expect(rows[0]?.reportedCostUsd).toBe(debit * CREDIT_VALUE_USD);
        expect(rows[0]?.remoteCredits).toBe(debit);
        expect(rows[0]?.listValueUsd).toBeGreaterThan(0);
        expect(rows[0]?.entry).toMatchObject({
          source: { kind: "remote-wallet", instanceId },
          cashCost: { basis: "remote-wallet", credits: debit },
          listValue: { basis: "estimated-usage", usd: expect.any(Number) },
          evidence: { quotaShare: null },
        });
        const [message] = await db
          .select()
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              eq(chatMessages.role, ChatMessageRole.ASSISTANT),
            ),
          );
        expect(message?.content?.trimEnd()).toMatch(/pong$/);
        expect(rows[0]?.messageId).toBe(message?.id);
        expect(Object.values(message?.metadata?.usageMeter ?? {})).toEqual(
          rows.map((row) => row.entry),
        );
      } finally {
        target.mockRestore();
        inference.mockRestore();
        push.mockRestore();
        prompt.mockRestore();
        syncConnection.mockRestore();
        bridge.mockRestore();
        void mock.module(
          "next-vibe/execute-tool/repository/run-endpoint-remote",
          () => remote,
        );
      }
    }),
  30_000,
);

it("carries authenticated HTTP dispatch provenance through the stream adapter", async () => {
  const { BEARER_LEAD_ID_SEPARATOR } = await import("@/env/constants");
  const { withDirectDispatchContext } =
    await import("next-vibe/execute-tool/repository/transport/direct-context");
  const { runEndpoint } =
    await import("next-vibe/execute-tool/repository/run-endpoint");
  const { Platform } = await import("next-vibe/platforms/platforms");
  const { success } = await import("next-vibe/core/route/response.schema");
  const { spyOn } = await import("bun:test");
  const { AiStreamRepository } = await import("../ai-stream/repository");
  const definition = (await import("../ai-stream/stream/definition")).default
    .POST;
  const { POST, tools } = await import("../ai-stream/stream/route");
  const { NextRequest } = await import("next-vibe/ui/lib/request");
  const { createTestSessionToken } =
    await import("next-vibe/tooling/testing/e2e/auth");
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const user = (
    await createE2EUser(`http-meter-${crypto.randomUUID()}@example.invalid`)
  ).user;
  user.roles.push(UserPermissionRole.ADMIN);
  await db
    .insert(userRoles)
    .values({ userId: user.id, role: UserPermissionRole.ADMIN });
  const { remoteConnections, SyncScopeSchema } =
    await import("next-vibe/remote-connection/db");
  const { REMOTE_ORIGIN_INSTANCE_HEADER } =
    await import("next-vibe/execute-tool/constants");
  const peer = "owner-meter-fixture";
  await db.insert(remoteConnections).values({
    userId: user.id,
    instanceId: peer,
    remoteUrl: "https://example.invalid",
    token: "synthetic",
    leadId: user.leadId,
    isActive: true,
    isReverseEntry: false,
    syncScope: SyncScopeSchema.parse({}),
  });
  const otherPeer = "separately-owned-fixture";
  const other = (
    await createE2EUser(`http-peer-${crypto.randomUUID()}@example.invalid`)
  ).user;
  await db.insert(remoteConnections).values({
    userId: other.id,
    instanceId: otherPeer,
    remoteUrl: "https://other.example.invalid",
    token: "synthetic",
    leadId: other.leadId,
    isActive: true,
    isReverseEntry: false,
    syncScope: SyncScopeSchema.parse({}),
  });
  const localContext = rootlessToolExecutionContext();
  const remoteContext = await withDirectDispatchContext(
    localContext,
    new Headers({
      authorization: `Bearer synthetic${BEARER_LEAD_ID_SEPARATOR}${user.leadId}`,
    }),
    user,
    logger,
  );
  expect(remoteContext.remoteHttpDispatch).toBe(true);
  const loads: boolean[] = [];
  const stream = spyOn(AiStreamRepository, "createAiStream").mockImplementation(
    async (params) => {
      loads.push(Boolean(params.inboundRemoteLoad));
      const messageId = crypto.randomUUID();
      return success({
        success: true,
        messageId,
        responseThreadId: crypto.randomUUID(),
        lastAiMessageId: messageId,
        lastAiMessageContent: "synthetic",
        pinnedToolCount: 0,
      });
    },
  );
  try {
    const input = {
      ...definition.examples.requests.default,
      inboundRemoteLoad: false,
    };
    for (const context of [localContext, remoteContext]) {
      const result = await runEndpoint({
        definition,
        handler: tools.POST,
        user,
        logger,
        locale: defaultLocale,
        platform: Platform.NEXT_API,
        toolExecutionContext: context,
        input: { ...input, userMessageId: crypto.randomUUID() },
      });
      expect(result).toMatchObject({ success: true });
    }
    const token = await createTestSessionToken(user);
    expect(token.success).toBe(true);
    if (token.success) {
      const mobileBearer = `${token.data}${BEARER_LEAD_ID_SEPARATOR}${user.leadId}`;
      const sent = crypto.randomUUID();
      for (const requestCase of [
        { bearer: token.data, status: 200, id: sent },
        { bearer: mobileBearer, status: 200 },
        { bearer: mobileBearer, origin: peer, status: 200 },
        { bearer: mobileBearer, origin: "absent-fixture", status: 403 },
        // A message that was answered before: still no answer for this caller.
        {
          bearer: mobileBearer,
          origin: "absent-fixture",
          status: 403,
          id: sent,
        },
        { bearer: mobileBearer, origin: otherPeer, status: 403 },
        { bearer: token.data, origin: peer, status: 403 },
      ]) {
        const request = new NextRequest(
          "http://localhost:3000/api/en-US/vibe/agent/ai-stream/stream",
          {
            method: "POST",
            headers: {
              authorization: `Bearer ${requestCase.bearer}`,
              ...(requestCase.origin
                ? { [REMOTE_ORIGIN_INSTANCE_HEADER]: requestCase.origin }
                : {}),
              "content-type": "application/json",
            },
            body: JSON.stringify({
              ...definition.examples.requests.default,
              userMessageId: requestCase.id ?? crypto.randomUUID(),
            }),
          },
        );
        const result = await POST(request, {
          params: Promise.resolve({ locale: defaultLocale }),
        });
        expect(result.status).toBe(requestCase.status);
      }
    }
    expect(loads).toEqual([false, true, false, false, true]);
  } finally {
    stream.mockRestore();
  }
});

it("reports source actuals through the owner-only summary endpoint", async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const { runEndpoint } =
    await import("next-vibe/execute-tool/repository/run-endpoint");
  const { Platform } = await import("next-vibe/platforms/platforms");
  const { AgentUsageMeterRepository } = await import("./repository");
  const definition = (await import("./summary/definition")).default.GET;
  const { tools } = await import("./summary/route");
  const user = (
    await createE2EUser(`summary-meter-${crypto.randomUUID()}@example.invalid`)
  ).user;
  user.roles.push(UserPermissionRole.ADMIN);
  const source = { kind: "api-key", provider: "synthetic" } as const;
  const runId = crypto.randomUUID();
  const measurement = measureLocalUsage({
    source,
    provider: source.provider,
    providerModel: "synthetic",
    listValue: { basis: "listed-tariff", usd: 0.05 },
    upstreamCost: {
      billingBasis: "mixed",
      upstreamProvider: null,
      upstreamCostUsd: 0.08,
      fallbackCostUsd: 0.02,
    },
    settlement: "ended-early",
  });
  await AgentUsageMeterRepository.record({
    runId,
    chargeKey: "turn",
    actorId: user.id,
    threadId: null,
    messageId: null,
    feature: "synthetic",
    modelId: "synthetic",
    measurement,
  });
  // The summary's end bound is exclusive and uses JS millisecond precision.
  // Keep the fixture inside the window even if insertion and read share a tick.
  await db
    .update(agentUsageLedger)
    .set({ createdAt: new Date(Date.now() - 1_000) })
    .where(eq(agentUsageLedger.runId, runId));
  const endpoint = (context: ReturnType<typeof rootlessToolExecutionContext>) =>
    runEndpoint({
      definition,
      handler: tools.GET,
      user,
      logger,
      locale: defaultLocale,
      platform: Platform.CLI,
      toolExecutionContext: context,
    });
  expect(await endpoint(rootlessToolExecutionContext())).toMatchObject({
    success: true,
    data: {
      sources: [
        {
          source: "api-key:synthetic",
          runs: 1,
          reportedUsd: 0.08,
          estimatedUsd: 0.02,
          listValueUsd: 0.05,
          remoteWalletUsd: null,
          missingCashCosts: 0,
          missingListValues: 0,
        },
      ],
    },
  });
  expect(
    await endpoint({
      ...rootlessToolExecutionContext(),
      remoteHttpDispatch: true,
    }),
  ).toMatchObject({ success: false });
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  expect(await endpoint(rootlessToolExecutionContext())).toMatchObject({
    success: true,
  });
});
