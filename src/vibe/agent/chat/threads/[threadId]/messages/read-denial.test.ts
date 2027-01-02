import { expect, it, mock, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { UserRolesRepository } from "next-vibe/identity/roles/repository";
import { PAGE_BUILD_HEADER_NAME } from "next-vibe/logger/page-build-header";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import type { ChatThread } from "../../../db";
import { ChatMessageRole, ThreadModerationStatus } from "../../../enum";
import { PublicBanRepository } from "../../../moderation/public-ban/repository";
import { scopedTranslation as threadTranslation } from "../i18n";
import { scopedTranslation } from "./i18n";

// The creating browser's lead: none on the shared fixture row.
function creatorLead(): string | null {
  return null;
}
const thread = {
  id: crypto.randomUUID(),
  userId: crypto.randomUUID(),
  leadId: creatorLead(),
  rootFolderId: DefaultFolderId.PRIVATE,
  rolesView: null,
  moderationStatus: ThreadModerationStatus.VISIBLE,
  folderId: null,
};
const limit = mock(
  (): Promise<
    (
      | Pick<ChatThread, keyof typeof thread>
      | { deletedAt: Date }
    )[]
  > => Promise.resolve([thread]),
);
const where = mock((): { limit: typeof limit } => ({ limit }));
// Nobody here opened a share link.
interface OpenedLinks {
  innerJoin: () => OpenedLinks;
  where: () => { limit: () => Promise<never[]> };
}
const openedLinks: OpenedLinks = {
  innerJoin: () => openedLinks,
  where: () => ({ limit: () => Promise.resolve([]) }),
};
const from = mock(
  (): { where: typeof where; innerJoin: () => OpenedLinks } => ({
    where,
    innerJoin: openedLinks.innerJoin,
  }),
);
const select = mock((): { from: typeof from } => ({ from }));
void mock.module("next-vibe/database", () => ({ db: { select } }));

it("records the same owner-only gate for the HTTP and WS reads and keeps it server-side", async () => {
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const request = new NextRequest("https://example.test/api/en-US/messages");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const hasRole = spyOn(UserRolesRepository, "hasRole").mockResolvedValue(
    success(false),
  );
  try {
    const params = { threadId: thread.id };
    const result = await MessagesRepository.listMessages(
      params,
      user,
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
      message: threadTranslation
        .scopedT(defaultLocale)
        .t("get.errors.forbidden.accessRecovery"),
    });
    expect(JSON.stringify(result)).not.toContain("owner-only");
    expect(
      await MessagesRepository.resolveSubscriptionChannel({
        user,
        urlPathParams: params,
        logger,
        locale: defaultLocale,
      }),
    ).toEqual({ kind: "deny", denialPolicy: "private-thread-owner" });
    expect(result.success ? null : httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "chat-thread-read-access",
      evidence: { rootFolder: DefaultFolderId.PRIVATE, hasOwner: true },
    });
    expect(select).toHaveBeenCalledTimes(2);
    expect(hasRole).toHaveBeenCalledTimes(2);
    for (const operation of ["list-messages", "subscribe-messages"]) {
      expect(warn).toHaveBeenCalledWith("[Chat] Thread message access denied", {
        operation,
        gate: "owner-only",
        rootFolder: "private",
        accountOwner: "different-account",
        actor: "authenticated",
        hasParentFolder: false,
        refusalDetail: {
          leadRelationship: "unassigned",
          moderationStatus: thread.moderationStatus,
          parentFolderFound: false,
        },
      });
    }
    expect(
      await MessagesRepository.resolveSubscriptionChannel({
        user: { ...user, id: thread.userId },
        urlPathParams: params,
        logger,
        locale: defaultLocale,
      }),
    ).toEqual({ kind: "user" });
    expect(warn).toHaveBeenCalledTimes(2);
  } finally {
    hasRole.mockRestore();
    warn.mockRestore();
  }
});

