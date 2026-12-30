import { expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { takeOccurrenceEvidence } from "next-vibe/logger/db-persist";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { cortexDownloadUrl } from "../_shared/document-download";
import { CortexNodeType, CortexProtectionMode } from "../enum";
import * as cortexRepository from "../repository";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { CortexReadRepository } from "./repository";

const user: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

it("reports the rejected path class or directory lookup without storing the path", async () => {
  const directory = "/documents/private-fixture";
  const rejected = "/documents/private%fixture";
  const timestamp = new Date();
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue({
    id: "00000000-0000-4000-8000-000000000003",
    userId: user.id,
    path: directory,
    nodeType: CortexNodeType.DIR,
    content: null,
    size: 0,
    viewType: null,
    icon: null,
    frontmatter: {},
    tags: [],
    sortOrder: 0,
    embedding: null,
    contentHash: null,
    syncPolicy: null,
    syncId: null,
    protectionMode: CortexProtectionMode.NONE,
    isDeleted: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    for (const { path, message, denialCode } of [
      { path: rejected, message: t("get.errors.pathEncoding"), denialCode: undefined },
      {
        path: directory,
        message: t("get.errors.isDirectory", { path: directory }),
        denialCode: "cortex-read-directory",
      },
    ]) {
      const result = await CortexReadRepository.readFile({
        user,
        userId: user.id,
        path,
        locale: defaultLocale,
        logger,
        t,
      });
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message,
      });
      if (!result.success && denialCode) {
        expect(httpFailureSource(result)?.denialCode).toBe(denialCode);
      }
    }

    expect(getNode).toHaveBeenCalledTimes(1);
    const encoded = await CortexReadRepository.readOrDownload({
      user,
      userId: user.id,
      path: "/documents/private%20fixture.md",
      locale: defaultLocale,
      platform: Platform.NEXT_API,
      request: new Request("https://example.test/api/cortex-read", {
        headers: { referer: `https://example.test/${defaultLocale}/cortex` },
      }),
      logger,
      t,
    });
    expect(encoded).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("get.errors.pathEncoding"),
    });
    const pathWarning = "Cortex read rejected invalid file path";
    expect(warn.mock.calls.map(([message]) => message)).toEqual([
      pathWarning,
      pathWarning,
    ]);
    const pathError = "sql-like-wildcard";
    const meta = [{ endpoint: "cortex-read", pathError }];
    expect(
      warn.mock.calls.map(([, ...metadata]) => takeOccurrenceEvidence(metadata)),
    ).toEqual([
      {
        meta,
        evidence: {
          pathError,
          platform: null,
          workspaceLink: null,
          hasMalformedPercentEscape: true,
        },
      },
      {
        meta,
        evidence: {
          pathError,
          platform: Platform.NEXT_API,
          workspaceLink: "absent",
          hasMalformedPercentEscape: false,
        },
      },
    ]);
    // A folder read is answered with a message naming cortex-list, counted.
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.CORTEX_READ_DIRECTORY_REFUSED,
      { endpoint: "cortex-read" },
    );
  } finally {
    getNode.mockRestore();
    warn.mockRestore();
    info.mockRestore();
  }
});

