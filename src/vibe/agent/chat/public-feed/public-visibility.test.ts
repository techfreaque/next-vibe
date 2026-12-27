/**
 * Public root access tests
 *
 * Reading: the Public root is "visible to all". A guest, a signed-in customer
 * and a signed-in account without any stored role row (older or admin-created
 * accounts; every authenticated user is a CUSTOMER implicitly) must all see
 * the same public threads in the sidebar list and in the community feed.
 * Regression: the account without a role row saw "No threads found" while
 * guests saw everything.
 *
 * Posting: signed-in users start threads and reply in Public; guests read
 * only, enforced server-side (the same ensureThread gate the AI stream uses).
 *
 * Real DB; every row created here is removed afterwards.
 */

import { eq, inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { resolveTaskOwnerUser } from "next-vibe/tasks/cron/resolve-task-user";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { DEFAULT_CHAT_MODEL_ID } from "../../ai-stream/constants";
import { runAutoQueueBranch } from "../../ai-stream/repository/intake/queue";
import { runHeadlessIntakePhase } from "../../ai-stream/repository/setup/headless-intake-phase";
import type { AiStreamPostRequestOutput } from "../../ai-stream/stream/definition";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import { NO_SKILL_ID } from "../../skills/constants";
import { chatFolders, chatMessages, chatThreads } from "../db";
import { ChatMessageRole, ThreadStreamingState } from "../enum";
import {
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_VERSION,
} from "../../models/uncensored-consent/constants";
import rootPermissionsEndpoints from "../folders/[rootFolderId]/root-permissions/definition";
import messagesEndpoints from "../threads/[threadId]/messages/definition";
import threadsEndpoints from "../threads/definition";
import { ThreadsRepository } from "../threads/repository";
import feedEndpoints, {
  FeedSortMode,
  type PublicFeedGetRequestOutput,
} from "./definition";

const TEST_TIMEOUT = 60_000;
const logger = createEndpointLogger(false, defaultLocale);

/** The gate every AI turn passes before a message lands in a thread. */
async function ensure(
  user: JwtPayloadType,
  threadId: string,
  rootFolderId = DefaultFolderId.PUBLIC,
  subFolderId: string | null = null,
): Promise<{ success: boolean; forbidden: boolean }> {
  const result = await ThreadsRepository.ensureThread({
    threadId,
    rootFolderId,
    subFolderId,
    userId: user.isPublic ? undefined : user.id,
    leadId: user.leadId,
    isIncognito: rootFolderId === DefaultFolderId.INCOGNITO,
    logger,
    user,
    locale: defaultLocale,
  });
  return {
    success: result.success,
    forbidden:
      !result.success &&
      result.errorType.errorKey === ErrorResponseTypes.FORBIDDEN.errorKey,
  };
}

async function canCreateInPublicRoot(user: JwtPayloadType): Promise<boolean> {
  const result = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: rootPermissionsEndpoints.GET,
    urlPathParams: { rootFolderId: DefaultFolderId.PUBLIC },
    user,
  });
  expect(result.success, JSON.stringify(result)).toBe(true);
  return result.success && result.data.canCreateThread;
}

