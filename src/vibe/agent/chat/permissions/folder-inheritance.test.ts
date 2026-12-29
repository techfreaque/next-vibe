import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import {
  UserPermissionRole,
  type UserPermissionRoleValue,
} from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatFolders, chatThreads } from "../db";
import { ChatMessageRole, ThreadModerationStatus } from "../enum";
import folderContentsEndpoints from "../folder-contents/[rootFolderId]/definition";
import { FolderContentsRepository } from "../folder-contents/[rootFolderId]/repository";
import folderUpdateEndpoints from "../folders/subfolders/[subFolderId]/update/definition";
import publicFeedEndpoints, { FeedSortMode } from "../public-feed/definition";
import {
  createE2EUser,
  type E2EAccount,
  seedGuestPublicChatConsent,
  seedPublicChatConsent,
} from "../testing/e2e-seed";
import messageEndpoints from "../threads/[threadId]/messages/definition";
import { MessagesRepository } from "../threads/[threadId]/messages/repository";
import {
  canCreateFolder,
  canCreateThreadInFolder,
  canGuestView,
  canManageFolder,
  canPostInThread,
  canViewFolder,
  canViewThread,
  isPublicLinkOpenToGuests,
  loadFolderPermissionMap,
} from "./permissions";

const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PUBLIC;

const sharedRoles: (typeof UserPermissionRoleValue)[] = [
  UserPermissionRole.CUSTOMER,
  UserPermissionRole.PUBLIC,
];
const writeRoles: (typeof UserPermissionRoleValue)[] = [
  UserPermissionRole.CUSTOMER,
];

