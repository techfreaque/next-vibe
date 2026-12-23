import { expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { CORTEX_LIST_ALIAS, CORTEX_WRITE_ALIAS } from "../constants";
import { CortexNodeType, CortexProtectionMode } from "../enum";
import * as cortexRepository from "../repository";
import definition from "./definition";
import { resolveEditReplacement } from "./edit-params";
import { scopedTranslation } from "./i18n";
import { CortexEditRepository } from "./repository";

it("shows existing sibling files only when the AI may list the folder", async () => {
  const user: JwtPrivatePayloadType = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
  const folder = "/documents/notes";
  const existingFile = `${folder}/existing.md`;
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue(null);
  const templates = spyOn(cortexRepository, "getVirtualTemplateEntries").mockResolvedValue([]);
  const byName = spyOn(cortexRepository, "findFilesByName")
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockRejectedValueOnce(new Error("Fixture query contains a private filename"));
  const listFiles = spyOn(cortexRepository, "listChildFilePaths").mockResolvedValue([existingFile]);
  const mayList = spyOn(ExecuteToolGuards, "isToolCallable")
    .mockResolvedValueOnce(true)
    .mockResolvedValueOnce(false);
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const edit = {
    user,
    userId: user.id,
    locale: defaultLocale,
    path: `${folder}/missing.md`,
    find: "Before",
    replace: "After",
    logger,
    t,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    platform: Platform.AI,
  };
  try {
    const allowed = await CortexEditRepository.editFile(edit);
    expect(allowed).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    if (!allowed.success) {
      expect(allowed.message).toContain(existingFile);
      expect(httpFailureSource(allowed)).toEqual({
        stage: "handler-result",
        denialCode: "cortex-edit-target-not-found",
        evidence: { reason: "no-filename-match", byName: false, suggestedFileCount: 1 },
      });
    }
    expect(listFiles).toHaveBeenCalledWith(user.id, folder, 12);
    const denied = await CortexEditRepository.editFile(edit);
    expect(denied).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    if (!denied.success) {
      expect(denied.message).not.toContain(existingFile);
      expect(httpFailureSource(denied)?.evidence).toEqual({
        reason: "no-filename-match",
        byName: false,
        suggestedFileCount: 0,
      });
    }
    const error = spyOn(logger, "error").mockImplementation(() => {});
    try {
      const unavailable = await CortexEditRepository.editFile(edit);
      expect(unavailable).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
      if (!unavailable.success) {
        expect(unavailable.message).not.toContain(CORTEX_WRITE_ALIAS);
        expect(httpFailureSource(unavailable)?.denialCode).toBe(
          "cortex-edit-filename-lookup-failed",
        );
      }
      expect(error).toHaveBeenCalledWith(
        "Cortex edit filename lookup failed",
        expect.objectContaining({ endpoint: "cortex-edit", errorType: "Error" }),
      );
      expect(JSON.stringify(error.mock.calls)).not.toContain("private filename");
    } finally {
      error.mockRestore();
    }
    expect(listFiles).toHaveBeenCalledTimes(1);
  } finally {
    getNode.mockRestore();
    templates.mockRestore();
    byName.mockRestore();
    listFiles.mockRestore();
    mayList.mockRestore();
  }
});

it("uses the supplied replacement text when unused edit fields arrive as null", () => {
  const parsed = definition.PATCH.requestSchema.parse({
    path: "/documents/fixture.md",
    find: "Before",
    replace: null,
    startLine: null,
    newContent: "After",
  });
  const edit = { ...parsed, startLine: parsed.startLine ?? undefined };
  expect(resolveEditReplacement(edit)).toEqual({
    replace: "After",
    newContent: undefined,
  });
  expect(
    definition.PATCH.requestSchema.safeParse({ ...parsed, startLine: 0 })
      .success,
  ).toBe(false);
  expect(
    definition.PATCH.requestSchema.parse({ ...parsed, startLine: "2" }).startLine,
  ).toBe(2);
  expect(resolveEditReplacement({ ...edit, replace: "" }).replace).toBe("");
});

it("helps recover from a Cortex edit refusal without recording path or text", async () => {
  const user: JwtPrivatePayloadType = {
    id: "00000000-0000-4000-8000-000000000001",
    leadId: "00000000-0000-4000-8000-000000000002",
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
  const path = "/documents/private-fixture.md";
  const timestamp = new Date();
  const getNode = spyOn(cortexRepository, "getNode")
    .mockResolvedValueOnce(null)
    .mockResolvedValue({
      id: "00000000-0000-4000-8000-000000000003",
      userId: user.id,
      path,
      nodeType: CortexNodeType.FILE,
      content: "document fixture",
      size: 16,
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
  // The missing path is looked up by filename before the refusal; no file
  // has that name (without this the lookup waited on a real database).
  const byName = spyOn(cortexRepository, "findFilesByName").mockResolvedValue(
    [],
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const request = new NextRequest("https://example.test/fixture");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    for (const reason of [
      "cortex-edit-target-not-found",
      "cortex-edit-text-not-found",
    ]) {
      const result = await CortexEditRepository.editFile({
        user,
        userId: user.id,
        path,
        find: "private search fixture",
        replace: "replacement fixture",
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });

      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      if (!result.success) {
        if (reason === "cortex-edit-target-not-found") {
          expect(result.message).toContain(CORTEX_LIST_ALIAS);
        } else {
          // The miss names the closest lines so the next call copies them.
          expect(String(result.message)).toContain("1: document fixture");
          expect(String(result.message)).toContain("startLine 1");
        }
        expect(httpFailureSource(result)).toEqual({
          stage: "handler-result",
          denialCode: reason,
          evidence:
            reason === "cortex-edit-target-not-found"
              ? { reason: "no-filename-match", byName: true, suggestedFileCount: 0 }
              : {
                  findChars: 22,
                  findLines: 1,
                  contentChars: 16,
                  contentLines: 1,
                  tolerantMatches: 0,
                  hasPreviewDot: false,
                  hasLineNumberPrefix: false,
                  hasClosestMatch: true,
                },
        });
      }
    }
    const wholeFile = await CortexEditRepository.editFile({
      user,
      userId: user.id,
      path,
      newContent: "replacement fixture",
      locale: defaultLocale,
      logger,
      t,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(wholeFile).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!wholeFile.success) {
      expect(wholeFile.message).toContain("newContent");
      expect(wholeFile.message).toContain(CORTEX_WRITE_ALIAS);
    }
    const outOfBounds = await CortexEditRepository.editFile({
      user,
      userId: user.id,
      path,
      startLine: 3,
      endLine: 4,
      newContent: "replacement fixture",
      locale: defaultLocale,
      logger,
      t,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(outOfBounds).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("patch.errors.lineRangeOutOfBounds", { startLine: 3, endLine: 4, lineCount: 1 }),
    });
    expect(httpFailureSource(outOfBounds)).toEqual({
      stage: "handler-result",
      denialCode: "cortex-edit-range-out-of-bounds",
      evidence: { startLine: 3, endLine: 4, lineCount: 1 },
    });
    const reversedRange = await CortexEditRepository.editFile({
      user,
      userId: user.id,
      path,
      startLine: 2,
      endLine: 1,
      newContent: "replacement fixture",
      locale: defaultLocale,
      logger,
      t,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(reversedRange).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(httpFailureSource(reversedRange)).toEqual({
      stage: "handler-result",
      denialCode: "cortex-edit-range-out-of-bounds",
      evidence: { startLine: 2, endLine: 1, lineCount: 1 },
    });
  } finally {
    getNode.mockRestore();
    byName.mockRestore();
  }
});

it("suggests sibling files under the mount root when an AI byName edit misses", async () => {
  const user: JwtPrivatePayloadType = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
  const existingFile = "/documents/real-plan.md";
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue(null);
  const templates = spyOn(
    cortexRepository,
    "getVirtualTemplateEntries",
  ).mockResolvedValue([]);
  const byName = spyOn(cortexRepository, "findFilesByName").mockResolvedValue(
    [],
  );
  const listFiles = spyOn(
    cortexRepository,
    "listChildFilePaths",
  ).mockResolvedValue([existingFile]);
  const mayList = spyOn(ExecuteToolGuards, "isToolCallable").mockResolvedValue(
    true,
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const missed = await CortexEditRepository.editFile({
      user,
      userId: user.id,
      locale: defaultLocale,
      path: "/documents/missing-plan.md",
      find: "Before",
      replace: "After",
      logger,
      t,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      platform: Platform.AI,
    });
    expect(missed).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!missed.success) {
      expect(missed.message).toContain(existingFile);
      expect(httpFailureSource(missed)).toEqual({
        stage: "handler-result",
        denialCode: "cortex-edit-target-not-found",
        evidence: {
          reason: "no-filename-match",
          byName: true,
          suggestedFileCount: 1,
        },
      });
    }
    expect(listFiles).toHaveBeenCalledWith(user.id, "/documents", 12);
  } finally {
    getNode.mockRestore();
    templates.mockRestore();
    byName.mockRestore();
    listFiles.mockRestore();
    mayList.mockRestore();
  }
});
