import { describe, expect, it, spyOn } from "bun:test";

import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as dispatch from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatModelId } from "../models";
import { scopedTranslation } from "../stream/i18n";
import endpoints from "./definition";

describe("ai-run model source", () => {
  const { POST } = endpoints;

  it("rejects a prompt with no source before dispatch, including calls with pre-calls", () => {
    for (const schema of [POST.requestSchema, POST.formSchema]) {
      for (const input of [
        { prompt: "fixture" },
        {
          prompt: "fixture",
          skill: "",
          favoriteId: "  ",
          preCalls: [{ routeId: "fixture", args: {} }],
        },
      ]) {
        const result = schema.safeParse(input);
        expect(result.error?.issues).toContainEqual(
          expect.objectContaining({
            path: ["skill"],
            message: "headless.errors.missingModelOrSkill",
          }),
        );
      }
    }
  });

  it("rejects direct dispatch before executing pre-calls", async () => {
    const { AiStreamRepository } = await import("../repository");
    const logger = createEndpointLogger(false, "en-US");
    const warning = spyOn(logger, "warn").mockImplementation(() => {});
    const execute = spyOn(dispatch, "runEndpointByName");
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await AiStreamRepository.runAndWait({
        data: {
          prompt: "fixture",
          favoriteId: undefined,
          skill: undefined,
          preCalls: [{ routeId: "fixture", args: {} }],
          rootFolderId: DefaultFolderId.INCOGNITO,
          excludeMemories: true,
          appendThreadId: undefined,
          subFolderId: undefined,
        },
        user: {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [],
        },
        locale: "en-US",
        t,
        logger,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
      expect(result).toMatchObject({
        success: false,
        message: t("headless.errors.missingModelOrSkill"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      expect(execute).not.toHaveBeenCalled();
      expect(warning).toHaveBeenCalledWith(
        "[AiStreamRun] Missing model, favorite or skill",
        expect.objectContaining({ preCallCount: 1, isPublic: false }),
      );
    } finally {
      execute.mockRestore();
      warning.mockRestore();
    }
  });

  it("accepts explicit models, skills, favorites and existing precedence combinations", () => {
    for (const schema of [POST.requestSchema, POST.formSchema]) {
      for (const input of [
        POST.examples.requests.simple,
        POST.examples.requests.withSkill,
        POST.examples.requests.withFavorite,
        { ...POST.examples.requests.withFavorite, skill: "thea-dreamer" },
      ]) {
        expect(schema.safeParse(input).success).toBe(true);
      }
    }
  });
});

/**
 * 2026-11-29: a guest called ai-run directly and persisted threads in the
 * BACKGROUND (cron) root with injected pre-calls. Only a guest's own chat
 * turn (AI tool call) or a task may do that.
 */
describe("ai-run guest background runs", () => {
  const guest = {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const baseData = {
    prompt: "fixture",
    model: ChatModelId["CLAUDE_HAIKU_4_5"],
    favoriteId: undefined,
    skill: undefined,
    preCalls: [{ routeId: "fixture", args: {} }],
    rootFolderId: DefaultFolderId.BACKGROUND,
    excludeMemories: true,
    appendThreadId: undefined,
    subFolderId: undefined,
  };

  it("refuses a direct guest run into the background root before pre-calls", async () => {
    const { AiStreamRepository } = await import("../repository");
    const logger = createEndpointLogger(false, "en-US");
    const warning = spyOn(logger, "warn").mockImplementation(() => {});
    const execute = spyOn(dispatch, "runEndpointByName");
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await AiStreamRepository.runAndWait({
        data: baseData,
        user: guest,
        locale: "en-US",
        t,
        logger,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      expect(execute).not.toHaveBeenCalled();
    } finally {
      execute.mockRestore();
      warning.mockRestore();
    }
  });

  it("only exempts sub-agent and task runs, never signed-in users' checks", async () => {
    const { isGuestDirectBackgroundRun } = await import("../repository");
    const base = {
      isPublic: true,
      rootFolderId: DefaultFolderId.BACKGROUND,
      callerToolCallId: undefined,
      cronTaskId: undefined,
    };
    expect(isGuestDirectBackgroundRun(base)).toBe(true);
    expect(
      isGuestDirectBackgroundRun({ ...base, callerToolCallId: "call_1" }),
    ).toBe(false);
    expect(isGuestDirectBackgroundRun({ ...base, cronTaskId: "task" })).toBe(
      false,
    );
    expect(
      isGuestDirectBackgroundRun({
        ...base,
        rootFolderId: DefaultFolderId.INCOGNITO,
      }),
    ).toBe(false);
    expect(isGuestDirectBackgroundRun({ ...base, isPublic: false })).toBe(
      false,
    );
  });
});