it("refuses a customer-supplied assistant role before reading the thread", async () => {
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const calls = select.mock.calls.length;
  const request = new NextRequest("https://example.test/api/en-US/messages", {
    method: "POST",
  });
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
    const denied = await MessagesRepository.createMessage(
      {
        content: "fixture",
        role: ChatMessageRole.ASSISTANT,
        rootFolderId: DefaultFolderId.PRIVATE,
        threadId: thread.id,
      },
      user,
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(denied).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(
      denied.success ? undefined : httpFailureSource(denied)?.denialCode,
    ).toBe("assistant-role-requires-admin");
    expect(warn).toHaveBeenCalledWith(
      "Non-admin attempted to create ASSISTANT message",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          requestedRootFolder: DefaultFolderId.PRIVATE,
          hasReportedPageBuild: false,
        }),
      }),
    );
    expect(select.mock.calls).toHaveLength(calls);
  } finally {
    warn.mockRestore();
  }
});

it("answers a tombstoned thread as gone and counts the owner's stale private read as an outcome", async () => {
  // Prod K4LG7X / 7uIh9G / Nd5A0V: a resumed phone tab kept asking for a
  // private thread its owner had deleted 20-40 minutes earlier.
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const params = { threadId: crypto.randomUUID() };
  const request = new NextRequest("https://example.test/api/en-US/messages");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const tombstone = { deletedAt: new Date(Date.now() - 5_000) };
  // list: thread, tombstone; create: thread, tombstone
  limit
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([tombstone])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([tombstone]);

  try {
    const read = await MessagesRepository.listMessages(
      { ...params, rootFolderId: DefaultFolderId.PRIVATE },
      user,
      t,
      logger,
      defaultLocale,
      { platform: Platform.NEXT_API, request },
    );
    const write = await MessagesRepository.createMessage(
      {
        ...params,
        rootFolderId: DefaultFolderId.PRIVATE,
        role: ChatMessageRole.USER,
        content: "Private fixture text",
      },
      {
        isPublic: true,
        leadId: user.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      t,
      logger,
      defaultLocale,
    );
    for (const result of [read, write]) {
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
        gone: true,
      });
    }
    expect(read.success ? null : httpFailureSource(read)).toEqual({
      stage: "handler-result",
      denialCode: "chat-list-thread-missing",
      evidence: {
        threadDeletion: "deleted-on-this-instance",
        deletionAgeMs: expect.any(Number),
      },
    });
    // The owner's read is counted and the route skips its generic warn row.
    expect(info.mock.calls).toEqual([
      [
        OperationalOutcome.OWN_DELETED_THREAD_REQUESTED,
        {
          operation: "list-messages",
          refusalDetail: {
            requestedRootFolder: DefaultFolderId.PRIVATE,
            threadId: params.threadId,
            platform: Platform.NEXT_API,
            reportedPageBuildId: null,
            hasHttpRequest: true,
            userAgentFamily: "none",
            fetchSite: null,
            fetchMode: null,
            fetchDestination: null,
            threadDeletion: "deleted-on-this-instance",
            deletionAgeMs: expect.any(Number),
          },
          // The only row of the request names its caller.
          httpCaller: expect.objectContaining({ userAgentFamily: "none" }),
        },
      ],
    ]);
    expect(read.success ? null : hasReportedHttpRefusal(read)).toBe(true);
    // A guest cannot own a private thread: still a warning, still gone.
    expect(warn.mock.calls).toEqual([
      [
        "[Chat] Thread missing for message request",
        {
          operation: "create-message",
          actor: "guest",
          refusalDetail: {
            requestedRootFolder: DefaultFolderId.PRIVATE,
            threadId: params.threadId,
            threadDeletion: "deleted-on-this-instance",
            deletionAgeMs: expect.any(Number),
          },
          httpCaller: expect.objectContaining({ userAgentFamily: "none" }),
        },
      ],
    ]);
    expect(write.success ? null : hasReportedHttpRefusal(write)).toBe(true);
    expect(JSON.stringify(warn.mock.calls)).not.toContain(
      "Private fixture text",
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain(
      "Private fixture text",
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("keeps the warning for a tombstoned thread outside the private root folder", async () => {
  const { MessagesRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const request = new NextRequest("https://example.test/api/en-US/messages");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  limit
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ deletedAt: new Date(Date.now() - 5_000) }]);
  try {
    const result = await MessagesRepository.listMessages(
      { threadId: crypto.randomUUID(), rootFolderId: DefaultFolderId.SHARED },
      {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [],
      },
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      { platform: Platform.NEXT_API, request },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
      gone: true,
    });
    expect(info).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[Chat] Thread missing for message request",
      expect.objectContaining({ operation: "list-messages" }),
    );
    expect(result.success ? null : hasReportedHttpRefusal(result)).toBe(true);
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("answers the owner's deleted private thread as gone on the branch path read", async () => {
  const { pathRepository } = await import("./path/repository");
  const { scopedTranslation: pathTranslation } = await import("./path/i18n");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const threadId = crypto.randomUUID();
  limit
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ deletedAt: new Date(Date.now() - 5_000) }])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const { t } = pathTranslation.scopedT(defaultLocale);
  try {
    const gone = await pathRepository.getPath(
      { threadId },
      { rootFolderId: DefaultFolderId.PRIVATE },
      user,
      t,
      logger,
      defaultLocale,
    );
    const notYetWritten = await pathRepository.getPath(
      { threadId },
      { rootFolderId: DefaultFolderId.PRIVATE },
      user,
      t,
      logger,
      defaultLocale,
    );
    expect(gone).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
      gone: true,
    });
    expect(gone.success ? null : hasReportedHttpRefusal(gone)).toBe(true);
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.OWN_DELETED_THREAD_REQUESTED,
      expect.objectContaining({ operation: "get-path" }),
    );
    expect(notYetWritten).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(notYetWritten).not.toHaveProperty("gone");
    expect(
      notYetWritten.success ? null : hasReportedHttpRefusal(notYetWritten),
    ).toBe(false);
    expect(warn).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it.each([
  {
    state: "no-local-tombstone",
    mockTombstone: () => limit.mockResolvedValueOnce([]),
  },
  {
    state: "lookup-failed",
    mockTombstone: () =>
      limit.mockRejectedValueOnce(new Error("Fixture lookup failure")),
  },
])(
  "keeps the message-list 404 when deletion evidence is $state",
  async ({ state, mockTombstone }) => {
    const { MessagesRepository } = await import("./repository");
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [],
    };
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const threadId = crypto.randomUUID();
    const referringThreadId =
      state === "no-local-tombstone" ? threadId : crypto.randomUUID();
    const request = new NextRequest(
      new URL("/api/en-US/messages", coreEnv.NEXT_PUBLIC_APP_URL),
      {
        headers: {
          referer: new URL(
            `/en-US/threads/private/${referringThreadId}?secret=do-not-log`,
            coreEnv.NEXT_PUBLIC_APP_URL,
          ).href,
        },
      },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    limit.mockResolvedValueOnce([]);
    mockTombstone();
    try {
      const result = await MessagesRepository.listMessages(
        {
          threadId,
          rootFolderId: DefaultFolderId.PRIVATE,
        },
        user,
        t,
        logger,
        defaultLocale,
        { platform: Platform.NEXT_API, request },
      );
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
        message: t("get.errors.notFound.title"),
      });
      const deletionEvidence = {
        threadDeletion: state,
        deletionAgeMs: null,
        threadTargetTag: expect.stringMatching(/^[0-9a-f]{16}$/u),
      };
      expect(result.success ? null : httpFailureSource(result)).toEqual({
        stage: "handler-result",
        denialCode: "chat-list-thread-missing",
        evidence: deletionEvidence,
      });
      expect(warn).toHaveBeenCalledWith(
        "[Chat] Thread missing for message request",
        expect.objectContaining({
          operation: "list-messages",
          refusalDetail: expect.objectContaining({
            ...deletionEvidence,
            refererThreadMatch: state === "no-local-tombstone",
            refererPresent: true,
          }),
        }),
      );
      expect(JSON.stringify(warn.mock.calls)).not.toContain("do-not-log");
      // Not persisted yet (or unknown): the client keeps waiting for it.
      expect(result).not.toHaveProperty("gone");
      expect(info).not.toHaveBeenCalled();
      expect(result.success ? null : hasReportedHttpRefusal(result)).toBe(true);
    } finally {
      warn.mockRestore();
      info.mockRestore();
    }
  },
);

