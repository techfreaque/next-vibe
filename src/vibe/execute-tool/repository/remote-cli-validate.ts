/**
 * Validate CLI inputs locally against the endpoint definition before sending a
 * remote execute-tool call over the network.
 *
 * Local CLI invocations run `auditInputKeys` and `validateHandlerRequestData`
 * with `Platform.CLI` (debug-logged, inline error to the user). Remote CLI
 * calls (`vibe --remote=<id> ...`) skipped both checks and sent typos (`--page`,
 * `--pageSize`, `--to`, `--userId`) or invalid formats (`--rangeTo=now`)
 * straight to the peer's HTTP `/vibe/execute-tool` endpoint, where
 * `Platform.NEXT_API` logged them as production warnings/errors.
 *
 * Unknown remote-only tools (no local endpoint definition) return `null` so
 * they forward to the peer unchanged.
 */

import "server-only";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { validateHandlerRequestData } from "../../core/route/request-validator";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { isCliPlatform } from "../../platforms/platforms";
import { scopedTranslation as executeToolScopedTranslation } from "../i18n";
import {
  auditInputKeys,
  isEveryKeyUnknown,
  splitUrlPathArgs,
} from "./input-keys";
import type { RouteExecuteContext } from "./types";

export async function validateRemoteCliInput(params: {
  ctx: Pick<
    RouteExecuteContext,
    "locale" | "logger" | "platform" | "t" | "urlPathParams"
  >;
  toolName: string;
  input: Record<string, WidgetData> | null;
}): Promise<ErrorResponseType | null> {
  const { ctx, toolName, input } = params;
  if (!isCliPlatform(ctx.platform)) {
    return null;
  }

  const endpoint = await getEndpoint(toolName);
  if (!endpoint) {
    return null;
  }

  const mergedArgs: Record<string, WidgetData> = {
    ...(ctx.urlPathParams ?? {}),
    ...(input ?? {}),
  };
  const { data, urlPathParams } = splitUrlPathArgs(endpoint, mergedArgs);

  const keyAudit = auditInputKeys({
    definition: endpoint,
    data,
    urlPathParams,
  });
  if (keyAudit) {
    const unknownKeys = keyAudit.unknownKeys.join(", ");
    const expectedKeys = keyAudit.expectedKeys.join(", ");
    const { t: tExecuteTool } = executeToolScopedTranslation.scopedT(
      ctx.locale,
    );
    const message = isEveryKeyUnknown(keyAudit)
      ? tExecuteTool("errors.unknownInputKeys.noneReached", {
          toolName,
          unknownKeys,
          expectedKeys,
        })
      : tExecuteTool("errors.unknownInputKeys.dropped", {
          error: ctx.t("executeTool.post.errors.validation.title"),
          unknownKeys,
          expectedKeys,
        });
    ctx.logger.debug("[RouteExecute] Remote CLI call rejected locally (keys)", {
      toolName,
      unknownKeys,
      expectedKeys,
    });
    return fail({
      message,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  const validation = validateHandlerRequestData(
    {
      requestSchema: endpoint.requestSchema,
      requestUrlPathParamsSchema: endpoint.requestUrlPathParamsSchema,
    },
    {
      method: endpoint.method,
      requestData: data,
      urlParameters: urlPathParams,
      locale: ctx.locale,
      endpointPath: `${endpoint.path.join("/")}/${endpoint.method}`,
    },
    ctx.logger,
    ctx.platform,
    endpoint,
  );
  return validation.success ? null : validation;
}
