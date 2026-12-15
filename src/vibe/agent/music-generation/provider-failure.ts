import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../image-generation/provider-error";
import type { ApiProvider } from "../models/models";
import type { MusicGenerationT } from "./i18n";

/**
 * A provider failure the user can act on: the upstream reason is kept (it
 * used to be dropped, prod 12-15 6gnQ3cxLXUafJDwk read only "Music
 * generation failed"), a content-filter refusal reads differently from an
 * outage (same classifier as image/video generation), and the log names
 * model, provider and reason so the next occurrence explains itself.
 */
export function musicProviderFailure(
  failure: { message: string; errorKey: string },
  t: MusicGenerationT,
  logger: EndpointLogger,
  evidence: { model: string; apiProvider: ApiProvider; providerModel: string },
): ResponseType<never> {
  const kind = classifyImageProviderError(failure.message);
  const reason = failure.message.replace(/[.\s]+$/u, "");
  const logEvidence = {
    ...evidence,
    failureKind: kind,
    errorKey: failure.errorKey,
    reason,
  };
  if (kind === ImageProviderFailureKind.CONTENT_POLICY) {
    logger.warn(
      "[MusicGen] Provider refused the prompt - not billed",
      logEvidence,
    );
    return fail({
      message: t("post.errors.contentRejected", { error: reason }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  logger.error("[MusicGen] Provider failed - not billed", logEvidence);
  return fail({
    message:
      kind === ImageProviderFailureKind.OUTAGE
        ? t("post.errors.providerOutage", { error: reason })
        : t("post.errors.providerError", { error: reason }),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}
