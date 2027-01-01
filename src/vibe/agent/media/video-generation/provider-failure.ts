import "server-only";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import type { ApiProvider } from "../../models/models";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../image-generation/provider-error";
import type { VideoGenerationT } from "./i18n";

/**
 * A provider failure the user can act on: a content-filter refusal reads
 * differently from an outage (same classifier as image generation; providers
 * carry the upstream English reason in the message).
 */
export function videoProviderFailure(
  message: string,
  t: VideoGenerationT,
  logger: EndpointLogger,
  evidence: {
    model: string;
    apiProvider: ApiProvider;
    referenceCount?: number;
    /** The answer came after the call left its turn. */
    afterHandOver?: true;
    providerReceipt?: LoggerMetadata;
  },
  /** lessFilteredModelNames: the models a content refusal offers. */
  lessFiltered: string,
): ErrorResponseType {
  const kind = classifyImageProviderError(message);
  // The templates add their own sentence break after {{error}}; a provider
  // reason ending in "." rendered as "moderation.. This is a refusal".
  const reason = message.replace(/[.\s]+$/u, "");
  if (kind === ImageProviderFailureKind.CONTENT_POLICY) {
    return withRouteFailureSource(
      fail({
        message: lessFiltered
          ? t("post.errors.contentRejected", {
              error: reason,
              models: lessFiltered,
            })
          : t("post.errors.contentRejectedNoAlternative", { error: reason }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      }),
      "handler-result",
      "video-provider-content-rejected",
      evidence,
    );
  }
  if (kind === ImageProviderFailureKind.PROVIDER_BALANCE) {
    // Our account with the vendor is out of funds: ours to fix, never the
    // user's wallet, so the vendor's "add more credits" is not shown.
    logger.error("[VideoGen] Provider account out of funds - not billed", {
      ...evidence,
      reason,
    });
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerAccountUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "video-provider-balance-unavailable",
      evidence,
    );
  }
  if (kind === ImageProviderFailureKind.OUTAGE) {
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerOutage", { error: reason }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "video-provider-outage",
      evidence,
    );
  }
  return withRouteFailureSource(
    fail({
      message: t("post.errors.generationFailed", { error: reason }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    "handler-result",
    "video-provider-generation-failed",
    evidence,
  );
}
