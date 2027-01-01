import "server-only";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ApiProvider } from "../../models/models";
import type { ImageGenerationT } from "./i18n";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "./provider-error";

/**
 * A provider failure the user can act on: a content-filter refusal reads
 * differently from an outage (both used to say "Image generation failed").
 */
export function imageProviderFailure(
  message: string,
  t: ImageGenerationT,
  logger: EndpointLogger,
  evidence: {
    model: string;
    apiProvider: ApiProvider;
    referenceCount?: number;
    elapsedMs?: number;
    callerSignalAborted?: boolean;
    abortReason?: string | null;
    cancelSource?: string | null;
    /** The answer came after the call left its turn. */
    afterHandOver?: true;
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
      "image-provider-content-rejected",
      evidence,
    );
  }
  if (kind === ImageProviderFailureKind.PROVIDER_BALANCE) {
    // Our account with the vendor is out of funds: ours to fix, never the
    // user's wallet, so the vendor's "add more credits" is not shown.
    logger.error("[ImageGen] Provider account out of funds - not billed", {
      ...evidence,
      reason,
    });
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerAccountUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "image-provider-balance-unavailable",
      evidence,
    );
  }
  return withRouteFailureSource(
    fail({
      message: t(
        kind === ImageProviderFailureKind.OUTAGE
          ? "post.errors.providerOutage"
          : "post.errors.generationFailedWithReason",
        { error: reason },
      ),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    "handler-result",
    kind === ImageProviderFailureKind.OUTAGE
      ? "image-provider-outage"
      : "image-provider-generation-failed",
    evidence,
  );
}