describe("folder permission inheritance", () => {
  let owner: E2EAccount;
  let reader: E2EAccount;
  const fixtureTag = `folder-chain-${crypto.randomUUID()}`;

  const privateParentId = crypto.randomUUID();
  const intermediateId = crypto.randomUUID();
  const inheritedChildId = crypto.randomUUID();
  const sharedChildId = crypto.randomUUID();
  const sharedAncestorId = crypto.randomUUID();
  const sharedParentId = crypto.randomUUID();
  const privateChildId = crypto.randomUUID();
  const writeDeniedParentId = crypto.randomUUID();
  const writeAllowedChildId = crypto.randomUUID();
  const inheritedThreadId = crypto.randomUUID();
  const sharedChildThreadId = crypto.randomUUID();
  const sharedParentThreadId = crypto.randomUUID();
  const privateChildThreadId = crypto.randomUUID();
  const writeDeniedThreadId = crypto.randomUUID();

  beforeAll(async () => {
    await pgliteReady;
    owner = await createE2EUser(
      `folder-chain-owner-${crypto.randomUUID()}@example.invalid`,
    );
    reader = await createE2EUser(
      `folder-chain-reader-${crypto.randomUUID()}@example.invalid`,
    );
    await Promise.all([
      seedPublicChatConsent(owner),
      seedPublicChatConsent(reader),
      seedGuestPublicChatConsent(reader.user.leadId),
    ]);

    const writable = {
      rolesView: sharedRoles,
      rolesPost: writeRoles,
      rolesCreateThread: writeRoles,
      rolesManage: writeRoles,
      rolesModerate: writeRoles,
    };
    const readOnly = {
      rolesPost: [],
      rolesCreateThread: [],
      rolesManage: [],
      rolesModerate: [],
    };

    await db.insert(chatFolders).values(
      [
        {
          id: privateParentId,
          name: "Restricted parent",
          rolesView: [],
          ...readOnly,
        },
        {
          id: intermediateId,
          name: "Inheriting intermediate folder",
          parentId: privateParentId,
        },
        {
          id: inheritedChildId,
          name: "Inheriting child",
          parentId: intermediateId,
        },
        {
          id: sharedChildId,
          name: "Shared child of restricted folder",
          parentId: intermediateId,
          ...writable,
        },
        {
          id: sharedAncestorId,
          name: "Shared ancestor",
          ...writable,
        },
        {
          id: sharedParentId,
          name: "Inheriting shared parent",
          parentId: sharedAncestorId,
        },
        {
          id: privateChildId,
          name: "Private child of shared folder",
          parentId: sharedParentId,
          rolesView: [],
          ...readOnly,
        },
        {
          id: writeDeniedParentId,
          name: "Visible read-only parent",
          rolesView: sharedRoles,
          ...readOnly,
        },
        {
          id: writeAllowedChildId,
          name: "Visible child with write roles",
          parentId: writeDeniedParentId,
          ...writable,
        },
      ].map((folder) => ({ ...folder, userId: owner.user.id, rootFolderId })),
    );
    await db.insert(chatThreads).values(
      [
        {
          id: inheritedThreadId,
          folderId: inheritedChildId,
          title: "Inheriting thread",
        },
        {
          id: sharedChildThreadId,
          folderId: sharedChildId,
          title: "Shared thread in restricted ancestry",
          rolesView: sharedRoles,
          rolesPost: writeRoles,
        },
        {
          id: sharedParentThreadId,
          folderId: sharedParentId,
          title: "Thread in shared parent",
        },
        {
          id: privateChildThreadId,
          folderId: privateChildId,
          title: "Thread in private child",
          rolesView: sharedRoles,
          rolesPost: writeRoles,
        },
        {
          id: writeDeniedThreadId,
          folderId: writeAllowedChildId,
          title: "Visible thread with restricted posting",
          rolesPost: writeRoles,
        },
      ].map((thread) => ({
        ...thread,
        title: `${fixtureTag} ${thread.title}`,
        userId: owner.user.id,
        rootFolderId,
        published: true,
      })),
    );
  });

  afterAll(async () => {
    for (const account of [reader, owner]) {
      if (account) {
        const { id, leadId } = account.user;
        await db.delete(chatThreads).where(eq(chatThreads.userId, id));
        await db.delete(chatFolders).where(eq(chatFolders.userId, id));
        await db.delete(userLeadLinks).where(eq(userLeadLinks.userId, id));
        await db.delete(userRoles).where(eq(userRoles.userId, id));
        await db.delete(users).where(eq(users.id, id));
        await db.delete(leads).where(eq(leads.id, leadId));
      }
    }
  });

  it.each([
    {
      name: "a restriction more than one folder above a thread",
      folderId: inheritedChildId,
      threadId: inheritedThreadId,
      view: false,
      write: false,
    },
    {
      name: "a shared child below a private parent",
      folderId: sharedChildId,
      threadId: sharedChildThreadId,
      view: false,
      write: false,
    },
    {
      name: "roles inherited from a shared parent",
      folderId: sharedParentId,
      threadId: sharedParentThreadId,
      view: true,
      write: true,
    },
    {
      name: "a private child below a shared parent",
      folderId: privateChildId,
      threadId: privateChildThreadId,
      view: false,
      write: false,
    },
    {
      name: "a write restriction in a visible parent",
      folderId: writeAllowedChildId,
      threadId: writeDeniedThreadId,
      view: true,
      write: false,
    },
  ])(
    "enforces folder ancestry for $name",
    async ({ folderId, threadId, view, write }) => {
      const [folder] = await db
        .select()
        .from(chatFolders)
        .where(eq(chatFolders.id, folderId));
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      const guest: JWTPublicPayloadType = {
        isPublic: true,
        leadId: reader.user.leadId,
        roles: [UserPermissionRole.PUBLIC],
      };

      for (const user of [reader.user, guest]) {
        expect(await canViewFolder(user, folder, logger, defaultLocale)).toBe(
          view,
        );
        expect(
          await canViewThread(user, thread, folder, logger, defaultLocale),
        ).toBe(view);
      }
      expect(await canGuestView(folder, {})).toBe(view);
      expect(await isPublicLinkOpenToGuests(folderId)).toBe(view);
      expect(await isPublicLinkOpenToGuests(threadId)).toBe(view);
      expect(
        await canManageFolder(reader.user, folder, logger, defaultLocale),
      ).toBe(write);
      expect(
        await canCreateThreadInFolder(
          reader.user,
          folder,
          logger,
          defaultLocale,
        ),
      ).toBe(write);
      expect(
        await canCreateFolder(
          reader.user,
          rootFolderId,
          logger,
          defaultLocale,
          folderId,
        ),
      ).toBe(write);
      expect(
        await canPostInThread(reader.user, thread, null, logger, defaultLocale),
      ).toBe(write);
      expect(
        await canPostInThread(
          owner.user,
          thread,
          folder,
          logger,
          defaultLocale,
        ),
      ).toBe(true);
      expect(
        await canViewThread(owner.user, thread, folder, logger, defaultLocale),
      ).toBe(true);
    },
  );

  it("gives a guest one answer for missing, hidden and private ids", async () => {
    const hidden = eq(chatThreads.id, sharedParentThreadId);
    const answers: boolean[] = [
      await isPublicLinkOpenToGuests(crypto.randomUUID()),
    ];
    try {
      for (const change of [
        { moderationStatus: ThreadModerationStatus.REMOVED },
        { rootFolderId: DefaultFolderId.PRIVATE, folderId: null },
      ]) {
        await db
          .update(chatThreads)
          .set({
            moderationStatus: ThreadModerationStatus.VISIBLE,
            rootFolderId,
            folderId: sharedParentId,
            ...change,
          })
          .where(hidden);
        answers.push(await isPublicLinkOpenToGuests(sharedParentThreadId));
      }
    } finally {
      await db
        .update(chatThreads)
        .set({
          moderationStatus: ThreadModerationStatus.VISIBLE,
          rootFolderId,
          folderId: sharedParentId,
        })
        .where(hidden);
    }
    expect(answers).toEqual([false, false, false]);
    expect(await isPublicLinkOpenToGuests(sharedParentThreadId)).toBe(true);
  });

  it("still requires the public folder moderation role when its owner creates a subfolder", async () => {
    expect(
      await canCreateFolder(
        owner.user,
        rootFolderId,
        logger,
        defaultLocale,
        inheritedChildId,
      ),
    ).toBe(false);
  });

  it("uses the same restrictions for folder contents and subscriptions", async () => {
    const urlPathParams = { rootFolderId };
    for (const subFolderId of [
      inheritedChildId,
      sharedChildId,
      privateChildId,
    ]) {
      const requestData = { subFolderId };
      expect(
        await sendTestRequest({
          endpoint: folderContentsEndpoints.GET,
          data: requestData,
          urlPathParams,
          user: reader.user,
          toolExecutionContext: undefined,
        }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      expect(
        await FolderContentsRepository.resolveSubscriptionChannel({
          user: reader.user,
          urlPathParams,
          requestData,
          logger,
          locale: defaultLocale,
        }),
      ).toEqual({ kind: "deny" });
    }
    for (const data of [
      { subFolderId: sharedParentId },
      {
        threadIds: [
          inheritedThreadId,
          sharedChildThreadId,
          privateChildThreadId,
          sharedParentThreadId,
        ],
      },
    ]) {
      const result = await sendTestRequest({
        endpoint: folderContentsEndpoints.GET,
        data,
        urlPathParams,
        user: reader.user,
        toolExecutionContext: undefined,
      });
      expect(
        result.success && result.data.items.map((item) => item?.id),
      ).toEqual([sharedParentThreadId]);
    }
    expect(
      await FolderContentsRepository.resolveSubscriptionChannel({
        user: reader.user,
        urlPathParams,
        requestData: { subFolderId: sharedParentId },
        logger,
        locale: defaultLocale,
      }),
    ).toEqual({ kind: "resource", publicFolderRestricted: true });
  });

  it("shows only readable descendants in the public feed", async () => {
    const result = await sendTestRequest({
      endpoint: publicFeedEndpoints.GET,
      data: {
        sortMode: FeedSortMode.NEW,
        page: 1,
        limit: 20,
        search: fixtureTag,
        needsReply: undefined,
      },
      user: {
        isPublic: true,
        leadId: reader.user.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      toolExecutionContext: undefined,
    });
    expect(
      result.success && result.data.items.map((item) => item.id).toSorted(),
    ).toEqual([sharedParentThreadId, writeDeniedThreadId].toSorted());
  });

  it("rejects subfolder updates when an ancestor restricts management", async () => {
    expect(
      await sendTestRequest({
        endpoint: folderUpdateEndpoints.PATCH,
        urlPathParams: { subFolderId: writeAllowedChildId },
        data: { name: "Rejected folder rename" },
        user: reader.user,
        toolExecutionContext: undefined,
      }),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  });

  it("applies ancestor permissions to message subscriptions and replies", async () => {
    const subscriptions: [string, "deny" | "resource"][] = [
      [sharedChildThreadId, "deny"],
      [sharedParentThreadId, "resource"],
    ];
    for (const [threadId, kind] of subscriptions) {
      expect(
        await MessagesRepository.resolveSubscriptionChannel({
          user: reader.user,
          urlPathParams: { threadId },
          logger,
          locale: defaultLocale,
        }),
      ).toEqual(
        kind === "resource" ? { kind, publicFolderRestricted: true } : { kind },
      );
    }
    expect(
      await sendTestRequest({
        endpoint: messageEndpoints.POST,
        urlPathParams: { threadId: writeDeniedThreadId },
        data: {
          rootFolderId,
          role: ChatMessageRole.USER,
          content: "Rejected reply fixture",
        },
        user: reader.user,
        toolExecutionContext: undefined,
      }),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  });

  it("fails closed for missing ancestors and terminates on stored cycles", async () => {
    const folderMap = await loadFolderPermissionMap([sharedChildId]);
    expect(Object.keys(folderMap).toSorted()).toEqual(
      [sharedChildId, intermediateId, privateParentId].toSorted(),
    );
    expect(
      await canViewFolder(
        reader.user,
        {
          ...folderMap[sharedChildId],
          parentId: crypto.randomUUID(),
        },
        logger,
        defaultLocale,
      ),
    ).toBe(false);

    await db
      .update(chatFolders)
      .set({ parentId: sharedChildId })
      .where(eq(chatFolders.id, privateParentId));
    try {
      const cycle = await loadFolderPermissionMap([sharedChildId]);
      expect(Object.keys(cycle)).toHaveLength(3);
      expect(
        await canViewFolder(
          reader.user,
          cycle[sharedChildId],
          logger,
          defaultLocale,
          cycle,
        ),
      ).toBe(false);
    } finally {
      await db
        .update(chatFolders)
        .set({ parentId: null })
        .where(eq(chatFolders.id, privateParentId));
    }
  });
});
