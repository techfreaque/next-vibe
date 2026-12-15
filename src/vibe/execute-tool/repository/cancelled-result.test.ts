import "server-only";

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";

import { rootlessToolExecutionContext } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { RouteExecutionExecutor } from "./core";
import { ExecuteToolGuards } from "./guards";
import { LocalExecution } from "./local";

/**
 * Prod 2026-12-14: a confirmed generate_video call finished, stored its clip
 * and billed 395 credits; the user had sent a new message meanwhile, the
 * stream was superseded, and the finished result was replaced by a bare
 * "Validation Error". A settled result is delivered, never dropped.
 */
describe("LocalExecution after the stream was cancelled", () => {
  afterEach(() => {
    mock.restore();
  });

  async function run(
    targetResult: Awaited<
      ReturnType<typeof RouteExecutionExecutor.executeGenericHandler>
    >,
  ): ReturnType<typeof LocalExecution.execute> {
    const { t } = aiTranslation.scopedT(defaultLocale);
    // The user cancelled (or superseded) the stream while the tool ran: the
    // signal is aborted by the time the result settles.
    const controller = new AbortController();
    controller.abort();
    spyOn(ExecuteToolGuards, "preflight").mockResolvedValue(null);
    spyOn(RouteExecutionExecutor, "executeGenericHandler").mockResolvedValue(
      targetResult,
    );
    const toolExecutionContext = {
      ...rootlessToolExecutionContext(),
      abortSignal: controller.signal,
    };
    return LocalExecution.execute({
      ctx: {
        toolName: "generate_video",
        user: {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.CUSTOMER],
        },
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        t,
        toolExecutionContext,
        platform: Platform.AI,
      },
      data: { toolName: "generate_video", input: {}, callbackMode: "wait" },
      input: { prompt: "a cat" },
      instanceId: undefined,
      callbackMode: null,
    });
  }

  it("delivers a finished, billed result", async () => {
    const result = await run(
      success({ videoUrl: "/files/thread/clip.mp4", creditCost: 395 }),
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        videoUrl: "/files/thread/clip.mp4",
        creditCost: 395,
      });
    }
  });

  it("keeps a failure's own reason instead of a generic validation error", async () => {
    const { t } = aiTranslation.scopedT(defaultLocale);
    const failure = fail({
      message: t("executeTool.post.errors.notFound.title"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    const result = await run(failure);
    expect(result).toBe(failure);
  });
});
