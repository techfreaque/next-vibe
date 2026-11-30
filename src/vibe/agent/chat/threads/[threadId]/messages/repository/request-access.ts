import "server-only";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { httpValidationEvidence } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import type { MessageCreateRequestOutput } from "../definition";
import type { MessagesT } from "../i18n";

export function checkMessageModelAccess(
  isPublic: boolean,
  model: MessageCreateRequestOutput["model"],
  platform: Platform,
  logger: EndpointLogger,
  t: MessagesT,
): ErrorResponseType | null {
  if (!isPublic || !model) {
    return null;
  }
  logger.warn("[Chat] Guest message model override refused", {
    model,
    platform,
    ...httpValidationEvidence(logger),
  });
  return fail({
    message: t("post.errors.forbidden.title"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}
