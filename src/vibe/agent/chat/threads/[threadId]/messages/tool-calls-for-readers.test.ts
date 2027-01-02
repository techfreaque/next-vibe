/**
 * In a public or shared chat only the person whose turn ran a closed tool gets
 * its arguments, result and error. Everybody else gets its name, whichever way
 * they read: list, branch, single message, export, search, live events and the
 * context of an AI they let answer there.
 *
 * Real DB; every account created here is removed with its chats.
 */
import { expect, it } from "bun:test";
import { inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildUserWsChannel, buildWsChannel } from "next-vibe/realtime/core/channel";
import { addEventObserver } from "next-vibe/realtime/core/event-observers";
import {
  clearLocalBroadcast,
  getLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { fetchBranchMessages } from "../../../../ai-stream/repository/context/history";
import {
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_VERSION,
} from "../../../../models/uncensored-consent/constants";
import { chatMessages, type ToolCall } from "../../../db";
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
import exportDefinitions from "../export/definition";
import messageDefinitions from "./[messageId]/definition";
import definitions from "./definition";
import { createMessagesEmitter } from "./emitter";
import pathDefinitions from "./path/definition";
import searchDefinitions from "./search/definition";
import { toolCallForReaders } from "./tool-calls-for-readers";

const SECRET = "orchidbalance";
const SHOWN = "tulippicture";
const logger = createEndpointLogger(false, defaultLocale);

const closedCall: ToolCall = {
  toolCallId: "call-closed",
  toolName: "execute-tool",
  args: { toolName: "user-me", input: { note: SECRET } },
  rawArgs: { toolName: "user-me", input: { note: SECRET } },
  argsText: SECRET,
  result: { email: SECRET },
};
const openCall: ToolCall = {
  toolCallId: "call-open",
  toolName: "execute-tool",
  args: { toolName: "generate_image", prompt: SHOWN },
  result: { imageUrl: `/api/files/${SHOWN}.png` },
};

it("leaves a reader the name of a closed tool and all of an open one", () => {
  expect(toolCallForReaders(openCall)).toBe(openCall);
  expect(toolCallForReaders(closedCall)).toEqual({
    toolCallId: "call-closed",
    toolName: "execute-tool",
    args: { toolName: "user-me" },
    status: "completed",
  });
  for (const call of [
    { ...closedCall, toolName: "user-me", args: { note: SECRET } },
    { ...closedCall, toolName: "no-such-tool" },
    {
      ...closedCall,
      toolName: "native:claude:Read",
      native: { cli: "claude" as const, tool: "Read" },
    },
    // A wrapper that names an open tool does not open a built-in one.
    {
      ...openCall,
      args: { toolName: "generate_image", prompt: SECRET },
      native: { cli: "claude" as const, tool: "Bash" },
    },
  ]) {
    const shown = toolCallForReaders(call);
    expect(JSON.stringify(shown)).not.toContain(SECRET);
    expect(shown.toolName).toBe(call.toolName);
  }
  // A call that still runs does not look finished.
  expect(
    toolCallForReaders({ toolCallId: "c", toolName: "user-me", args: {} }).status,
  ).toBeUndefined();
});

it.each([DefaultFolderId.PUBLIC, DefaultFolderId.SHARED])(
  "sends a closed result in %s to the person who runs the turn only",
  (rootFolderId) => {
    const user = {
      isPublic: false as const,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const threadId = crypto.randomUUID();
    const previous = getLocalBroadcast();
    const published: { channel: string; text: string }[] = [];
    registerLocalBroadcast({
      broadcastToAll: (channel, _event, data) => {
        published.push({ channel, text: JSON.stringify(data) });
      },
      broadcastBatch: () => undefined,
      closeConnectorSocket: () => undefined,
      isChannelLive: () => true,
    });
    const observed: string[] = [];
    const stop = addEventObserver((event) => {
      observed.push(JSON.stringify(event));
    });
    try {
      const emit = createMessagesEmitter(
        logger,
        user,
        { threadId, rootFolderId },
        { fanOut: false },
      );
      const shared = buildWsChannel(definitions.GET, { threadId }, { rootFolderId }, logger);
      const own = buildUserWsChannel(
        definitions.GET,
        user.id,
        { threadId },
        { rootFolderId },
        logger,
      );
      for (const event of ["tool-result", "tool-result-updated"] as const) {
        published.length = 0;
        const responseData = {
          messages: [{ id: crypto.randomUUID(), metadata: { toolCall: closedCall } }],
        };
        if (event === "tool-result") {
          emit("tool-result", { responseData });
        } else {
          emit("tool-result-updated", { responseData });
        }
        // The writer's event comes second: the shared one replaces the call.
        expect(published.map(({ channel }) => channel)).toEqual([shared, own]);
        expect(published[0]?.text).toContain("user-me");
        expect(published[0]?.text).not.toContain(SECRET);
        expect(published[1]?.text).toContain(SECRET);
      }
      expect(observed.join()).toContain(SECRET);

      published.length = 0;
      emit("tool-result", {
        responseData: {
          messages: [{ id: crypto.randomUUID(), metadata: { toolCall: openCall } }],
        },
      });
      expect(published).toHaveLength(1);
      expect(published[0]?.channel).toBe(shared);
      expect(published[0]?.text).toContain(SHOWN);
    } finally {
      stop();
      if (previous) {
        registerLocalBroadcast(previous);
      } else {
        clearLocalBroadcast();
      }
    }
  },
);

it("keeps closed results from readers on every stored road", async () => {
  const stamp = `reader-tools-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  const add = async (name: string): Promise<E2EAccount> => {
    const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
    accounts.push(account);
    await seedPublicChatConsent(account);
    return account;
  };
  try {
    const owner = await add("owner");
    const other = await add("other");
    const visitor = await add("visitor");
    const now = new Date();
    await db
      .update(leads)
      .set({
        uncensoredConsentAt: now,
        uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        publicRulesAcceptedAt: now,
        publicRulesVersion: PUBLIC_RULES_VERSION,
      })
      .where(inArray(leads.id, [visitor.user.leadId]));
    const guest: JwtPayloadType = {
      isPublic: true,
      leadId: visitor.user.leadId,
      roles: [],
    };

    for (const rootFolderId of [DefaultFolderId.PUBLIC, DefaultFolderId.SHARED]) {
      const folderId = await seedFolder(owner, rootFolderId, `${stamp} ${rootFolderId}`);
      const threadId = await seedThread(owner, {
        rootFolderId,
        folderId,
        title: `${stamp} ${rootFolderId}`,
        published: true,
      });
      const question = await seedMessage(owner, threadId, "A question");
      const row = async (
        author: E2EAccount,
        toolCall: ToolCall,
        parentId: string,
      ): Promise<string> => {
        const id = crypto.randomUUID();
        await db.insert(chatMessages).values({
          id,
          threadId,
          parentId,
          role: ChatMessageRole.TOOL,
          content: null,
          isAI: true,
          authorId: author.user.id,
          metadata: { toolCall },
        });
        return id;
      };
      const closedId = await row(owner, closedCall, question);
      const openId = await row(owner, openCall, closedId);
      const leaf = await seedMessage(owner, threadId, "An answer", {
        parentId: openId,
        role: ChatMessageRole.ASSISTANT,
      });

      const roads = async (user: JwtPayloadType): Promise<Record<string, string>> => {
        const common = { toolExecutionContext: undefined, user } as const;
        const [list, branch, single, exported] = await Promise.all([
          sendTestRequest({
            ...common,
            endpoint: definitions.GET,
            urlPathParams: { threadId },
            data: { rootFolderId },
          }),
          sendTestRequest({
            ...common,
            endpoint: pathDefinitions.GET,
            urlPathParams: { threadId },
            data: { rootFolderId, leafMessageId: leaf },
          }),
          sendTestRequest({
            ...common,
            endpoint: messageDefinitions.GET,
            urlPathParams: { threadId, messageId: closedId },
            data: { rootFolderId },
          }),
          sendTestRequest({
            ...common,
            endpoint: exportDefinitions.GET,
            urlPathParams: { threadId },
            data: {},
          }),
        ]);
        for (const result of [list, branch, single, exported]) {
          expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
        }
        return {
          list: JSON.stringify(list),
          branch: JSON.stringify(branch),
          single: JSON.stringify(single),
          export: JSON.stringify(exported),
        };
      };

      for (const [road, text] of Object.entries(await roads(owner.user))) {
        // A single message is read without its tool call, by everybody.
        if (road !== "single") {
          expect(text, `owner ${rootFolderId} ${road}`).toContain(SECRET);
        }
      }
      // The Shared root has no roles of its own: beside the owner only an
      // administrator gets in there.
      const readers =
        rootFolderId === DefaultFolderId.PUBLIC
          ? [other.user, guest]
          : [await promotePublicChatTestAdmin(other)];
      for (const reader of readers) {
        for (const [road, text] of Object.entries(await roads(reader))) {
          expect(text, `${rootFolderId} ${road}`).not.toContain(SECRET);
          if (road !== "single") {
            expect(text, `${rootFolderId} ${road}`).toContain("user-me");
            expect(text, `${rootFolderId} ${road}`).toContain(SHOWN);
          }
        }
      }

      // What another person's turn ran in the owner's chat is not the owner's.
      await db
        .update(chatMessages)
        .set({ authorId: other.user.id })
        .where(inArray(chatMessages.id, [closedId, openId]));
      for (const [road, text] of Object.entries(await roads(owner.user))) {
        expect(text, `owner as reader ${rootFolderId} ${road}`).not.toContain(SECRET);
      }
      const found = async (query: string): Promise<number> => {
        const result = await sendTestRequest({
          endpoint: searchDefinitions.GET,
          toolExecutionContext: undefined,
          user: owner.user,
          urlPathParams: { threadId },
          data: { query },
        });
        expect(result.success, JSON.stringify(result)).toBe(true);
        return result.success ? (result.data.totalCount ?? 0) : -1;
      };
      expect(await found(SECRET)).toBe(0);
      expect(await found(`/api/files/${SHOWN}.png`)).toBe(1);
      await db
        .update(chatMessages)
        .set({ authorId: owner.user.id })
        .where(inArray(chatMessages.id, [closedId, openId]));
      expect(await found(SECRET)).toBe(1);

      const context = async (userId: string | undefined): Promise<string> =>
        JSON.stringify(
          await fetchBranchMessages({
            threadId,
            parentMessageId: leaf,
            isIncognito: false,
            rootFolderId,
            userId,
            logger,
          }),
        );
      expect(await context(owner.user.id)).toContain(SECRET);
      if (rootFolderId === DefaultFolderId.PUBLIC) {
        for (const userId of [other.user.id, undefined]) {
          const text = await context(userId);
          expect(text).not.toContain(SECRET);
          expect(text).toContain(SHOWN);
        }
      }
    }
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