it("reports an incognito list received on the server before reading the database", async () => {
  const { MessagesRepository } = await import("./repository");
  select.mockClear();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const pageBuild = "c07ca1e49638cb708eb5b41a9087819500eff44f";
  try {
    const result = await MessagesRepository.listMessages(
      { threadId: thread.id, rootFolderId: DefaultFolderId.INCOGNITO },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      {
        platform: Platform.NEXT_API,
        request: {
          headers: new Headers({
            [PAGE_BUILD_HEADER_NAME]: pageBuild,
            "user-agent": "Firefox/140.0 private-user-agent-fixture",
            cookie: "session=private-cookie-fixture",
          }),
        },
      },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
      message: scopedTranslation
        .scopedT(defaultLocale)
        .t("get.errors.forbidden.incognitoNotAllowed"),
    });
    expect(select).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[Chat] Incognito message list reached the server route",
      {
        operation: "list-messages",
        actor: "guest",
        refusalDetail: {
          platform: Platform.NEXT_API,
          hasHttpRequest: true,
          reportedPageBuildId: pageBuild,
          userAgentFamily: "firefox",
        },
      },
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private-");
  } finally {
    warn.mockRestore();
  }
});

it("counts an incognito list from a script posing as Chrome, not a warning", async () => {
  // Prod G_VwTHDTiccVIsmw 2026-12-19 06:19: a bearer guest GET with a Chrome
  // user agent and no Origin, Referer, Sec-Fetch-* or page build header.
  const { MessagesRepository } = await import("./repository");
  select.mockClear();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const request = new NextRequest(
    `https://example.test/api/en-GLOBAL/agent/chat/threads/${thread.id}/messages?rootFolderId=incognito`,
    {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        authorization: "Bearer fixture",
        cookie: "lead_id=fixture",
      },
    },
  );
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
    const result = await MessagesRepository.listMessages(
      { threadId: thread.id, rootFolderId: DefaultFolderId.INCOGNITO },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      { platform: Platform.NEXT_API, request },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(select).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalledWith(
      "[Chat] Incognito message list reached the server route",
      expect.anything(),
    );
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
      expect.objectContaining({
        reason: "[Chat] Incognito message list reached the server route",
        operation: "list-messages",
      }),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("counts a model's read of an incognito thread as an outcome, not a warning", async () => {
  // Prod 12-08 02:01: a guest model called thread-messages for its incognito
  // thread through execute-tool; the refusal went back as its tool result.
  const { MessagesRepository } = await import("./repository");
  select.mockClear();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  try {
    const result = await MessagesRepository.listMessages(
      { threadId: thread.id, rootFolderId: DefaultFolderId.INCOGNITO },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      { platform: Platform.AI },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(select).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.MODEL_THREAD_READ_REFUSED,
      expect.objectContaining({
        reason: "[Chat] Incognito message list reached the server route",
        actor: "guest",
      }),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("counts a denied thread read from curl and keeps the warning for our clients", async () => {
  // Prod cKXCCa1vB09Ruz9t: curl with a cookie jar walking thread-messages,
  // thread-export and rename-thread for another account's private thread.
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const hasRole = spyOn(UserRolesRepository, "hasRole").mockResolvedValue(
    success(false),
  );
  const read = async (
    headers: Record<string, string>,
  ): Promise<{
    warn: ReturnType<typeof spyOn>;
    info: ReturnType<typeof spyOn>;
  }> => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const request = new NextRequest(
      `https://example.test/api/en-US/agent/chat/threads/${thread.id}/messages`,
      { headers },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const result = await MessagesRepository.listMessages(
      { threadId: thread.id },
      user,
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    return { warn, info };
  };
  try {
    const curl = await read({
      "user-agent": "curl/8.22.0",
      cookie: "lead_id=fixture",
    });
    expect(curl.warn).not.toHaveBeenCalledWith(
      "[Chat] Thread message access denied",
      expect.anything(),
    );
    expect(curl.info).toHaveBeenCalledWith(
      "API request from an HTTP tool like curl rejected",
      expect.objectContaining({
        operation: "list-messages",
        gate: "owner-only",
      }),
    );

    const ourPage = await read({
      "user-agent": "curl/8.22.0",
      [PAGE_BUILD_HEADER_NAME]: "1515ede70bf1a672784e5ccf531de25ac3122740",
    });
    expect(ourPage.warn).toHaveBeenCalledWith(
      "[Chat] Thread message access denied",
      expect.objectContaining({ operation: "list-messages" }),
    );
  } finally {
    hasRole.mockRestore();
  }
});

it("counts another account's read of a private thread created in another browser", async () => {
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const hasRole = spyOn(UserRolesRepository, "hasRole").mockResolvedValue(
    success(false),
  );
  limit.mockResolvedValueOnce([{ ...thread, leadId: crypto.randomUUID() }]);
  try {
    const result = await MessagesRepository.listMessages(
      { threadId: thread.id },
      user,
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    const { hasReportedHttpRefusal } =
      await import("next-vibe/logger/security-event");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(hasReportedHttpRefusal(result)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
      expect.objectContaining({
        gate: "owner-only",
        refusalDetail: expect.objectContaining({
          leadRelationship: "different-lead",
        }),
      }),
    );
    expect(warn).not.toHaveBeenCalledWith(
      "[Chat] Thread message access denied",
      expect.anything(),
    );
  } finally {
    hasRole.mockRestore();
    warn.mockRestore();
    info.mockRestore();
  }
});

it("counts another account's read of a shared-root thread created in another browser", async () => {
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const hasRole = spyOn(UserRolesRepository, "hasRole").mockResolvedValue(
    success(false),
  );
  const ban = spyOn(PublicBanRepository, "activeReason").mockResolvedValue(
    success(null),
  );
  limit.mockResolvedValueOnce([
    {
      ...thread,
      rootFolderId: DefaultFolderId.SHARED,
      leadId: crypto.randomUUID(),
    },
  ]);
  try {
    const result = await MessagesRepository.listMessages(
      { threadId: thread.id },
      user,
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const { hasReportedHttpRefusal } =
      await import("next-vibe/logger/security-event");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(hasReportedHttpRefusal(result)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
      expect.objectContaining({
        gate: "owner-only",
        refusalDetail: expect.objectContaining({
          leadRelationship: "different-lead",
        }),
      }),
    );
    expect(warn).not.toHaveBeenCalledWith(
      "[Chat] Thread message access denied",
      expect.anything(),
    );
  } finally {
    hasRole.mockRestore();
    ban.mockRestore();
    warn.mockRestore();
    info.mockRestore();
  }
});

it("tells a guest page holding an account's private thread to sign in, counted", async () => {
  const { MessagesRepository } = await import("./repository");
  const { SIGN_IN_REQUIRED_CHANNEL } =
    await import("next-vibe/core/route/handler-realtime");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  try {
    expect(
      await MessagesRepository.resolveSubscriptionChannel({
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        urlPathParams: { threadId: thread.id },
        logger,
        locale: defaultLocale,
      }),
    ).toEqual(SIGN_IN_REQUIRED_CHANNEL);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
      expect.objectContaining({
        operation: "subscribe-messages",
        actor: "guest",
      }),
    );
    expect(warn).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it.each([DefaultFolderId.REMOTE, DefaultFolderId.BACKGROUND])(
  "offers sign-in recovery for a %s thread only to its own guest lead",
  async (rootFolderId) => {
    const { MessagesRepository } = await import("./repository");
    const { SIGN_IN_REQUIRED_CHANNEL } =
      await import("next-vibe/core/route/handler-realtime");
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const leadId = crypto.randomUUID();
    const automationThread = { ...thread, leadId, rootFolderId };
    const resolveFor = (guestLeadId: string): ReturnType<
      typeof MessagesRepository.resolveSubscriptionChannel
    > =>
      MessagesRepository.resolveSubscriptionChannel({
        user: {
          isPublic: true,
          leadId: guestLeadId,
          roles: [UserPermissionRole.PUBLIC],
        },
        urlPathParams: { threadId: thread.id },
        logger,
        locale: defaultLocale,
      });

    try {
      limit.mockResolvedValueOnce([automationThread]);
      expect(await resolveFor(leadId)).toEqual(SIGN_IN_REQUIRED_CHANNEL);
      expect(warn).toHaveBeenCalledWith(
        "[Chat] Thread message access denied",
        expect.objectContaining({
          operation: "subscribe-messages",
          gate: "owner-only",
          rootFolder: rootFolderId,
        }),
      );

      limit.mockResolvedValueOnce([automationThread]);
      expect(await resolveFor(crypto.randomUUID())).toEqual({ kind: "deny" });

      limit.mockResolvedValueOnce([
        {
          ...automationThread,
          moderationStatus: ThreadModerationStatus.REMOVED,
        },
      ]);
      expect(await resolveFor(leadId)).toEqual({ kind: "deny" });
    } finally {
      warn.mockRestore();
    }
  },
);

it("counts cross-account private thread reads on thread-get and vote-get with typed denial codes (prod Bp-FawEcvYk7kFG0 / Pjp2RS1pnfJoNQfb)", async () => {
  const { ThreadByIdRepository } = await import("../repository");
  const { ThreadVoteRepository } = await import("../vote/repository");
  const { scopedTranslation: voteT } = await import("../vote/i18n");
  const { hasReportedHttpRefusal, httpFailureSource } =
    await import("next-vibe/logger/security-event");
  const { UserRolesRepository } =
    await import("next-vibe/identity/roles/repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const hasRole = spyOn(UserRolesRepository, "hasRole").mockResolvedValue(
    success(false),
  );
  const foreignPrivateThread = { ...thread, leadId: crypto.randomUUID() };
  try {
    limit.mockResolvedValueOnce([foreignPrivateThread]);
    const threadResult = await ThreadByIdRepository.getThreadById(
      thread.id,
      user,
      defaultLocale,
      logger,
    );
    expect(threadResult).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    if (!threadResult.success) {
      expect(httpFailureSource(threadResult)).toMatchObject({
        stage: "handler-result",
        denialCode: "chat-thread-read-access",
      });
      expect(hasReportedHttpRefusal(threadResult)).toBe(true);
    }

    limit.mockResolvedValueOnce([foreignPrivateThread]);
    const voteResult = await ThreadVoteRepository.accessVote(
      thread.id,
      user,
      voteT.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      null,
    );
    expect(voteResult).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!voteResult.success) {
      expect(httpFailureSource(voteResult)).toMatchObject({
        stage: "handler-result",
        denialCode: "thread-vote-thread-read-access",
      });
      expect(hasReportedHttpRefusal(voteResult)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
      expect.objectContaining({ operation: "get-thread" }),
    );
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
      expect.objectContaining({ operation: "read-votes" }),
    );
    expect(warn).not.toHaveBeenCalled();

    const { ChatFileRepository } =
      await import("../../files/[threadId]/[filename]/repository");
    const { scopedTranslation: fileT } =
      await import("../../files/[threadId]/[filename]/i18n");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      limit.mockResolvedValueOnce([foreignPrivateThread]);
      const fileResult = await ChatFileRepository.getFileResponse(
        { threadId: thread.id, filename: "clip.png" },
        user,
        logger,
        fileT.scopedT(defaultLocale).t,
        defaultLocale,
        new NextRequest(
          `https://example.test/api/en-GLOBAL/vibe/agent/chat/threads/files/${thread.id}/clip.png`,
          {
            headers: {
              "sec-fetch-dest": "image",
              "sec-fetch-site": "same-origin",
            },
          },
        ),
      );
      expect(fileResult).toMatchObject({ success: false });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
        expect.objectContaining({ operation: "read-file" }),
      );
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  } finally {
    hasRole.mockRestore();
    warn.mockRestore();
    info.mockRestore();
  }
});

it("answers tombstoned private thread-get with gone and counts it as OWN_DELETED_THREAD_REQUESTED (prod b0W3c1W776mVdpyM)", async () => {
  const { ThreadByIdRepository } = await import("../repository");
  const { hasReportedHttpRefusal, httpFailureSource } =
    await import("next-vibe/logger/security-event");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  try {
    // 1. Tombstoned private thread -> gone: true + OWN_DELETED_THREAD_REQUESTED
    limit.mockResolvedValueOnce([]);
    limit.mockResolvedValueOnce([
      { deletedAt: new Date(Date.now() - 180_000) },
    ]);
    const deletedResult = await ThreadByIdRepository.getThreadById(
      thread.id,
      user,
      defaultLocale,
      logger,
      DefaultFolderId.PRIVATE,
    );
    expect(deletedResult).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
      gone: true,
    });
    if (!deletedResult.success) {
      expect(httpFailureSource(deletedResult)).toMatchObject({
        stage: "handler-result",
        denialCode: "chat-thread-not-found",
        evidence: expect.objectContaining({
          threadDeletion: "deleted-on-this-instance",
        }),
      });
      expect(hasReportedHttpRefusal(deletedResult)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.OWN_DELETED_THREAD_REQUESTED,
      expect.objectContaining({
        operation: "get-thread",
        refusalDetail: expect.objectContaining({
          requestedRootFolder: DefaultFolderId.PRIVATE,
          threadId: thread.id,
          threadDeletion: "deleted-on-this-instance",
        }),
      }),
    );
    expect(warn).not.toHaveBeenCalled();

    // 2. Missing thread without a local tombstone -> stays unreported 404 without gone
    info.mockClear();
    limit.mockResolvedValueOnce([]);
    limit.mockResolvedValueOnce([]);
    const unknownResult = await ThreadByIdRepository.getThreadById(
      thread.id,
      user,
      defaultLocale,
      logger,
      DefaultFolderId.PRIVATE,
    );
    expect(unknownResult).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!unknownResult.success) {
      const threadTargetTag = new Bun.CryptoHasher("sha256")
        .update(thread.id)
        .digest("hex")
        .slice(0, 16);
      expect(unknownResult.gone).toBeUndefined();
      expect(httpFailureSource(unknownResult)).toMatchObject({
        stage: "handler-result",
        denialCode: "chat-thread-not-found",
        evidence: {
          threadDeletion: "no-local-tombstone",
          threadTargetTag,
        },
      });
      expect(hasReportedHttpRefusal(unknownResult)).toBe(false);
      const request = new NextRequest(
        `${coreEnv.NEXT_PUBLIC_APP_URL}/api/${defaultLocale}/vibe/agent/chat/threads/${thread.id}`,
        {
          headers: {
            [PAGE_BUILD_HEADER_NAME]:
              "51c025510e38b5c565cfef971c87abf3a9bd2736",
          },
        },
      );
      expect(
        wrapErrorResponse(unknownResult, logger, defaultLocale, null, request)
          .status,
      ).toBe(404);
      expect(warn.mock.calls).toEqual([
        [
          expect.stringContaining("API Error"),
          expect.objectContaining({
            occurrenceEvidence: expect.objectContaining({ threadTargetTag }),
          }),
        ],
      ]);
      expect(JSON.stringify(warn.mock.calls)).not.toContain(thread.id);
    }
    expect(info).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("counts foreign script missing-thread message list probes at info instead of warn", async () => {
  const { MessagesRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const request = new NextRequest(
    "https://example.test/api/en-GLOBAL/vibe/agent/chat/threads/missing/messages",
    {
      headers: {
        "user-agent": "curl/8.5.0",
      },
    },
  );
  setHttpSecurityContext(logger, request.headers, undefined, request);
  limit.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
  try {
    const result = await MessagesRepository.listMessages(
      {
        threadId: crypto.randomUUID(),
        rootFolderId: DefaultFolderId.PRIVATE,
      },
      {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [],
      },
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      { platform: Platform.NEXT_API, request },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED,
      expect.objectContaining({
        reason: "[Chat] Thread missing for message request",
        operation: "list-messages",
        actor: "authenticated",
      }),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("counts an unknown thread whose address a person opened (prod K4LG7XX232rUITQz)", async () => {
  const { MessagesRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const request = new NextRequest(
    "https://example.test/api/en-GLOBAL/vibe/agent/chat/threads/missing/messages",
    {
      headers: {
        "user-agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
        "accept-language": "en",
        "sec-fetch-site": "none",
        "sec-fetch-mode": "navigate",
        "sec-fetch-dest": "document",
      },
    },
  );
  setHttpSecurityContext(logger, request.headers, undefined, request);
  limit.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
  try {
    const result = await MessagesRepository.listMessages(
      {
        threadId: crypto.randomUUID(),
        rootFolderId: DefaultFolderId.PRIVATE,
      },
      {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [],
      },
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
      { platform: Platform.NEXT_API, request },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.UNKNOWN_THREAD_ADDRESS_OPENED,
      expect.objectContaining({
        reason: "[Chat] Thread missing for message request",
        operation: "list-messages",
        actor: "authenticated",
      }),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});
