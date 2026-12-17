/**
 * Cross-account access (incident 2026-12-02): another signed-in account must
 * not vote in, read, post into or confirm tools inside a thread it does not
 * own, and a client-chosen userMessageId must not reach a foreign message.
 */

import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ToolConfirmationProcessor } from "../../ai-stream/repository/handlers/tool-confirmation-handler";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import { chatMessages, chatThreads } from "../db";
import { ChatMessageRole } from "../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../testing/e2e-seed";
import voteEndpoints from "../threads/[threadId]/messages/[messageId]/vote/definition";
import { ThreadsRepository } from "../threads/repository";
import { canDeleteMessage, canDeleteThread, canPostInThread, canViewThread } from "./permissions";

const logger = createEndpointLogger(false, defaultLocale);

describe("cross-account chat access", () => {
  let owner: E2EAccount;
  let stranger: E2EAccount;
  let privateThreadId: string;
  let privateMessageId: string;
  let toolMessageId: string;
  let backgroundThreadId: string;

  beforeAll(async () => {
    const stamp = randomUUID().slice(0, 8);
    owner = await createE2EUser(`e2e-xacct-owner-${stamp}@example.invalid`);
    stranger = await createE2EUser(
      `e2e-xacct-stranger-${stamp}@example.invalid`,
    );
    privateThreadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: `xacct private ${stamp}`,
    });
    privateMessageId = await seedMessage(owner, privateThreadId, "secret");
    toolMessageId = randomUUID();
    await db.insert(chatMessages).values({
      id: toolMessageId,
      threadId: privateThreadId,
      parentId: privateMessageId,
      role: ChatMessageRole.TOOL,
      content: null,
      isAI: true,
      metadata: {
        toolCall: {
          toolCallId: `call_${stamp}`,
          toolName: "credits-balance",
          args: {},
          requiresConfirmation: true,
          waitingForConfirmation: true,
        },
      },
    });
    backgroundThreadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.BACKGROUND,
      title: `xacct background ${stamp}`,
    });
    await seedMessage(owner, backgroundThreadId, "cron output");
  });

  afterAll(async () => {
    await deleteE2EUser(stranger);
    await deleteE2EUser(owner);
  });

  it("refuses votes on a message the voter cannot read", async () => {
    const urlPathParams = {
      threadId: privateThreadId,
      messageId: privateMessageId,
    };
    const foreign = await sendTestRequest({
      endpoint: voteEndpoints.POST,
      urlPathParams,
      data: { vote: "up", rootFolderId: DefaultFolderId.PRIVATE },
      user: stranger.user,
      toolExecutionContext: undefined,
    });
    expect(foreign.success).toBe(false);
    if (!foreign.success) {
      expect(foreign.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    const [untouched] = await db
      .select({ upvotes: chatMessages.upvotes })
      .from(chatMessages)
      .where(eq(chatMessages.id, privateMessageId));
    expect(untouched?.upvotes).toBe(0);

    const own = await sendTestRequest({
      endpoint: voteEndpoints.POST,
      urlPathParams,
      data: { vote: "up", rootFolderId: DefaultFolderId.PRIVATE },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(own.success).toBe(true);
  });

  it("keeps background threads owner-only despite the CUSTOMER default", async () => {
    const [thread] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, backgroundThreadId));
    if (!thread) {
      expect(thread).toBeDefined();
      return;
    }
    expect(
      await canViewThread(stranger.user, thread, null, logger, defaultLocale),
    ).toBe(false);
    expect(
      await canPostInThread(stranger.user, thread, null, logger, defaultLocale),
    ).toBe(false);
    expect(
      await canViewThread(owner.user, thread, null, logger, defaultLocale),
    ).toBe(true);
    expect(
      await canPostInThread(owner.user, thread, null, logger, defaultLocale),
    ).toBe(true);
  });

  it("honors the thread owner's delete permission on replies by another author", async () => {
    const threadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PUBLIC,
      title: "Public thread with a reply",
    });
    const messageId = await seedMessage(stranger, threadId, "Reply");
    const [[thread], [message]] = await Promise.all([
      db.select().from(chatThreads).where(eq(chatThreads.id, threadId)),
      db.select().from(chatMessages).where(eq(chatMessages.id, messageId)),
    ]);
    if (!thread || !message) {
      expect({ thread, message }).toEqual({
        thread: expect.anything(),
        message: expect.anything(),
      });
      return;
    }
    expect(await canDeleteThread(owner.user, thread, logger, defaultLocale)).toBe(false);
    await seedPublicChatConsent(owner);
    await seedPublicChatConsent(stranger);
    expect(await canDeleteThread(owner.user, thread, logger, defaultLocale)).toBe(true);
    expect(await canDeleteThread(stranger.user, thread, logger, defaultLocale)).toBe(false);
    expect(await canDeleteMessage(owner.user, message, thread, null, logger, defaultLocale)).toBe(true);
    expect(await canDeleteMessage(stranger.user, message, thread, null, logger, defaultLocale)).toBe(true);
  });

  it("gates AI stream requests on existing threads and taken message ids", async () => {
    const foreignThread =
      await ThreadsRepository.verifyPostAccessIfThreadExists({
        threadId: privateThreadId,
        userMessageId: randomUUID(),
        user: stranger.user,
        logger,
        locale: defaultLocale,
      });
    expect(foreignThread.success).toBe(false);
    if (!foreignThread.success) {
      expect(foreignThread.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    const foreignBackground =
      await ThreadsRepository.verifyPostAccessIfThreadExists({
        threadId: backgroundThreadId,
        userMessageId: null,
        user: stranger.user,
        logger,
        locale: defaultLocale,
      });
    expect(foreignBackground.success).toBe(false);

    // A new thread of the stranger's own, but reusing the owner's message id.
    const takenId = await ThreadsRepository.verifyPostAccessIfThreadExists({
      threadId: randomUUID(),
      userMessageId: privateMessageId,
      user: stranger.user,
      logger,
      locale: defaultLocale,
    });
    expect(takenId.success).toBe(false);

    const ownThread = await ThreadsRepository.verifyPostAccessIfThreadExists({
      threadId: privateThreadId,
      userMessageId: privateMessageId,
      user: owner.user,
      logger,
      locale: defaultLocale,
    });
    expect(ownThread.success).toBe(true);

    const freshThread = await ThreadsRepository.verifyPostAccessIfThreadExists(
      {
        threadId: randomUUID(),
        userMessageId: randomUUID(),
        user: stranger.user,
        logger,
        locale: defaultLocale,
      },
    );
    expect(freshThread.success).toBe(true);
  });

  it("does not let another account confirm a pending tool call", async () => {
    const { t } = aiStreamTranslation.scopedT(defaultLocale);
    const result = await ToolConfirmationProcessor.processAll({
      toolConfirmations: [{ messageId: toolMessageId, confirmed: false }],
      messageHistory: undefined,
      isIncognito: false,
      locale: defaultLocale,
      logger,
      user: stranger.user,
      t,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        privateThreadId,
        "UTC",
      ),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    const [still] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, toolMessageId));
    expect(still?.metadata?.toolCall?.waitingForConfirmation).toBe(true);
  });
});
