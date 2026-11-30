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
    ["vibe_agent_view-image_POST", "agent-view-image"],
    ["private-free-form-tool-name", "[unrecognized]"],
  ])(
    "logs the catalog target for a 404 from %s",
    async (toolName, targetTool) => {
      const { t } = aiTranslation.scopedT(defaultLocale);
      const targetError = fail({
        message: t("executeTool.post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      spyOn(ExecuteToolGuards, "checkFolderRestrictions").mockResolvedValue(
        null,
      );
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
      const response = wrapErrorResponse(
        result,
        logger,
        defaultLocale,
        executeDefinitions.POST,
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        success: false,
        message: targetError.message,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(
        "API Error:\nrequest refused [errorTypes.not_found / 404]",
        expect.objectContaining({
          refusalDetail: expect.objectContaining({
            toolNotFound: { targetTool, dispatch: "local-wait", caller: "guest" },
          }),
        }),
      );
      const warnings = JSON.stringify(warn.mock.calls);
      expect(warnings).not.toContain("private-tool-input");
      expect(warnings).not.toContain("private-free-form-tool-name");
    },
  );
});
