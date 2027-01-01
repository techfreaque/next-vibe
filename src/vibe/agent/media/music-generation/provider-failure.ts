import "server-only";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ApiProvider } from "../../models/models";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../image-generation/provider-error";
import type { MusicGenerationT } from "./i18n";

export type MusicProviderFailureKind =
  | "contentPolicy"
  | "outage"
  | "providerBalance"
  | "unknown";

export function classifyMusicProviderFailure(
  message: string,
): MusicProviderFailureKind {
  const shared = classifyImageProviderError(message);
  if (shared === ImageProviderFailureKind.PROVIDER_BALANCE) {
    return "providerBalance";
  }
  if (
    shared === ImageProviderFailureKind.CONTENT_POLICY ||
    /\bcontent (?:moderated|filtered|rejected)\b/iu.test(message)
  ) {
    return "contentPolicy";
  }
  if (
    /\b(?:HTTP|status|code)[: =]+5\d\d\b|fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|connection (?:closed|reset|refused)/iu.test(
      message,
    )
  ) {
    return "outage";
  }
  return "unknown";
}

export function musicProviderFailure(
  failure: {
    message: string;
    errorKey: string;
    kind?: MusicProviderFailureKind;
    providerLogged?: boolean;
  },
  t: MusicGenerationT,
  logger: EndpointLogger,
  evidence: {
    model: string;
    apiProvider: ApiProvider;
    providerModel?: string;
    /** The answer came after the call left its turn. */
    afterHandOver?: true;
  },
  /** lessFilteredModelNames: the models a content refusal offers. */
  lessFiltered: string,
): ErrorResponseType {
  const kind = failure.kind ?? classifyMusicProviderFailure(failure.message);
  const reason = failure.message.replace(/[.\s]+$/u, "");
  const logEvidence = {
    ...evidence,
    failureKind: kind,
    errorKey: failure.errorKey,
    reason,
  };
  if (kind === "contentPolicy") {
    if (!failure.providerLogged) {
      logger.warn(
        "[MusicGen] Provider refused the prompt - not billed",
        logEvidence,
      );
    }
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
      "music-provider-content-rejected",
      evidence,
    );
  }
  if (!failure.providerLogged) {
    logger.error("[MusicGen] Provider failed - not billed", logEvidence);
  }
  if (kind === "providerBalance") {
    // Our account with the vendor is out of funds: ours to fix, never the
    // user's wallet, so the vendor's "add more credits" is not shown.
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerAccountUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "music-provider-balance-unavailable",
      evidence,
    );
  }
  return withRouteFailureSource(
    fail({
      message:
        kind === "outage"
          ? t("post.errors.providerOutage", { error: reason })
          : t("post.errors.providerError", { error: reason }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    "handler-result",
    kind === "outage"
      ? "music-provider-outage"
      : "music-provider-generation-failed",
    evidence,
  );
}
