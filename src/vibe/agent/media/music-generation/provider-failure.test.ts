import { describe, expect, it, spyOn } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { EXECUTE_TOOL_ALIAS } from "../../../execute-tool/constants";
import {
  logToolCallFailure,
  TOOL_CALL_FAILED,
} from "../../ai-stream/repository/tools/tool-failure-log";
import { ApiProvider } from "../../models/models";
import { scopedTranslation } from "./i18n";
import { musicProviderFailure } from "./provider-failure";

const evidence = {
  model: "music-gen",
  apiProvider: ApiProvider.MODELSLAB,
  providerModel: "music_gen",
};

describe("musicProviderFailure", () => {
  it.each(["contentPolicy", "unknown"] as const)(
    "keeps the result without a second event for the recorded %s attempt",
    (kind) => {
      const logger = createEndpointLogger(false, "en-US");
      const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      const result = musicProviderFailure(
        { message: "Vendor reason", errorKey: "x", kind, providerLogged: true },
        t,
        logger,
        evidence,
        "",
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.message).toContain("Vendor reason");
      }
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    },
  );

  it.each([
    { call: "direct", toolName: "generate_music", targetToolName: undefined },
    {
      call: "wrapped",
      toolName: EXECUTE_TOOL_ALIAS,
      targetToolName: "generate_music",
    },
  ] as const)(
    "a $call call whose provider attempt is already recorded still gets its own row",
    ({ call, toolName, targetToolName }) => {
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      const result = musicProviderFailure(
        {
          message: "Request failed: HTTP 503",
          errorKey: "x",
          kind: "unknown",
          providerLogged: true,
        },
        t,
        logger,
        evidence,
        "",
      );
      expect(result.success).toBe(false);
      if (result.success) {
        return;
      }
      logToolCallFailure({
        logger,
        toolCallId: `fixture-music-${call}`,
        toolName,
        targetToolName,
        error: result,
        model: "fixture-model",
      });
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        TOOL_CALL_FAILED,
        expect.objectContaining({
          toolName,
          targetToolName: targetToolName ?? null,
          model: "fixture-model",
          failureClass: "provider",
        }),
      );
    },
  );

  it("keeps the provider's reason and logs model + provider (prod 6gnQ3cxLXUafJDwk read only 'Music generation failed')", () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const result = musicProviderFailure(
      {
        message: "External service error: Invalid duration value.",
        errorKey: "errorTypes.external_service_error",
      },
      t,
      logger,
      evidence,
      "",
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    if (!result.success) {
      expect(result.message).toContain(
        "Music generation failed: External service error: Invalid duration value.",
      );
      expect(result.message).toContain("You were not charged.");
    }
    expect(error).toHaveBeenCalledWith(
      "[MusicGen] Provider failed - not billed",
      expect.objectContaining({
        model: "music-gen",
        apiProvider: ApiProvider.MODELSLAB,
        providerModel: "music_gen",
        failureKind: "unknown",
        reason: "External service error: Invalid duration value",
      }),
    );
  });

  it("tells a content-filter refusal apart from an outage", () => {
    const logger = createEndpointLogger(false, "de-DE");
    spyOn(logger, "warn").mockImplementation(() => undefined);
    spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("de-DE");
    const refused = musicProviderFailure(
      { message: "NSFW content detected", errorKey: "x" },
      t,
      logger,
      evidence,
      "",
    );
    expect(refused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
    if (!refused.success) {
      expect(refused.message).toContain("Inhaltsfilter des Musikanbieters");
    }
    // Less filtered models are named, and the model is told not to resend
    // the same prompt (prod 2026-12-20 vy6UT_w2, video sibling).
    const named = musicProviderFailure(
      { message: "NSFW content detected", errorKey: "x" },
      t,
      logger,
      evidence,
      "Model A, Model B",
    );
    if (!named.success) {
      expect(named.message).toContain("Model A, Model B");
    }
    const down = musicProviderFailure(
      { message: "Request failed: HTTP 503", errorKey: "x" },
      t,
      logger,
      evidence,
      "",
    );
    if (!down.success) {
      expect(down.message).toContain(
        "Dienstfehler hat die Musikgenerierung unterbrochen",
      );
      expect(down.message).toContain("HTTP 503");
    }
  });
  it("keeps a timeout with no output in the unknown category", () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const result = musicProviderFailure(
      {
        message: "Request timed out waiting for music generation",
        errorKey: "x",
      },
      t,
      logger,
      evidence,
      "",
    );
    expect(result).toMatchObject({
      success: false,
      message:
        "Music generation failed: Request timed out waiting for music generation. You were not charged.",
    });
    expect(error).toHaveBeenCalledWith(
      "[MusicGen] Provider failed - not billed",
      expect.objectContaining({ failureKind: "unknown" }),
    );
  });

  it("never shows the vendor's 'add more credits' when our ModelsLab wallet is empty", () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const result = musicProviderFailure(
      {
        message:
          "External service error: Insufficient credits. Please add more credits to continue.",
        errorKey: "errorTypes.external_service_error",
        kind: "providerBalance",
      },
      t,
      logger,
      evidence,
      "",
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    if (!result.success) {
      expect(result.message).toBe(t("post.errors.providerAccountUnavailable"));
      expect(result.message).not.toContain("add more credits");
    }
    // Still an error row: our account needs a top-up.
    expect(error).toHaveBeenCalledWith(
      "[MusicGen] Provider failed - not billed",
      expect.objectContaining({ failureKind: "providerBalance" }),
    );
  });
});
