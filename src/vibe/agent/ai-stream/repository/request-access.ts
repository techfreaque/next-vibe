import "server-only";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import {
  httpCallerForLogger,
  httpValidationEvidence,
  reportRefusal,
} from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import { DefaultFolderId } from "../../../core/execution-context";
import type { Platform } from "../../../platforms/platforms";
import { mayStreamInRoot } from "../stream/guest-stream-roots";
import type { AiStreamT } from "../stream/i18n";

/**
 * A guest root refusal for a caller that is provably not our client (prod
 * c1pXGkJ6B9GR4WRe 2026-12-07: curl posting ai-run as a guest) is counted;
 * our clients' refusals keep the warning.
 */
function refuseRoot(
  logger: EndpointLogger,
  message: string,
  details: Record<string, LoggerMetadata>,
  t: AiStreamT,
): ErrorResponseType {
  const scriptedOutcome = foreignScriptRejectionOutcome(
    httpCallerForLogger(logger),
  );
  return reportRefusal(
    logger,
    scriptedOutcome === null ? "warn" : "info",
    scriptedOutcome ?? message,
    { ...details, ...httpValidationEvidence(logger) },
    fail({
      message: t("route.errors.authenticationRequired"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
  );
}

export function checkStreamRootAccess(
  isPublic: boolean,
  rootFolderId: DefaultFolderId,
  operation: string,
  logger: EndpointLogger,
  t: AiStreamT,
): ErrorResponseType | null {
  // Existing lead-owned Background threads still pass the ownership check.
  if (mayStreamInRoot({ isPublic }, rootFolderId)) {
    return null;
  }
  return refuseRoot(
    logger,
    "[AiStream] Guest stream root refused",
    {
      rootFolderId,
      operation,
      refusalDetail: {
        decision: "guest-persistent-root",
        authenticationRequired: true,
      },
    },
    t,
  );
}

export function checkRunRootAccess(
  isPublic: boolean,
  rootFolder: DefaultFolderId | undefined,
  callerToolCallId: string | undefined,
  cronTaskId: string | undefined,
  platform: Platform,
  logger: EndpointLogger,
  t: AiStreamT,
): ErrorResponseType | null {
  const rootFolderId = rootFolder ?? DefaultFolderId.BACKGROUND;
  if (
    !isPublic ||
    rootFolderId === DefaultFolderId.INCOGNITO ||
    (rootFolderId === DefaultFolderId.BACKGROUND &&
      !isGuestDirectBackgroundRun({
        isPublic,
        rootFolderId,
        callerToolCallId,
        cronTaskId,
      }))
  ) {
    return null;
  }
  return refuseRoot(
    logger,
    "[AiStreamRun] Guest run root refused",
    {
      rootFolderId,
      platform,
      hasParentToolCall: Boolean(callerToolCallId),
      isCron: Boolean(cronTaskId),
      refusalDetail: {
        rootSource: rootFolder === undefined ? "default" : "explicit",
        decision:
          rootFolderId === DefaultFolderId.BACKGROUND
            ? "direct-guest-background"
            : "guest-persistent-root",
      },
    },
    t,
  );
}

/**
 * A guest asking to persist a run in the BACKGROUND root without a parent AI
 * tool call or task: not allowed (only server-side sub-agent runs of the
 * guest's own chat may create lead-owned background threads).
 */
export function isGuestDirectBackgroundRun(params: {
  isPublic: boolean;
  rootFolderId: DefaultFolderId;
  callerToolCallId: string | undefined;
  cronTaskId: string | undefined;
}): boolean {
  return (
    params.isPublic &&
    params.rootFolderId === DefaultFolderId.BACKGROUND &&
    !params.callerToolCallId &&
    !params.cronTaskId
  );
}
