/**
 * A turn's billing receipt (usage channel + owner usage meter) reaches only
 * the owner reading their own non-shared thread, on every read path and on
 * the live channel. The channel label shows only when it adds information.
 *
 * Real DB for the read-path case; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { buildUserWsChannel, buildWsChannel } from "next-vibe/realtime/core/channel";
import {
  clearLocalBroadcast,
  getLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { eq } from "drizzle-orm";

import { CreditUsageChannel } from "@/credits/usage-channel";

import type { UsageMeterMetadata } from "../../../../usage-meter/schema";
import { type ChatMessage, chatMessages } from "../../../db";
import { ChatMessageRole } from "../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  promotePublicChatTestAdmin,
  seedFolder,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../../../testing/e2e-seed";
import definitions from "./definition";
import { createMessagesEmitter } from "./emitter";
import { toolCallForReaders, wireToolCallForReaders } from "./tool-calls-for-readers";
import {
  canSeeTurnBilling,
  informativeUsageChannel,
  redactMessageForViewer,
  showsOwnerMetering,
  showsTurnCost,
  projectPrivateTurnData,
  stripPrivateMetadataFromWire,
  usageViewSurface,
} from "./usage-visibility";

const meterId = "0b5c1a52-58a6-4d7e-9a4c-6d2a8f1e0c11";
const usageMeter: UsageMeterMetadata = {
  [meterId]: {
    id: meterId,
    source: { kind: "api-key", provider: "uncensored-ai" },
    cashCost: { basis: "reported", usd: 0.05 },
    listValue: { basis: "listed-tariff", usd: 0.05 },
    settlement: "completed-turn",
    evidence: {
      provider: "uncensored-ai",
      providerModel: null,
      upstreamProvider: null,
      requestCount: 1,
      providerRequestIds: [],
      attempts: [],
      nativeReportedUsd: null,
      quotaShare: null,
    },
  },
};

const owner: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};
const reader: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};
const guest: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [],
};

function assistantRow(): ChatMessage {
  const now = new Date();
  return {
    id: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    role: ChatMessageRole.ASSISTANT,
    content: "An answer",
    parentId: null,
    sequenceId: null,
    authorId: owner.id,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {
      promptTokens: 100,
      completionTokens: 20,
      usageChannel: CreditUsageChannel.API,
      usageMeter,
    },
    upvotes: 0,
    downvotes: 0,
    createdAt: now,
    updatedAt: now,
  };
}

const ownerId = owner.id;

it("shows the receipt to the owner of a private thread only", () => {
  const privateThread = { rootFolderId: DefaultFolderId.PRIVATE, userId: ownerId };
  const publicThread = { rootFolderId: DefaultFolderId.PUBLIC, userId: ownerId };
  const sharedThread = { rootFolderId: DefaultFolderId.SHARED, userId: ownerId };
  const backgroundThread = { rootFolderId: DefaultFolderId.BACKGROUND, userId: ownerId };

  // owner, private
  expect(canSeeTurnBilling(privateThread, owner)).toBe(true);
  expect(canSeeTurnBilling(backgroundThread, owner)).toBe(true);
  // owner, public or shared: readers see the same thread, so nobody sees it
  expect(canSeeTurnBilling(publicThread, owner)).toBe(false);
  expect(canSeeTurnBilling(sharedThread, owner)).toBe(false);
  // another viewer (an admin too) in public and even in a private thread
  expect(canSeeTurnBilling(publicThread, reader)).toBe(false);
  expect(canSeeTurnBilling(privateThread, reader)).toBe(false);
  // guest
  expect(canSeeTurnBilling(publicThread, guest)).toBe(false);
  expect(canSeeTurnBilling(privateThread, guest)).toBe(false);
  // an ownerless row has no owner who could see it
  expect(
    canSeeTurnBilling({ rootFolderId: DefaultFolderId.PRIVATE, userId: null }, owner),
  ).toBe(false);

  const row = assistantRow();
  expect(redactMessageForViewer(row, privateThread, owner, toolCallForReaders)).toBe(row);
  for (const [thread, viewer] of [
    [publicThread, owner],
    [publicThread, reader],
    [publicThread, guest],
    [privateThread, reader],
  ] as const) {
    const visible = redactMessageForViewer(row, thread, viewer, toolCallForReaders);
    expect(visible.metadata?.usageMeter).toBeUndefined();
    expect(visible.metadata?.usageChannel).toBeUndefined();
    // Tokens are not billing data and stay.
    expect(visible.metadata?.promptTokens).toBe(100);
    expect(JSON.stringify(visible)).not.toContain("uncensored-ai");
  }
});

it("shows what a turn cost to the person who paid for it only", () => {
  const row = { ...assistantRow(), metadata: { promptTokens: 100, creditCost: 7.3 } };
  const cost = (
    rootFolderId: DefaultFolderId,
    userId: string | null,
    viewer: JwtPayloadType,
  ): number | undefined =>
    redactMessageForViewer(row, { rootFolderId, userId }, viewer, toolCallForReaders).metadata
      ?.creditCost;

  expect(cost(DefaultFolderId.PRIVATE, ownerId, owner)).toBe(7.3);
  expect(cost(DefaultFolderId.PRIVATE, ownerId, reader)).toBeUndefined();
  for (const root of [DefaultFolderId.PUBLIC, DefaultFolderId.SHARED]) {
    expect(cost(root, ownerId, owner)).toBe(7.3);
    expect(cost(root, ownerId, reader)).toBeUndefined();
    expect(cost(root, ownerId, guest)).toBeUndefined();
    // Asked in someone else's thread: the asker paid, not the thread owner.
    expect(cost(root, reader.isPublic ? null : reader.id, owner)).toBe(7.3);
    expect(showsTurnCost(root, ownerId, reader)).toBe(false);
    expect(showsTurnCost(root, null, guest)).toBe(false);
  }
  // A guest's own incognito chat keeps its cost.
  expect(showsTurnCost(DefaultFolderId.INCOGNITO, null, guest)).toBe(true);
});

it("keeps the settings of a turn from readers of a shared chat", () => {
  const row = assistantRow();
  const message: ChatMessage = {
    ...row,
    metadata: { ...row.metadata, turnRun: { runId: "run", creditLimit: 50 } },
  };
  const thread = { rootFolderId: DefaultFolderId.SHARED, userId: owner.id };
  const shown = (user: JwtPayloadType): boolean =>
    redactMessageForViewer(message, thread, user, toolCallForReaders).metadata
      ?.turnRun !== undefined;
  expect([owner, reader, guest].map(shown)).toEqual([true, false, false]);
});

it("strips the receipt from live events on a shared channel", () => {
  const stripped = stripPrivateMetadataFromWire({
    messages: [
      {
        id: "m1",
        metadata: { usageMeter: { [meterId]: { id: meterId } }, creditCost: 1 },
      },
      { id: "m2", metadata: { usageChannel: CreditUsageChannel.WEB } },
      { id: "m3" },
    ],
  }, wireToolCallForReaders);
  expect(JSON.stringify(stripped)).not.toContain(meterId);
  expect(JSON.stringify(stripped)).not.toContain(CreditUsageChannel.WEB);
  expect(JSON.stringify(stripped)).not.toContain('"creditCost"');
  const untouched = { threads: [{ id: "t1" }] };
  expect(stripPrivateMetadataFromWire(untouched, wireToolCallForReaders)).toBe(untouched);
});

it("keeps live media visible while projecting its cost only into the payer patch", () => {
  const update = {
    messages: [
      {
        id: "m1",
        metadata: {
          generatedMedia: { url: "/image", creditCost: 7 },
          turnMeter: { turnCreditsCharged: 7 },
          stepCreditCost: 7,
          promptTokens: 10,
        },
      },
    ],
  };
  expect(stripPrivateMetadataFromWire(update, wireToolCallForReaders)).toEqual({
    messages: [
      {
        id: "m1",
        metadata: { generatedMedia: { url: "/image" }, promptTokens: 10 },
      },
    ],
  });
  expect(projectPrivateTurnData(update, owner, wireToolCallForReaders)).toEqual({
    messages: [
      {
        id: "m1",
        metadata: {
          generatedMedia: { url: "/image", creditCost: 7 },
          turnMeter: { turnCreditsCharged: 7 },
          stepCreditCost: 7,
        },
      },
    ],
  });
});

it.each([DefaultFolderId.PUBLIC, DefaultFolderId.SHARED])(
  "publishes the charge only on the asker's user channel in %s",
  (rootFolderId) => {
    const threadId = crypto.randomUUID();
    const logger = createEndpointLogger(false, defaultLocale);
    const previous = getLocalBroadcast();
    const published = new Map<string, string>();
    registerLocalBroadcast({
      broadcastToAll: (channel, _event, data) => {
        published.set(channel, JSON.stringify(data));
      },
      broadcastBatch: () => undefined,
      closeConnectorSocket: () => undefined,
      isChannelLive: () => true,
    });
    try {
      const emit = createMessagesEmitter(
        logger,
        owner,
        { threadId, rootFolderId },
        { fanOut: false },
      );
      emit("tokens-updated", {
        responseData: {
          messages: [
            { id: crypto.randomUUID(), metadata: { promptTokens: 10, creditCost: 7 } },
          ],
        },
      });
      const endpoint = definitions.GET;
      const params = { threadId };
      const request = { rootFolderId };
      const resource = buildWsChannel(endpoint, params, request, logger);
      const payer = buildUserWsChannel(endpoint, ownerId, params, request, logger);
      expect(published.size).toBe(2);
      expect(published.get(resource)).toContain('"promptTokens":10');
      expect(published.get(resource)).not.toContain("creditCost");
      expect(published.get(payer)).toContain('"creditCost":7');
      expect(published.get(payer)).not.toContain("promptTokens");
    } finally {
      if (previous) {
        registerLocalBroadcast(previous);
      } else {
        clearLocalBroadcast();
      }
    }
  },
);

it("strips voter identities from live events on a shared channel", () => {
  const voterId = crypto.randomUUID();
  const stripped = stripPrivateMetadataFromWire({
    messages: [
      { id: "m1", upvotes: 1, metadata: { voterIds: [voterId], promptTokens: 7 } },
      {
        id: "m2",
        metadata: { voteDetails: [{ userId: voterId, vote: "up", timestamp: 1 }] },
      },
    ],
  }, wireToolCallForReaders);
  expect(JSON.stringify(stripped)).not.toContain(voterId);
  expect(JSON.stringify(stripped)).toContain('"upvotes":1');
  expect(JSON.stringify(stripped)).toContain('"promptTokens":7');
});

it("shows owner metering to an admin outside public and shared roots", () => {
  expect(showsOwnerMetering(DefaultFolderId.PRIVATE, owner)).toBe(true);
  expect(showsOwnerMetering(DefaultFolderId.PUBLIC, owner)).toBe(false);
  expect(showsOwnerMetering(DefaultFolderId.SHARED, owner)).toBe(false);
  expect(showsOwnerMetering(DefaultFolderId.PRIVATE, guest)).toBe(false);
  expect(
    showsOwnerMetering(DefaultFolderId.PRIVATE, {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    }),
  ).toBe(false);
});

it("names the channel only when it differs from the surface being read", () => {
  const chat = usageViewSurface(Platform.NEXT_PAGE);
  const cli = usageViewSurface(Platform.CLI);
  expect(chat).toBe("chat");
  expect(cli).toBe("cli");
  expect(usageViewSurface(Platform.MCP)).toBe("cli");
  expect(usageViewSurface(undefined)).toBe("chat");

  // A chat turn in a chat window says nothing new.
  expect(informativeUsageChannel(CreditUsageChannel.WEB, chat)).toBeNull();
  expect(informativeUsageChannel(CreditUsageChannel.GUEST, chat)).toBeNull();
  expect(informativeUsageChannel(CreditUsageChannel.NATIVE, chat)).toBeNull();
  expect(informativeUsageChannel(CreditUsageChannel.INCOGNITO, chat)).toBeNull();
  expect(informativeUsageChannel(CreditUsageChannel.UNKNOWN, chat)).toBeNull();
  expect(informativeUsageChannel(undefined, chat)).toBeNull();
  // Turns from elsewhere say where they came from.
  for (const channel of [
    CreditUsageChannel.API,
    CreditUsageChannel.CLI_MCP,
    CreditUsageChannel.REMOTE,
    CreditUsageChannel.TASK,
    CreditUsageChannel.AI_TOOL,
  ]) {
    expect(informativeUsageChannel(channel, chat)).toBe(channel);
  }
  // In the CLI, CLI turns are obvious and chat turns are not.
  expect(informativeUsageChannel(CreditUsageChannel.CLI_MCP, cli)).toBeNull();
  expect(informativeUsageChannel(CreditUsageChannel.WEB, cli)).toBe(
    CreditUsageChannel.WEB,
  );
  expect(informativeUsageChannel(CreditUsageChannel.UNKNOWN, cli)).toBeNull();
});

it("serves the receipt to the private owner and to nobody in a public thread", async () => {
  const stamp = `usage-visibility-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  try {
    for (const name of ["owner", "reader"]) {
      const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
      accounts.push(account);
      await seedPublicChatConsent(account);
    }
    const [ownerAccount, readerAccount] = accounts;
    if (!ownerAccount || !readerAccount) {
      return;
    }
    const ownerUser = await promotePublicChatTestAdmin(ownerAccount);
    const ownerView: E2EAccount = { ...ownerAccount, user: ownerUser };

    const seedTurn = async (rootFolderId: DefaultFolderId): Promise<string> => {
      const folderId = await seedFolder(ownerView, rootFolderId, `${stamp} ${rootFolderId}`);
      const threadId = await seedThread(ownerView, {
        rootFolderId,
        folderId,
        title: `${stamp} ${rootFolderId}`,
        published: rootFolderId === DefaultFolderId.PUBLIC,
      });
      const question = await seedMessage(ownerView, threadId, "A question");
      const answer = await seedMessage(ownerView, threadId, "An answer", {
        parentId: question,
        role: ChatMessageRole.ASSISTANT,
      });
      await db
        .update(chatMessages)
        .set({
          metadata: {
            promptTokens: 100,
            completionTokens: 20,
            usageChannel: CreditUsageChannel.WEB,
            usageMeter,
          },
        })
        .where(eq(chatMessages.id, answer));
      return threadId;
    };

    const read = async (
      user: JwtPayloadType,
      threadId: string,
      rootFolderId: DefaultFolderId,
    ): Promise<string> => {
      const result = await sendTestRequest({
        endpoint: definitions.GET,
        toolExecutionContext: undefined,
        user,
        urlPathParams: { threadId },
        data: { rootFolderId },
      });
      expect(result.success, JSON.stringify(result)).toBe(true);
      const body = JSON.stringify(result.success ? result.data.messages : []);
      expect(body).toContain("An answer");
      return body;
    };

    const privateThread = await seedTurn(DefaultFolderId.PRIVATE);
    const publicThread = await seedTurn(DefaultFolderId.PUBLIC);

    // owner, private: the receipt arrives
    const ownerPrivate = await read(ownerUser, privateThread, DefaultFolderId.PRIVATE);
    expect(ownerPrivate).toContain(meterId);
    expect(ownerPrivate).toContain(CreditUsageChannel.WEB);

    // owner public, other viewer public, guest public: never
    // A guest who passed the public folder's age + rules gate (lead-scoped).
    const { PUBLIC_RULES_VERSION, UNCENSORED_CONSENT_VERSION } =
      await import("../../../../models/uncensored-consent/constants");
    const now = new Date();
    await db
      .update(leads)
      .set({
        uncensoredConsentAt: now,
        uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        publicRulesAcceptedAt: now,
        publicRulesVersion: PUBLIC_RULES_VERSION,
      })
      .where(eq(leads.id, readerAccount.user.leadId));
    const guestUser: JwtPayloadType = {
      isPublic: true,
      leadId: readerAccount.user.leadId,
      roles: [],
    };
    for (const viewer of [ownerUser, readerAccount.user, guestUser]) {
      const body = await read(viewer, publicThread, DefaultFolderId.PUBLIC);
      expect(body).not.toContain(meterId);
      expect(body).not.toContain("uncensored-ai");
      expect(body).not.toContain(CreditUsageChannel.WEB);
      expect(body).toContain('"promptTokens":100');
    }
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
