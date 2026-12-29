import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import { VideoGenModelId } from "../../agent/media/video-generation/models";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail, success } from "../../core/route/response.schema";
import * as accountAccess from "../../identity/auth/account-access";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { CLI_BYPASS_USER_ID } from "../../platforms/cli/auth/cli-bypass-user";
import { Platform } from "../../platforms/platforms";
import { CronTaskStatus } from "../../tasks/enum";
import { CallbackMode } from "../constants";
import { ExecuteToolGuards } from "./guards";
import { RouteExecuteRepository } from "./index";
import { LocalExecution } from "./local";
import * as orchestration from "./orchestration";
import { needsPaidSubstituteApproval, recordSourceRead } from "./paid-substitute";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const source = { url: "https://example.test/requested-video" };
const blocked = fail({
  message: t("executeTool.post.errors.server.title"),
  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
});

function turn(): ToolExecutionContext {
  return {
    ...makeHeadlessContext(undefined, undefined, "UTC"),
    rootFolderId: DefaultFolderId.PRIVATE,
    headless: false,
    executedToolsInTurn: new Set<string>(),
  };
}

afterEach(() => mock.restore());

describe("paid media after a blocked source read", () => {
  it("uses the source outcome and the server's turn identity", () => {
    const current = turn();
    recordSourceRead(current, "fetch-url", source, blocked);
    expect(needsPaidSubstituteApproval({ ...current }, "generate_video")).toBe(true);
    expect(needsPaidSubstituteApproval(turn(), "generate_video")).toBe(false);
    expect(needsPaidSubstituteApproval(current, "fetch-url")).toBe(false);
    expect(
      needsPaidSubstituteApproval(
        { ...current, isConfirmedReExecution: true },
        "generate_video",
      ),
    ).toBe(false);

    recordSourceRead(current, "fetch-url-content", source, success({ taskId: "pending" }));
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(true);
    recordSourceRead(current, "fetch-url-content", source, success({
      fetchedUrl: source.url,
      content: "Requested material",
    }));
    recordSourceRead(current, "fetch-url", source, blocked);
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(false);
  });

  it("uses a typed hosted refusal even when HTTP returned a result", () => {
    const current = turn();
    recordSourceRead(
      current,
      "fetch-url-content",
      source,
      success({ fetchedUrl: source.url, content: "", statusCode: 403 }, { isErrorResponse: true }),
    );
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(true);
  });

  it("uses settled async source receipts and ignores pending or unrelated results", () => {
    const current = turn();
    const task = { taskId: "source-read" };
    const sourceReceipt = {
      originalToolName: "fetch",
      originalArgs: source,
    };
    const unavailable = { fetchedUrl: source.url, content: "" };
    recordSourceRead(
      current,
      "await-task",
      task,
      success({
        ...sourceReceipt,
        status: CronTaskStatus.RUNNING,
        waiting: true,
      }),
    );
    recordSourceRead(
      current,
      "cortex-read",
      task,
      success({
        ...sourceReceipt,
        status: CronTaskStatus.COMPLETED,
        waiting: false,
        result: unavailable,
      }),
    );
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(false);

    recordSourceRead(
      current,
      "wait-for-task",
      task,
      success({
        ...sourceReceipt,
        status: CronTaskStatus.COMPLETED,
        waiting: false,
        result: unavailable,
      }),
    );
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(true);

    recordSourceRead(
      current,
      "await-task",
      task,
      success({
        ...sourceReceipt,
        status: CronTaskStatus.COMPLETED,
        waiting: false,
        result: { ...unavailable, content: "Requested material" },
      }),
    );
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(false);
  });

  it("ignores an async failure before acquisition and counts a terminal source failure", () => {
    const current = turn();
    const task = { taskId: "source-read" };
    const receipt = {
      originalToolName: "fetch-url",
      originalArgs: source,
      status: CronTaskStatus.FAILED,
      waiting: false,
    };
    recordSourceRead(
      current,
      "await-task",
      task,
      success({
        ...receipt,
        result: {
          success: false,
          errorType: { errorKey: ErrorResponseTypes.VALIDATION_ERROR.errorKey },
        },
      }),
    );
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(false);
    recordSourceRead(
      current,
      "await-task",
      task,
      success({
        ...receipt,
        result: {
          success: false,
          errorType: { errorKey: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey },
        },
      }),
    );
    expect(needsPaidSubstituteApproval(current, "generate_video")).toBe(true);
  });

  it.each([
    { callbackMode: CallbackMode.WAIT },
    { callbackMode: CallbackMode.APPROVE },
    { callbackMode: CallbackMode.DETACH },
    { callbackMode: CallbackMode.WAKE_UP },
    { callbackMode: CallbackMode.END_LOOP },
    { callbackMode: CallbackMode.WAIT, instanceId: "fixture-peer" },
  ])("parks $callbackMode before execution ($instanceId)", async (dispatchParams) => {
    const current = turn();
    spyOn(accountAccess, "isAgentAccessSuspended").mockResolvedValue(false);
    const local = spyOn(LocalExecution, "execute").mockResolvedValue(blocked);
    const dispatch = spyOn(orchestration, "orchestrateNonLocal").mockResolvedValue(null);
    spyOn(orchestration, "resolveModelIdIfNeeded").mockResolvedValue(null);
    spyOn(ExecuteToolGuards, "isToolCallable").mockResolvedValue(true);
    const user: JwtPrivatePayloadType = {
      id: CLI_BYPASS_USER_ID,
      leadId: "22222222-2222-4222-8222-222222222222",
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    };

    const first = await RouteExecuteRepository.execute(
      { toolName: "fetch-url", callbackMode: CallbackMode.WAIT, input: source },
      user, defaultLocale, logger, t, current, Platform.AI,
    );
    expect(first.success).toBe(false);

    const proposed = await RouteExecuteRepository.execute(
      {
        toolName: "generate_video",
        ...dispatchParams,
        input: { prompt: "Animate a lighthouse", model: VideoGenModelId.RUNWAY_GEN_4_5 },
      },
      user, defaultLocale, logger, t, current, Platform.AI,
    );
    expect(proposed).toMatchObject({
      success: true,
      data: { result: { status: "waiting_for_confirmation", toolName: "generate_video" } },
    });
    expect(local).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(current).toMatchObject({ stepHasToolsAwaitingConfirmation: true });
  });
});