describe("public root visibility", () => {
  const stamp = `pubvis${Date.now()}`;
  const visibleTitle = `${stamp} open thread`;
  const userIds: string[] = [];
  const leadIds: string[] = [];
  let author: JwtPrivatePayloadType;
  let customer: JwtPrivatePayloadType;
  let roleless: JwtPrivatePayloadType;
  let guest: JwtPayloadType;
  let publicThreadId: string;
  const announcementsId = crypto.randomUUID();

  async function createLead(): Promise<string> {
    const { language, country } =
      getLanguageAndCountryFromLocale(defaultLocale);
    const leadId = crypto.randomUUID();
    await db.insert(leads).values({
      id: leadId,
      email: null,
      businessName: `${stamp} lead`,
      country,
      language,
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      // Guests read Public only after the same consent (stored on the lead).
      uncensoredConsentAt: new Date(),
      uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
      publicRulesAcceptedAt: new Date(),
      publicRulesVersion: PUBLIC_RULES_VERSION,
    });
    leadIds.push(leadId);
    return leadId;
  }

  /** A user; `withCustomerRow` false = no stored role at all. */
  async function createUser(
    name: string,
    withCustomerRow: boolean,
  ): Promise<JwtPrivatePayloadType> {
    const leadId = await createLead();
    const userId = crypto.randomUUID();
    await db.insert(users).values({
      id: userId,
      email: `${stamp}-${name}@example.com`,
      password: "test-no-password-login",
      privateName: `${stamp} ${name}`,
      publicName: `${stamp} ${name}`,
      locale: defaultLocale,
      emailVerified: true,
      // Public reads and posts require the age and community-rules consent.
      uncensoredConsentAt: new Date(),
      uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
      publicRulesAcceptedAt: new Date(),
      publicRulesVersion: PUBLIC_RULES_VERSION,
    });
    userIds.push(userId);
    if (withCustomerRow) {
      await db
        .insert(userRoles)
        .values({ userId, role: UserPermissionRole.CUSTOMER });
    }
    await db
      .insert(userLeadLinks)
      .values({ userId, leadId, linkReason: "signup" });
    return {
      isPublic: false,
      id: userId,
      leadId,
      // What the endpoint auth layer issues for any signed-in account, stored
      // role row or not (AuthRepository.getUserRolesInternal)
      roles: [UserPermissionRole.CUSTOMER],
    };
  }

  beforeAll(async () => {
    author = await createUser("author", true);
    customer = await createUser("customer", true);
    roleless = await createUser("roleless", false);
    guest = {
      isPublic: true,
      leadId: await createLead(),
      roles: [UserPermissionRole.PUBLIC],
    };
    // Public threads always live in a category, never at the bare root.
    await db.insert(chatFolders).values({
      id: announcementsId,
      userId: author.id,
      rootFolderId: DefaultFolderId.PUBLIC,
      name: `${stamp} category`,
    });
    publicThreadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: publicThreadId,
      userId: author.id,
      leadId: author.leadId,
      title: visibleTitle,
      rootFolderId: DefaultFolderId.PUBLIC,
      folderId: announcementsId,
      published: true,
    });
  }, TEST_TIMEOUT);

  afterAll(async () => {
    await db.delete(chatThreads).where(inArray(chatThreads.leadId, leadIds));
    if (userIds.length > 0) {
      await db.delete(chatThreads).where(inArray(chatThreads.userId, userIds));
      await db
        .delete(userLeadLinks)
        .where(inArray(userLeadLinks.userId, userIds));
      await db.delete(userRoles).where(inArray(userRoles.userId, userIds));
      await db.delete(users).where(inArray(users.id, userIds));
    }
    await db.delete(chatFolders).where(eq(chatFolders.id, announcementsId));
    for (const leadId of leadIds) {
      await db.delete(leads).where(eq(leads.id, leadId));
    }
  }, TEST_TIMEOUT);

  it(
    "shows a signed-in reply's public name to a guest",
    async () => {
      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: messagesEndpoints.POST,
        urlPathParams: { threadId: publicThreadId },
        data: {
          rootFolderId: DefaultFolderId.PUBLIC,
          role: ChatMessageRole.USER,
          content: "A public reply",
        },
        user: customer,
      });
      expect(posted.success, JSON.stringify(posted)).toBe(true);
      if (!posted.success) {
        return;
      }

      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: messagesEndpoints.GET,
        urlPathParams: { threadId: publicThreadId },
        data: { rootFolderId: DefaultFolderId.PUBLIC },
        user: guest,
      });
      expect(read.success, JSON.stringify(read)).toBe(true);
      if (read.success) {
        expect(
          read.data.messages.find(({ id }) => id === posted.data.messageId)
            ?.authorName,
        ).toBe(`${stamp} customer`);
      }
    },
    TEST_TIMEOUT,
  );

  async function listedTitles(user: JwtPayloadType): Promise<string[]> {
    const listed = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: threadsEndpoints.GET,
      data: {
        page: 1,
        limit: 20,
        rootFolderId: DefaultFolderId.PUBLIC,
        subFolderId: undefined,
        status: undefined,
        search: stamp,
        isPinned: undefined,
        dateFrom: undefined,
        dateTo: undefined,
      },
      user,
    });
    expect(listed.success, JSON.stringify(listed)).toBe(true);
    return listed.success ? listed.data.threads.map((th) => th.title) : [];
  }

  async function feedTitles(
    user: JwtPayloadType,
    sortMode: PublicFeedGetRequestOutput["sortMode"] = FeedSortMode.NEW,
    search = stamp,
  ): Promise<string[]> {
    const feed = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: feedEndpoints.GET,
      data: {
        sortMode,
        page: 1,
        limit: 20,
        search,
        needsReply: undefined,
      },
      user,
    });
    expect(feed.success, JSON.stringify(feed)).toBe(true);
    return feed.success ? feed.data.items.map((item) => item.title) : [];
  }

  it(
    "guest, customer and a role-less signed-in account all see the public thread",
    async () => {
      for (const user of [guest, customer, roleless]) {
        expect(await listedTitles(user)).toEqual([visibleTitle]);
        expect(await feedTitles(user)).toEqual([visibleTitle]);
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "the hot feed includes public threads dated ahead of the local clock",
    async () => {
      const futureTitle = `${stamp} future thread`;
      await db.insert(chatThreads).values({
        userId: author.id,
        leadId: author.leadId,
        title: futureTitle,
        rootFolderId: DefaultFolderId.PUBLIC,
        published: true,
        createdAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      expect(await feedTitles(guest, FeedSortMode.HOT, futureTitle)).toEqual([
        futureTitle,
      ]);
    },
    TEST_TIMEOUT,
  );

  it(
    "signed-in users reply and start threads in Public, guests cannot",
    async () => {
      // Reply into an existing public thread
      expect(await ensure(guest, publicThreadId)).toEqual({
        success: false,
        forbidden: true,
      });
      for (const user of [customer, roleless]) {
        expect((await ensure(user, publicThreadId)).success).toBe(true);
      }

      // Start a new thread in a Public category; the bare root is refused
      expect(
        await ensure(
          guest,
          crypto.randomUUID(),
          DefaultFolderId.PUBLIC,
          announcementsId,
        ),
      ).toEqual({
        success: false,
        forbidden: true,
      });
      for (const user of [customer, roleless]) {
        expect(await ensure(user, crypto.randomUUID())).toEqual({
          success: false,
          forbidden: false,
        });
        const newThreadId = crypto.randomUUID();
        expect(
          (
            await ensure(
              user,
              newThreadId,
              DefaultFolderId.PUBLIC,
              announcementsId,
            )
          ).success,
        ).toBe(true);
        const [created] = await db
          .select({ userId: chatThreads.userId })
          .from(chatThreads)
          .where(eq(chatThreads.id, newThreadId));
        expect(created?.userId).toBe(user.id);
      }

      // The composer reads the same rule from root-permissions: threads start
      // inside a category, so nobody gets the bare-root composer
      for (const user of [guest, customer, roleless]) {
        expect(await canCreateInPublicRoot(user)).toBe(false);
      }
    },
    TEST_TIMEOUT,
  );

  it.each(
    Object.values(DefaultFolderId).filter(
      (id) => id !== DefaultFolderId.PUBLIC,
    ),
  )(
    "enforces new-thread access and storage for the %s root",
    async (rootFolderId) => {
      const isIncognito = rootFolderId === DefaultFolderId.INCOGNITO;
      for (const user of [guest, customer, roleless]) {
        const threadId = crypto.randomUUID();
        const allowed = isIncognito || !user.isPublic;
        expect(await ensure(user, threadId, rootFolderId)).toEqual({
          success: allowed,
          forbidden: !allowed,
        });
        const rows = await db
          .select({
            userId: chatThreads.userId,
            rootFolderId: chatThreads.rootFolderId,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId));
        expect(rows).toEqual(
          isIncognito || user.isPublic
            ? []
            : [{ userId: user.id, rootFolderId }],
        );
      }
    },
    TEST_TIMEOUT,
  );

  function streamData(
    threadId: string,
    rootFolderId: DefaultFolderId,
    userMessageId: string | null,
  ): AiStreamPostRequestOutput {
    return {
      operation: "send",
      rootFolderId,
      subFolderId: null,
      threadId,
      userMessageId,
      parentMessageId: null,
      content: "Guest reply",
      role: ChatMessageRole.USER,
      model: DEFAULT_CHAT_MODEL_ID,
      skill: NO_SKILL_ID,
      favoriteConfig: null,
      toolConfirmations: null,
      messageHistory: [],
      voiceMode: { enabled: false },
      audioInput: { file: null },
      resumeToken: null,
      timezone: "UTC",
      attachments: null,
      executionContext: { mode: "local" },
    };
  }

  it(
    "server-side guest pre-calls keep one lead-owned Background thread",
    async () => {
      const threadId = crypto.randomUUID();
      const result = await runHeadlessIntakePhase({
        data: streamData(threadId, DefaultFolderId.BACKGROUND, null),
        intake: {
          preCalls: [
            { routeId: "fixture", args: {}, result: {}, success: true },
          ],
        },
        isRevival: false,
        allowGuestBackgroundCreation: true,
        user: guest,
        logger,
        locale: defaultLocale,
      });
      expect(result.success).toBe(true);
      const [thread] = await db
        .select({ leadId: chatThreads.leadId, userId: chatThreads.userId })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      expect(thread).toEqual({ leadId: guest.leadId, userId: null });
      expect(await ensure(guest, threadId, DefaultFolderId.BACKGROUND)).toEqual(
        {
          success: true,
          forbidden: false,
        },
      );
      const privateThreadId = crypto.randomUUID();
      const denied = await runHeadlessIntakePhase({
        data: streamData(privateThreadId, DefaultFolderId.PRIVATE, null),
        intake: {
          preCalls: [
            { routeId: "fixture", args: {}, result: {}, success: true },
          ],
        },
        isRevival: false,
        allowGuestBackgroundCreation: true,
        user: guest,
        logger,
        locale: defaultLocale,
      });
      expect(!denied.success && denied.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
      const rows = await db
        .select({ id: chatThreads.id })
        .from(chatThreads)
        .where(eq(chatThreads.id, privateThreadId));
      expect(rows).toEqual([]);
    },
    TEST_TIMEOUT,
  );

  it(
    "cron without a request user can create a Background thread",
    async () => {
      const cron = await resolveTaskOwnerUser(
        { type: "system" },
        defaultLocale,
        logger,
      );
      expect(cron).not.toBeNull();
      if (!cron) return;
      const threadId = crypto.randomUUID();
      try {
        expect(
          await ensure(cron.user, threadId, DefaultFolderId.BACKGROUND),
        ).toEqual({
          success: true,
          forbidden: false,
        });
      } finally {
        await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "guests cannot queue replies while another user's thread is streaming",
    async () => {
      const messageId = crypto.randomUUID();
      await db
        .update(chatThreads)
        .set({ streamingState: ThreadStreamingState.STREAMING })
        .where(eq(chatThreads.id, publicThreadId));
      const queued = await runAutoQueueBranch({
        data: streamData(publicThreadId, DefaultFolderId.PUBLIC, messageId),
        user: guest,
        userId: undefined,
        t: aiStreamTranslation.scopedT(defaultLocale).t,
        logger,
        fixtureScopeId: undefined,
        lease: {},
      });
      expect(queued?.success).toBe(false);
      expect(queued && !queued.success && queued.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
      const rows = await db
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(eq(chatMessages.id, messageId));
      expect(rows).toEqual([]);
    },
    TEST_TIMEOUT,
  );
});
