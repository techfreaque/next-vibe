import { describe, expect, it, spyOn } from "bun:test";

import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as dispatch from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import { createEndpointLogger } from "next-vibe/logger/server";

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
