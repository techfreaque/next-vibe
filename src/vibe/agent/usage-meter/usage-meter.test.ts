import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { and, eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { VibeMode } from "next-vibe/env/env-util";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { TOOL_COST_PROVIDERS } from "@/credits/tool-cost-providers";

import {
  ChatModelId,
  chatModelOptionsPool,
  getChatModelById,
} from "../ai-stream/models";
import { scopedTranslation as streamTranslation } from "../ai-stream/stream/i18n";
import { chatMessages, chatThreads } from "../chat/db";
import { ChatMessageRole } from "../chat/enum";
import { ApiProvider } from "../models/models";
import { agentUsageLedger } from "./db";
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

beforeAll(async () => {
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
    { mode: VibeMode.CLOUD, admin: true, inbound: false, owner: false },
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
        expect((await wallet(peer)).total).toBeCloseTo(peerBefore.total - 3);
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
            { user, model: model.id, desired: 3, minimum: 3 },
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
          { user, desired: 0, minimum: 0 },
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

it("runs a priced nested endpoint through the generic handler for owners and hosted admins", async () => {
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const { CreditRepository } = await import("@/credits/repository");
  const { runEndpoint } =
    await import("next-vibe/execute-tool/repository/run-endpoint");
  const { Platform } = await import("next-vibe/platforms/platforms");
  const { bindOwnerUsageRun } = await import("./stream-meter");
  const { FetchUrlContentRepository } =
    await import("../fetch-url-content/repository");
  const definition = (await import("../fetch-url-content/definition")).default
    .GET;
  const { tools } = await import("../fetch-url-content/route");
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
      if (mode === VibeMode.AGENT) {
        expect(after).toEqual({ total: 0, debits: [] });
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
      } else {
        expect(after.total).toBeLessThan(before.total);
        expect(after.debits).toHaveLength(1);
        expect(rows).toHaveLength(0);
      }
    }
    expect(fetch).toHaveBeenCalledTimes(2);
  } finally {
    fetch.mockRestore();
  }
});

it("reconciles an inference relay receipt to the owner ledger and leaves the debit on the peer", async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.DEV;
  const { createE2EUser } = await import("../chat/testing/e2e-seed");
  const { CreditRepository } = await import("@/credits/repository");
  const { ExecuteToolRouting } =
    await import("next-vibe/remote-connection/routing");
  const { spyOn } = await import("bun:test");
  const { meteredPeerReply } = await import("./settlement.fixture");
  const definition = (await import("../ai-stream/stream/definition")).default
    .POST;
  const owner = (
    await createE2EUser(`relay-owner-${crypto.randomUUID()}@example.invalid`)
  ).user;
  const peer = (
    await createE2EUser(`relay-peer-${crypto.randomUUID()}@example.invalid`)
  ).user;
  owner.roles.push(UserPermissionRole.ADMIN);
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
  await wallet(owner);
  await db
    .update(creditWallets)
    .set({ freeCreditsRemaining: 0 })
    .where(eq(creditWallets.leadId, owner.leadId));
  const remoteBefore = await wallet(peer);
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const instanceId = "synthetic-meter-peer";
  await db.insert(chatThreads).values({
    id: threadId,
    userId: owner.id,
    rootFolderId: DefaultFolderId.PRIVATE,
    title: "Synthetic relay",
  });
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.ASSISTANT,
    authorId: owner.id,
    content: "Synthetic remote result",
  });
  const target = spyOn(ExecuteToolRouting, "resolveTarget").mockResolvedValue(
    null,
  );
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
  const remote = {
    ...(await import("next-vibe/execute-tool/repository/run-endpoint-remote")),
  };
  const model = ChatModelId.KIMI_K3;
  const deliver = mock(
    meteredPeerReply({ peer, model, logger, threadId, messageId }),
  );
  void mock.module(
    "next-vibe/execute-tool/repository/run-endpoint-remote",
    () => ({ ...remote, runEndpointRemote: deliver }),
  );
  const { runRelayBranch } =
    await import("../ai-stream/repository/relay/caller");
  try {
    const input = definition.requestSchema.safeParse({
      ...definition.examples.requests.default,
      content: "Synthetic metering",
      model,
      threadId,
      userMessageId: crypto.randomUUID(),
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    expect(input.success).toBe(true);
    if (!input.success) {
      return;
    }
    const response = await runRelayBranch({
      data: input.data,
      locale: defaultLocale,
      logger,
      user: owner,
      userId: owner.id,
      leadId: owner.leadId,
      ipAddress: undefined,
      headless: true,
      turnStepLimit: 2,
      turnCreditLimit: 10,
      aiStreamT: t,
      subAgentDepth: 0,
      availableToolsOverride: [],
    });
    expect(response).toMatchObject({
      success: true,
      data: { lastAiMessageId: messageId, totalCreditsDeducted: 0 },
    });
    expect(deliver).toHaveBeenCalledTimes(1);
    expect(await wallet(owner)).toEqual({ total: 0, debits: [] });
    expect((await wallet(peer)).total).toBeCloseTo(remoteBefore.total - 3);
    expect((await wallet(peer)).debits).toHaveLength(1);
    const rows = await db
      .select()
      .from(agentUsageLedger)
      .where(eq(agentUsageLedger.runId, messageId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.entry).toMatchObject({
      source: { kind: "remote-wallet", instanceId },
      cashCost: { basis: "remote-wallet", credits: 3 },
    });
    const [message] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    expect(Object.values(message?.metadata?.usageMeter ?? {})).toEqual(
      rows.map((row) => row.entry),
    );
  } finally {
    target.mockRestore();
    inference.mockRestore();
    push.mockRestore();
    prompt.mockRestore();
    syncConnection.mockRestore();
    void mock.module(
      "next-vibe/execute-tool/repository/run-endpoint-remote",
      () => remote,
    );
  }
});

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
  const { remoteConnections, SyncScopeSchema } = await import("next-vibe/remote-connection/db");
  const { REMOTE_ORIGIN_INSTANCE_HEADER } = await import("next-vibe/execute-tool/constants");
  const peer = "owner-meter-fixture";
  await db.insert(remoteConnections).values({
    userId:user.id, instanceId:peer, remoteUrl:"https://example.invalid", token:"synthetic",
    leadId:user.leadId, isActive:true, isReverseEntry:false, syncScope:SyncScopeSchema.parse({}),
  });
  const otherPeer = "separately-owned-fixture";
  const other = (await createE2EUser(`http-peer-${crypto.randomUUID()}@example.invalid`)).user;
  await db.insert(remoteConnections).values({
    userId:other.id, instanceId:otherPeer, remoteUrl:"https://other.example.invalid", token:"synthetic",
    leadId:other.leadId, isActive:true, isReverseEntry:false, syncScope:SyncScopeSchema.parse({}),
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
        input,
      });
      expect(result).toMatchObject({ success: true });
    }
    const token = await createTestSessionToken(user);
    expect(token.success).toBe(true);
    if (token.success) {
      const mobileBearer = `${token.data}${BEARER_LEAD_ID_SEPARATOR}${user.leadId}`;
      for (const requestCase of [
        { bearer:token.data, status:200 },
        { bearer:mobileBearer, status:200 },
        { bearer:mobileBearer, origin:peer, status:200 },
        { bearer:mobileBearer, origin:"absent-fixture", status:403 },
        { bearer:mobileBearer, origin:otherPeer, status:403 },
        { bearer:token.data, origin:peer, status:403 },
      ]) {
        const request = new NextRequest(
          "http://localhost:3000/api/en-US/vibe/agent/ai-stream/stream",
          {
            method: "POST",
            headers: {
              authorization: `Bearer ${requestCase.bearer}`,
              ...(requestCase.origin ? {[REMOTE_ORIGIN_INSTANCE_HEADER]:requestCase.origin} : {}),
              "content-type": "application/json",
            },
            body: JSON.stringify(definition.examples.requests.default),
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
    success: false,
  });
});
