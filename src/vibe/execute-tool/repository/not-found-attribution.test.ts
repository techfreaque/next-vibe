import "server-only";

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";

import { rootlessToolExecutionContext } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { wrapErrorResponse } from "../../core/route/next-response";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import executeDefinitions from "../definition";
import { ExecuteToolGuards } from "./guards";
import { RouteExecuteRepository } from "./index";
import { LocalExecution } from "./local";

const leadId = "22222222-2222-2222-2222-222222222222";

describe("RouteExecuteRepository HTTP refusal evidence", () => {
  afterEach(() => {
    mock.restore();
  });

  it.each([
    {
      toolName: "vibe_agent_view-image_POST",
      targetTool: "agent-view-image",
      errorType: ErrorResponseTypes.NOT_FOUND,
      logClass: "request",
    },
    {
      toolName: "vibe_agent_view-image_POST",
      targetTool: "agent-view-image",
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      logClass: "payment",
    },
    {
      toolName: "private-free-form-tool-name",
      targetTool: "[unrecognized]",
      errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
      logClass: "request",
    },
  ])("logs a $logClass refusal from $toolName", async ({ toolName, targetTool, errorType, logClass }) => {
    const { t } = aiTranslation.scopedT(defaultLocale);
    const targetError = fail({
      message: t("executeTool.post.errors.notFound.title"),
      errorType,
    });
    spyOn(ExecuteToolGuards, "checkFolderRestrictions").mockResolvedValue(null);
    spyOn(LocalExecution, "execute").mockResolvedValue(targetError);
    const baseLogger = createEndpointLogger(false, defaultLocale);
    const warn = mock<typeof baseLogger.warn>();
    const logger = {
      ...baseLogger,
      warn,
      vibe: mock<typeof baseLogger.vibe>(),
    };
    const result = await RouteExecuteRepository.execute(
      {
        toolName,
        input: { fixture: "private-tool-input" },
        callbackMode: "wait",
      },
      {
        isPublic: true,
        leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      defaultLocale,
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );

    expect(result).toBe(targetError);
    if (result.success) {
      return;
    }
    const response = wrapErrorResponse(result, logger, defaultLocale, executeDefinitions.POST);
    expect(response.status).toBe(errorType.errorCode);
    expect(await response.json()).toEqual({
      success: false,
      message: targetError.message,
      errorType,
    });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      `API Error:\n${logClass} refused [${errorType.errorKey} / ${errorType.errorCode}]`,
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          toolRefusal: { targetTool, dispatch: "local-wait", caller: "guest" },
        }),
      }),
    );
    const warnings = JSON.stringify(warn.mock.calls);
    expect(warnings).not.toContain("private-tool-input");
    expect(warnings).not.toContain("private-free-form-tool-name");
  });
});