it("leaves cortex-list out of the folder hint when the run cannot call it", async () => {
  const directory = "/documents/private-fixture";
  const timestamp = new Date();
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue({
    id: "00000000-0000-4000-8000-000000000004",
    userId: user.id,
    path: directory,
    nodeType: CortexNodeType.DIR,
    content: null,
    size: 0,
    viewType: null,
    icon: null,
    frontmatter: {},
    tags: [],
    sortOrder: 0,
    embedding: null,
    contentHash: null,
    syncPolicy: null,
    syncId: null,
    protectionMode: CortexProtectionMode.NONE,
    isDeleted: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const read = (
    availableToolsOverride: Array<{
      toolId: string;
      requiresConfirmation: boolean;
    }>,
    path: string,
  ): ReturnType<typeof CortexReadRepository.readFile> =>
    CortexReadRepository.readFile({
      user,
      userId: user.id,
      path,
      locale: defaultLocale,
      logger,
      t,
      toolExecutionContext: {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        rootFolderId: DefaultFolderId.BACKGROUND,
        availableToolsOverride,
      },
    });
  try {
    const readOnly = [{ toolId: "cortex-read", requiresConfirmation: false }];
    expect(await read(readOnly, directory)).toMatchObject({
      success: false,
      message: t("get.errors.isDirectoryNoList", { path: directory }),
    });
    expect(
      await read(readOnly, "/documents/private%fixture"),
    ).toMatchObject({
      success: false,
      message: t("get.errors.pathEncodingNoList"),
    });
    expect(
      await read(
        [...readOnly, { toolId: "cortex-list", requiresConfirmation: false }],
        directory,
      ),
    ).toMatchObject({
      success: false,
      message: t("get.errors.isDirectory", { path: directory }),
    });
  } finally {
    getNode.mockRestore();
    info.mockRestore();
    warn.mockRestore();
  }
});

it("reads an underscored path or its download URL under the caller's account", async () => {
  const path = "/documents/private_fixture.md";
  const content = "Underscore path content";
  const timestamp = new Date();
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue({
    id: crypto.randomUUID(),
    userId: user.id,
    path,
    nodeType: CortexNodeType.FILE,
    content,
    size: Buffer.byteLength(content, "utf8"),
    viewType: null,
    icon: null,
    frontmatter: {},
    tags: [],
    sortOrder: 0,
    embedding: null,
    contentHash: null,
    syncPolicy: null,
    syncId: null,
    protectionMode: CortexProtectionMode.NONE,
    isDeleted: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    for (const input of [
      path,
      cortexDownloadUrl(coreEnv.NEXT_PUBLIC_APP_URL, defaultLocale, path),
      cortexDownloadUrl("", defaultLocale, path),
    ]) {
      expect(
        await CortexReadRepository.readOrDownload({
          user,
          userId: user.id,
          path: input,
          locale: defaultLocale,
          logger,
          t,
        }),
      ).toMatchObject({
        success: true,
        data: {
          responsePath: path,
          content,
          size: Buffer.byteLength(content, "utf8"),
        },
      });
    }
    expect(getNode).toHaveBeenCalledWith(user.id, path);
    expect(getNode).toHaveBeenCalledTimes(3);
    expect(warn).not.toHaveBeenCalled();
  } finally {
    getNode.mockRestore();
    warn.mockRestore();
  }
});

it("reads a one-based excerpt and keeps the full document size", async () => {
  const path = "/documents/range-fixture";
  const content = "First\nSecond\nThird\nFourth";
  const timestamp = new Date();
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue({
    id: crypto.randomUUID(),
    userId: user.id,
    path,
    nodeType: CortexNodeType.FILE,
    content,
    size: Buffer.byteLength(content, "utf8"),
    viewType: null,
    icon: null,
    frontmatter: {},
    tags: [],
    sortOrder: 0,
    embedding: null,
    contentHash: null,
    syncPolicy: null,
    syncId: null,
    protectionMode: CortexProtectionMode.NONE,
    isDeleted: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const request = definition.GET.requestSchema.parse({
    path,
    startLine: "2",
    maxLines: "2",
  });
  try {
    expect(
      await CortexReadRepository.readFile({
        ...request,
        user,
        userId: user.id,
        locale: defaultLocale,
        logger,
        t,
      }),
    ).toMatchObject({
      success: true,
      data: {
        content: "Second\nThird",
        size: Buffer.byteLength(content, "utf8"),
        truncated: true,
      },
    });
  } finally {
    getNode.mockRestore();
  }
});

it("offers actual nearby paths only when the AI can list and distinguishes a lookup failure", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const request = new NextRequest("https://example.test/fixture");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const read = (
    toolExecutionContext?: Parameters<
      typeof CortexReadRepository.readFile
    >[0]["toolExecutionContext"],
  ): ReturnType<typeof CortexReadRepository.readFile> =>
    CortexReadRepository.readFile({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: "/documents/absent.md",
      logger,
      t,
      toolExecutionContext,
    });
  const node = spyOn(cortexRepository, "getNode").mockResolvedValue(null);
  const removed = spyOn(
    cortexRepository,
    "getRemovedTemplatePaths",
  ).mockResolvedValue(new Set());
  const lookup = spyOn(cortexRepository, "findFilesByName")
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockRejectedValueOnce(new Error("private diagnostic"));
  const listFiles = spyOn(cortexRepository, "listChildFilePaths")
    .mockResolvedValue(["/documents/existing.md"]);
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const missing = await read();
    expect(missing.success).toBe(false);
    if (!missing.success) {
      expect(missing.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
      // The answer names the folder to list, not a bare "Not Found".
      expect(String(missing.message)).toBe(
        "There is no file at /documents/absent.md and no file named absent.md. Call cortex-list with path /documents to see what is there, then read the exact path.",
      );
      expect(httpFailureSource(missing)?.evidence).toEqual({
        reason: "no-filename-match",
        candidateCount: 0,
        listToolCallable: true,
      });
    }
    const restricted = await read({
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      rootFolderId: DefaultFolderId.BACKGROUND,
      availableToolsOverride: [
        { toolId: "cortex-read", requiresConfirmation: false },
      ],
    });
    expect(restricted).toMatchObject({
      success: false,
      message: t("get.errors.notFound.noMatchNoList", {
        path: "/documents/absent.md",
        name: "absent.md",
      }),
    });
    if (!restricted.success) {
      expect(httpFailureSource(restricted)?.evidence).toMatchObject({
        reason: "no-filename-match",
        candidateCount: 0,
        listToolCallable: false,
      });
    }
    expect(listFiles).not.toHaveBeenCalled();
    const listed = await read({
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      rootFolderId: DefaultFolderId.BACKGROUND,
      availableToolsOverride: [
        { toolId: "cortex-read", requiresConfirmation: false },
        { toolId: "cortex-list", requiresConfirmation: false },
      ],
    });
    expect(listed).toMatchObject({
      success: false,
      message: expect.stringContaining("/documents/existing.md"),
    });
    if (!listed.success) {
      expect(httpFailureSource(listed)?.evidence).toMatchObject({
        reason: "no-filename-match",
        suggestedFileCount: 1,
      });
    }
    const workspaceRead = await CortexReadRepository.readOrDownload({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: "/documents/absent.md",
      request: new Request("https://example.test/api/cortex-read", {
        headers: {
          referer: `https://example.test/${defaultLocale}/cortex?path=%2Fdocuments%2Fabsent.md`,
        },
      }),
      logger,
      t,
    });
    expect(workspaceRead).toMatchObject({ success: false });
    if ("success" in workspaceRead && !workspaceRead.success) {
      expect(httpFailureSource(workspaceRead)?.evidence).toEqual({
        reason: "no-filename-match",
        candidateCount: 0,
        listToolCallable: true,
        workspaceLink: "matches",
      });
    }
    const failed = await read();
    expect(failed.success).toBe(false);
    if (!failed.success) {
      expect(failed.errorType).toBe(ErrorResponseTypes.DATABASE_ERROR);
      expect(httpFailureSource(failed)?.denialCode).toBe(
        "cortex-read-filename-lookup-failed",
      );
    }
    expect(logged.mock.calls).toEqual([
      [
        "Cortex read filename lookup failed",
        { endpoint: "cortex-read", errorName: "Error" },
      ],
    ]);
  } finally {
    logged.mockRestore();
    lookup.mockRestore();
    listFiles.mockRestore();
    removed.mockRestore();
    node.mockRestore();
  }
});

it("auto-resolves a unique lenient filename match in the exact same folder", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const canonicalPath = "/memories/context/meeting-notes.md";
  const timestamp = new Date();
  const node = spyOn(cortexRepository, "getNode")
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({
      id: crypto.randomUUID(),
      userId: user.id,
      path: canonicalPath,
      nodeType: CortexNodeType.FILE,
      content: "Notes body",
      size: 10,
      viewType: null,
      icon: null,
      frontmatter: {},
      tags: [],
      sortOrder: 0,
      embedding: null,
      contentHash: null,
      syncPolicy: null,
      syncId: null,
      protectionMode: CortexProtectionMode.NONE,
      isDeleted: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  const removed = spyOn(
    cortexRepository,
    "getRemovedTemplatePaths",
  ).mockResolvedValue(new Set());
  const lookup = spyOn(cortexRepository, "findFilesByName").mockResolvedValue([
    canonicalPath,
  ]);
  try {
    const result = await CortexReadRepository.readFile({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: "/memories/context/meeting_notes",
      logger,
      t,
    });
    expect(result).toMatchObject({
      success: true,
      data: {
        responsePath: canonicalPath,
        content: "Notes body",
      },
    });
  } finally {
    lookup.mockRestore();
    removed.mockRestore();
    node.mockRestore();
  }
});
