/**
 * Shared helpers for media generation endpoints (image, music, video).
 * Centralises the credit check + deduct pattern used by all generation repos.
 */

import "server-only";

import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  toTranslatedKey,
  type TranslatedKeyType,
} from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { base64MediaHeader } from "next-vibe/core/utils/base64-media-header";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import {
  creditPolicyReason,
  isPlannedAllowanceRefusal,
} from "@/credits/anti-farming/reason";
import { protectedBalance } from "@/credits/anti-farming/spending";
import type { UsageAttribution, UsageUpstreamCost } from "@/credits/db";
import type { CreditsT } from "@/credits/i18n";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  CreditRepository,
} from "@/credits/repository";
import { listedSpendable } from "@/credits/spendable";
import { currentTurnCreditHoldIds } from "@/credits/turn-holds-context";
import { usesInferenceCreditPolicy } from "@/credits/usage-channel";
import {
  currentCreditUsageChannel,
  refuseAboveCallBudget,
} from "@/credits/usage-channel-context";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { freeUseMessage } from "../../ai-stream/free-use-notice/notice";
import {
  buildStorageFilePath,
  isCortexDocumentPath,
  isCortexMediaNotePath,
  parseStorageFileRef,
} from "../../chat/storage/storage-url";
import { mimeFromUrl } from "../../chat/storage/url-utils";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { cortexReadUrlPath } from "../../cortex/_shared/document-download";
import { linkedFileId } from "../../cortex/_shared/file-link";
import type { UploadLookupFailure } from "../../cortex/mounts/uploads";
import { scopedTranslation as agentScopedTranslation } from "../../i18n";
import {
  ApiProvider,
  getProviderFundingFactor,
  getProviderMarkupFactor,
  resolveMediaCharge,
} from "../../models/models";
import { MEDIA_PROVIDER_REFUSAL_REASON } from "../../models/pricing/media-refusal";
import { formatPriceAndBalance } from "../../models/pricing/price-label";
import { ContentLevelDB } from "../../skills/enum";
import { currentChatThreadId } from "./current-chat-thread";
import { currentMediaCall } from "./media-call-scope";
import { describeOwnMediaPath } from "./remote-media-reference";

/**
 * Turn a reference media URL from a generation request (inputMediaUrl, video
 * frame references) into something a THIRD-PARTY provider can consume.
 *
 * Our own storage files sit behind the auth-gated thread-files route: a
 * provider (or our own server-side fetch) requesting that URL has no session,
 * so private-thread files 404 ("User does not have permission to access file").
 * So own files are read server-side with the REQUESTING user's permissions
 * (the same check the files route runs) and handed over as a base64 data URI.
 *
 * - `data:` URI (browser upload): returned unchanged when it is base64.
 * - Own storage file (any host / legacy route): data URI, or null when it is
 *   missing or the user may not view it.
 * - Public http(s) URL: returned unchanged (the provider fetches it).
 * - Anything else: null.
 *
 * The data URI is for the provider request only. Never put it into a tool
 * result, prompt text or persisted message.
 */
/** Why a media reference failed; see resolveMediaReference's onFailure. */
export type MediaReferenceFailureHandler = (
  reason: string,
  ownFilePaths?: readonly string[],
  publicHttpStatus?: number,
) => void;

/**
 * Paths of the caller's own files in the chat this tool call runs for, when a
 * failed reference named a chat or file that was never stored and so listed
 * none of its own. Undefined when the reference already listed files or the
 * call runs outside a chat.
 */
export async function ownFilePathsOfCurrentChat(
  listedByReference: readonly string[] | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<readonly string[] | undefined> {
  const threadId = currentChatThreadId();
  if ((listedByReference && listedByReference.length > 0) || !threadId) {
    return listedByReference;
  }
  return (await ChatFileRepository.ownFilesIn(threadId, user, logger)).map(
    (file) => file.path,
  );
}

/**
 * A media tool's "file not available" answer, plus the exact paths of the
 * caller's own files in that chat when the link named a file id that is not
 * stored there. The model's next call then copies a real path instead of
 * guessing another id (prod nQggUZqhZt5Gu3kb 2026-12-18: crop_image).
 */
export function withStoredFilesHint(
  message: TranslatedKeyType,
  ownFilePaths: readonly string[] | undefined,
  locale: CountryLanguage,
): TranslatedKeyType {
  if (!ownFilePaths || ownFilePaths.length === 0) {
    return message;
  }
  const { t } = agentScopedTranslation.scopedT(locale);
  return toTranslatedKey(
    `${message} ${t("media.storedFilesHint", { files: ownFilePaths.join("\n") })}`,
  );
}

/** The failure reason of a link that points at a private or local address. */
export const PRIVATE_ADDRESS_REFERENCE = "public-url-private-address";

/**
 * Collects why a media reference failed, for a tool that answers the model:
 * pass `onFailure` to the resolver, then build the answer with `withHint`.
 */
export function collectMediaFailure(): {
  onFailure: MediaReferenceFailureHandler;
  reason: () => string | null;
  storedFilesShown: () => number;
  publicHttpStatus: () => number | undefined;
  withHint: (
    message: TranslatedKeyType,
    locale: CountryLanguage,
  ) => TranslatedKeyType;
  /**
   * The refusal with its reason attached (denial code + reference failure),
   * so the tool failure row names why the file was not usable.
   */
  refusal: (error: ErrorResponseType, denialCode: string) => ErrorResponseType;
} {
  let failureReason: string | null = null;
  let storedPaths: readonly string[] = [];
  let publicStatus: number | undefined;
  return {
    onFailure: (reason, ownFilePaths, publicHttpStatus) => {
      failureReason = reason;
      storedPaths = ownFilePaths ?? [];
      publicStatus = publicHttpStatus;
    },
    reason: () => failureReason,
    storedFilesShown: () => storedPaths.length,
    publicHttpStatus: () => publicStatus,
    withHint: (message, locale) => {
      if (failureReason !== PRIVATE_ADDRESS_REFERENCE) {
        return withStoredFilesHint(message, storedPaths, locale);
      }
      // "Could not be opened" alone had models resend the link with https.
      const { t } = agentScopedTranslation.scopedT(locale);
      return toTranslatedKey(`${message} ${t("media.remotePrivateAddress")}`);
    },
    refusal: (error, denialCode) =>
      withRouteFailureSource(error, "handler-result", denialCode, {
        referenceFailure: failureReason,
        storedFilesShown: storedPaths.length,
        ...(publicStatus === undefined
          ? {}
          : { publicHttpStatus: publicStatus }),
      }),
  };
}

type MediaReferenceOptions =
  | {
      caller: string;
      onFailure?: MediaReferenceFailureHandler;
      onUploadLookupFailure?: (reason: UploadLookupFailure) => void;
      onStoredFileRead?: (path: string) => void;
    }
  | MediaReferenceFailureHandler;

export type ResolvedMediaSource =
  | { kind: "remote"; url: string }
  | { kind: "bytes"; mimeType: string; data: Buffer }
  | { kind: "inline"; mimeType: string; data: string; url: string };

export function mediaSourceUrl(source: ResolvedMediaSource): string {
  return source.kind === "bytes"
    ? `data:${source.mimeType};base64,${source.data.toString("base64")}`
    : source.url;
}

export async function resolveMediaReference(
  url: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  options?: MediaReferenceOptions,
): Promise<string | null> {
  const source = await resolveMediaSource(url, user, logger, locale, options);
  return source ? mediaSourceUrl(source) : null;
}

/** Resolve caller-authorized files as bytes so byte consumers can skip base64. */
export async function resolveMediaSource(
  url: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  options?: MediaReferenceOptions,
): Promise<ResolvedMediaSource | null> {
  const caller =
    typeof options === "object" ? options.caller : "resolve-media-reference";
  const onFailure =
    typeof options === "function" ? options : options?.onFailure;
  const given = url.trim();
  // The link a Cortex note shows a picture with is the file it names.
  const trimmed =
    linkedFileId(given) && !user.isPublic
      ? await (
          await import("../../cortex/_shared/file-links")
        ).linkedFilePath(user.id, given)
      : given;
  if (trimmed.startsWith("data:")) {
    const inline = parseBase64DataUri(trimmed);
    if (inline) {
      return {
        kind: "inline",
        mimeType: inline.mimeType,
        data: inline.base64,
        url: trimmed,
      };
    }
    onFailure?.("invalid-data-uri");
    return null;
  }
  // An own Cortex download link (".../cortex/read?download=true&path=...")
  // names a Cortex file, not a public URL: fetched without a session it
  // answers 401 (prod ZUOq2cDVYISLOD_j 2026-12-19: describe_image got the
  // download link of a stored image). Read the file with the caller's
  // permissions, like the download route does.
  // A bare Cortex file path ("/documents/exports/chart.png", what run_code
  // reports) is the same file as its download link.
  const cortexLinkPath =
    cortexReadUrlPath(trimmed, coreEnv.NEXT_PUBLIC_APP_URL) ??
    (isCortexDocumentPath(trimmed) || isCortexMediaNotePath(trimmed)
      ? trimmed
      : null);
  if (cortexLinkPath) {
    const { normalizePath, normalizeToCanonicalPath, getNode } =
      await import("../../cortex/repository");
    const path = normalizeToCanonicalPath(
      normalizePath(cortexLinkPath),
      locale,
    );
    if (path.startsWith("/uploads/")) {
      return resolveMediaSource(path, user, logger, locale, options);
    }
    if (user.isPublic) {
      onFailure?.("cortex-file-public-session");
      return null;
    }
    const { loadWorkspaceFileBytes, readWorkspaceMediaPreview } =
      await import("../../cortex/_shared/workspace-files");
    const node = await getNode(user.id, path);
    if (node && isCortexMediaNotePath(path)) {
      const media = await readWorkspaceMediaPreview({
        node,
        user,
        locale,
        logger,
      });
      if (media && media.kind !== "pdf") {
        return resolveMediaSource(media.url, user, logger, locale, options);
      }
    }
    const file = node
      ? await loadWorkspaceFileBytes({ user, locale, node, logger })
      : null;
    if (!file || file.bytes.length === 0) {
      onFailure?.(node ? "cortex-file-content-missing" : "cortex-file-missing");
      return null;
    }
    logger.info("[Media] Read own Cortex download link as the caller", {
      stored: file.stored,
      mimeType: file.mimeType,
    });
    const mimeType = file.mimeType.split(";", 1)[0]?.trim() || "text/plain";
    return { kind: "bytes", mimeType, data: file.bytes };
  }
  // A Cortex upload path ("/uploads/images/<thread>/<file>.md", sometimes
  // prefixed with our origin by the model) names a stored attachment, not a
  // fetchable URL: swap in the attachment's real file URL using the caller's
  // permissions. Public links to another origin keep their original URL.
  const uploadPath = cortexUploadPath(trimmed);
  if (uploadPath && !user.isPublic) {
    const { resolveUploadAttachmentUrl } =
      await import("../../cortex/mounts/uploads");
    const attachmentUrl = await resolveUploadAttachmentUrl(
      user.id,
      uploadPath,
      typeof options === "object" ? options.onUploadLookupFailure : undefined,
    );
    if (attachmentUrl && attachmentUrl !== trimmed) {
      logger.info("[Media] Resolved Cortex upload path to its stored file", {
        uploadPath,
      });
      return resolveMediaSource(attachmentUrl, user, logger, locale, options);
    }
  }
  if (uploadPath) {
    onFailure?.("unresolved-cortex-upload");
    return null;
  }
  const ref = parseStorageFileRef(trimmed);
  if (ref) {
    const file = await ChatFileRepository.getFile(
      ref,
      user,
      logger,
      locale,
      caller,
    );
    if (file.buffer.length === 0) {
      const ownFilePaths = onFailure
        ? await ownFilePathsOfCurrentChat(file.ownFilePaths, user, logger)
        : undefined;
      onFailure?.(file.failure ?? "attachment-content-empty", ownFilePaths);
      return null;
    }
    const mimeType =
      file.contentType === "application/octet-stream" ||
      file.contentType === "text/plain"
        ? mimeFromUrl(ref.filename)
        : file.contentType;
    if (typeof options === "object") {
      options.onStoredFileRead?.(
        buildStorageFilePath(ref.threadId, ref.filename),
      );
    }
    return { kind: "bytes", mimeType, data: file.buffer };
  }
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return { kind: "remote", url: trimmed };
  }
  onFailure?.("unsupported-reference");
  return null;
}

/** "/uploads/..." path of a Cortex upload reference (bare or with an origin). */
function cortexUploadPath(url: string): string | null {
  const relative = url.startsWith("/uploads/");
  if (!relative && !/^https?:\/\//.test(url)) {
    return null;
  }
  try {
    const parsed = relative
      ? new URL(url, coreEnv.NEXT_PUBLIC_APP_URL)
      : new URL(url);
    if (
      parsed.pathname.startsWith("/uploads/") &&
      (relative || describeOwnMediaPath(parsed).ownPathKind === "cortex-upload")
    ) {
      return decodeURIComponent(parsed.pathname);
    }
    // Keep malformed local references in the Cortex lane, even when URL
    // normalization moves them outside the virtual mount.
    return relative ? url : null;
  } catch {
    return relative ? url : null;
  }
}

/** Split a base64 data URI into mime type + payload (null for anything else). */
export function parseBase64DataUri(
  uri: string,
): { mimeType: string; base64: string } | null {
  const header = base64MediaHeader(uri);
  return header
    ? { mimeType: header.mimeType, base64: uri.slice(header.payloadOffset) }
    : null;
}

export function rejectPdfInImageTool(
  tool: "view-image" | "describe-image",
  locale: CountryLanguage,
  logger: EndpointLogger,
): ResponseType<never> {
  logger.info(OperationalOutcome.PDF_IMAGE_TOOL_REJECTED, { tool });
  const { t } = agentScopedTranslation.scopedT(locale);
  return fail({
    message: t("media.pdfInImageTool"),
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    expected: true,
  });
}

export function rejectUnsupportedImageFormat(
  tool: "describe-image",
  mimeType: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): ResponseType<never> {
  logger.info(OperationalOutcome.UNSUPPORTED_IMAGE_FORMAT_REJECTED, {
    tool,
    mimeType,
  });
  const { t } = agentScopedTranslation.scopedT(locale);
  const subtype = mimeType
    .split(";", 1)[0]
    ?.split("/")[1]
    ?.trim()
    .replace(/^(?:x-|vnd\.microsoft\.)/, "");
  const format = subtype === "icon" ? "ICO" : subtype?.toUpperCase();
  return fail({
    message: t("media.unsupportedImageFormat", { format: format || "?" }),
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    expected: true,
  });
}

export function rejectMissingRemoteImage(
  tool: "describe-image" | "venice-edit",
  locale: CountryLanguage,
  logger: EndpointLogger,
  redirectedAppPage = false,
): ResponseType<never> {
  const { t } = agentScopedTranslation.scopedT(locale);
  logger.info(
    redirectedAppPage
      ? OperationalOutcome.REDIRECTED_IMAGE_MISSING
      : OperationalOutcome.REMOTE_IMAGE_MISSING,
    { tool, status: 404 },
  );
  return fail({
    message: t("media.remoteImageMissing"),
    errorType: ErrorResponseTypes.NOT_FOUND,
    expected: true,
  });
}

/**
 * A media link that redirected to a sign-in page points at a private file
 * (prod 2026-12-18 euhBY_Qjz6gxBvzM: a Google Drive link that was not shared
 * publicly ran out of redirects on its way to the Google sign-in). The model
 * is told to ask for public link sharing or an upload.
 */
export function rejectPrivateRemoteMedia(
  tool: "describe-image" | "describe-video" | "describe-audio",
  locale: CountryLanguage,
  logger: EndpointLogger,
  evidence: { host?: string; redirectHosts?: string[] },
): ResponseType<never> {
  const { t } = agentScopedTranslation.scopedT(locale);
  logger.info(OperationalOutcome.REMOTE_MEDIA_SIGN_IN_REQUIRED, {
    tool,
    host: evidence.host,
    redirectHosts: evidence.redirectHosts?.join(","),
  });
  return fail({
    message: t("media.remoteSignInRequired"),
    errorType: ErrorResponseTypes.FORBIDDEN,
    expected: true,
  });
}

/**
 * The media host answered a bot challenge (fixture-download botChallenge):
 * no retry or header change loads it, so the model is told to ask for an
 * upload or another source instead of reading it as a missing file. The
 * caller has already logged or counted the refused download.
 */
export function blockedRemoteMediaAnswer(
  locale: CountryLanguage,
): ErrorResponseType {
  const { t } = agentScopedTranslation.scopedT(locale);
  return fail({
    message: t("media.remoteBlocked"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives regardless of which setInterval overload the active lib picked.
 */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

/** Price and balance side by side, and that the refused call was free. */
function balanceTooLow(
  cost: number,
  balance: number,
  locale: CountryLanguage,
): TranslatedKeyType {
  return agentScopedTranslation
    .scopedT(locale)
    .t("media.balanceTooLow", formatPriceAndBalance(cost, balance, locale));
}

export interface MediaBalanceCheckResult {
  tCredits: CreditsT;
  holdId?: string;
  publicCapReservationId?: string | null;
  limitCharge?: (actual: number, evidence?: LoggerMetadata) => number;
  releaseHold?: (settled?: boolean) => Promise<void>;
}

/**
 * Check that the user has sufficient credits for a generation request.
 * Uses the credits scoped translation internally.
 * Returns a fail() if balance check fails or balance is insufficient.
 * When `options.reserve` is true, acquires a pool credit hold with keepalive so
 * concurrent activity cannot deplete the wallet before post-generation billing.
 */
export async function checkMediaBalance(
  user: JwtPayloadType,
  creditCost: number,
  locale: CountryLanguage,
  logger: EndpointLogger,
  /** The route this work is billed on: model and provider of the charge. */
  route?: {
    id: UsageAttribution["modelId"];
    apiProvider: UsageAttribution["apiProvider"];
  },
  options?: {
    reserve?: boolean;
    speech?: {
      insufficientCredits?: (available: number) => TranslatedKeyType;
      logWalletRefusal?: (available: number, required: number) => void;
    };
  },
): Promise<ResponseType<MediaBalanceCheckResult>> {
  const { t: tCredits } = creditsScopedTranslation.scopedT(locale);
  const model = route?.id;
  const apiProvider = route?.apiProvider;
  const call = currentMediaCall();
  if (model) {
    call?.quoted({ credits: creditCost, modelId: model, apiProvider });
  }
  const aboveAccepted = refuseAboveCallBudget(creditCost, locale);
  if (aboveAccepted) {
    return withRouteFailureSource(
      fail({
        message: agentScopedTranslation
          .scopedT(locale)
          .t("media.priceAboveAccepted", aboveAccepted),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        expected: true,
      }),
      "handler-result",
      "media-price-above-accepted",
    );
  }
  if (isOwnerMetered(user)) {
    return success({ tCredits });
  }
  const limited = await CreditRepository.limitRefusal(
    user.isPublic ? undefined : user.id,
    creditCost,
    locale,
  );
  if (limited) {
    return withRouteFailureSource(limited, "handler-result", "media-limit");
  }

  const attribution = currentCreditUsageChannel();
  if (
    !user.isPublic &&
    (!options?.reserve || model === undefined) &&
    usesInferenceCreditPolicy(attribution)
  ) {
    const access = await import("@/api-keys/unlock/remote-inference");
    const restriction = await access.readRemoteInferenceRestriction(user);
    if (
      restriction &&
      (restriction.allowanceRemaining <= 0 ||
        creditCost > restriction.allowanceRemaining)
    ) {
      return access.remoteInferenceRefused(restriction, locale);
    }
  }

  const balanceResult = await CreditRepository.getBalance(
    user,
    logger,
    tCredits,
    locale,
  );

  if (!balanceResult.success) {
    return fail({
      message: tCredits("errors.getBalanceFailed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  const { total, free } = balanceResult.data;
  const spendable = listedSpendable({ free, paid: total - free }, apiProvider);
  const eligible = await protectedBalance(
    user.id,
    user.leadId,
    model,
    spendable,
    creditCost,
    tCredits,
    locale,
    apiProvider,
  );
  if (!eligible.success) {
    return eligible;
  }
  if (spendable < creditCost) {
    const refusalDetail = {
      model: model ?? null,
      publicCaller: user.isPublic,
      balanceCredits: balanceResult.data.total,
      spendableCredits: spendable,
      eligibleCredits: eligible.data,
      freeCredits: balanceResult.data.free,
      permanentCredits: balanceResult.data.permanent,
      expiringCredits: balanceResult.data.expiring,
      earnedCredits: balanceResult.data.earned,
      requiredCredits: creditCost,
      stage: "before-provider-request",
    };
    if (options?.speech?.logWalletRefusal) {
      options.speech.logWalletRefusal(balanceResult.data.total, creditCost);
    } else {
      logger.info(OperationalOutcome.MEDIA_WALLET_BELOW_ESTIMATE, {
        refusalDetail,
      });
    }
    const refusal = withRouteFailureSource(
      fail({
        message:
          options?.speech?.insufficientCredits?.(balanceResult.data.total) ??
          balanceTooLow(creditCost, balanceResult.data.total, locale),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
      "handler-result",
      "media-wallet-below-estimate",
      refusalDetail,
    );
    if (
      httpCallerForLogger(logger)?.requestContext?.fetchSite === "same-origin"
    ) {
      markHttpRefusalReported(refusal);
    }
    return refusal;
  }

  if (
    !options?.speech &&
    balanceResult.data.total === balanceResult.data.free
  ) {
    // Media settles against the final provider price. The debit checks the
    // cap again, but an already exhausted allowance must stop dispatch.
    const cap = await CreditRepository.checkFeatureFreeTierCap(
      user,
      creditCost,
      model ?? "media-generation",
      apiProvider,
      logger,
      tCredits,
      locale,
    );
    if (!cap.success) {
      const refusal = withRouteFailureSource(
        cap,
        "handler-result",
        "media-daily-allowance",
        {
          model: model ?? null,
          requiredCredits: creditCost,
        },
      );
      // The cap already logged the planned refusal (newcomer reserve, held
      // credits, a signed-in caller's daily share) at info with its math, and
      // StudioForm shows OutOfCreditsCard with the reason and reset time:
      // the HTTP 402 row would only repeat it (prod 2026-12-08 SfUhTa,
      // newcomers scope on a sound effect). Pool exhaustion and guest caps
      // keep their warnings.
      if (
        isPlannedAllowanceRefusal(cap.allowance, !user.isPublic) &&
        httpCallerForLogger(logger)?.requestContext?.fetchSite === "same-origin"
      ) {
        markHttpRefusalReported(refusal);
      }
      return refusal;
    }
  }

  if (options?.reserve && model !== undefined) {
    const reservation = await CreditRepository.reserveModelRequest(
      {
        user,
        model,
        apiProvider,
        desired: creditCost,
        minimum: creditCost,
      },
      logger,
      tCredits,
      locale,
    );
    if (!reservation.success) {
      return reservation;
    }
    if (!reservation.data.holdId) {
      // The calling turn's own step hold is this reply's cost, not another
      // request: once the reply ends that credit is spent, so "let it finish,
      // then send again" could never succeed. Only other holders count.
      const ownHoldIds = new Set(currentTurnCreditHoldIds());
      const ownHeld = (reservation.data.holders ?? [])
        .filter((holder) => ownHoldIds.has(holder.holdId))
        .reduce((sum, holder) => sum + holder.amount, 0);
      const heldByOtherRequest =
        reservation.data.reserved - ownHeld > 1e-9 &&
        reservation.data.spendable - ownHeld + 1e-9 >= creditCost;
      const inFlightAllowance = heldByOtherRequest
        ? {
            scope: "inFlight" as const,
            remaining: Math.max(0, reservation.data.available),
            resetsAt: PublicCapRepository.nextReset().toISOString(),
          }
        : undefined;
      logger.info("[MediaGen] Pool credits held by another in-flight request", {
        refusalDetail: {
          model,
          publicCaller: user.isPublic,
          requiredCredits: creditCost,
          spendableCredits: reservation.data.spendable,
          reservedCredits: reservation.data.reserved,
          availableCredits: reservation.data.available,
          activeHolderCount: reservation.data.activeHolderCount ?? 0,
          ownTurnHeldCredits: ownHeld,
          heldByOtherRequest,
          stage: "before-provider-request",
        },
      });
      const refusal = withRouteFailureSource(
        fail({
          message:
            options.speech?.insufficientCredits?.(
              reservation.data.availableBalance ?? reservation.data.available,
            ) ??
            (inFlightAllowance
              ? freeUseMessage(inFlightAllowance, locale)
              : balanceTooLow(
                  creditCost,
                  reservation.data.availableBalance ??
                    reservation.data.available,
                  locale,
                )),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          ...(inFlightAllowance ? { allowance: inFlightAllowance } : {}),
        }),
        "handler-result",
        "media-credit-hold-contention",
        {
          model,
          requiredCredits: creditCost,
          availableCredits: reservation.data.available,
          reservedCredits: reservation.data.reserved,
        },
      );
      if (
        isPlannedAllowanceRefusal(inFlightAllowance, !user.isPublic) &&
        httpCallerForLogger(logger)?.requestContext?.fetchSite === "same-origin"
      ) {
        markHttpRefusalReported(refusal);
      }
      return refusal;
    }
    const holdId = reservation.data.holdId;
    let publicCapReservationId: string | null | undefined;
    if (
      options.speech ||
      balanceResult.data.total === balanceResult.data.free
    ) {
      const cap = await CreditRepository.gateFreeTierCap(
        user,
        undefined,
        creditCost,
        model,
        logger,
        tCredits,
        locale,
        reservation.data.spendable,
        true,
        apiProvider,
      ).catch((error: Error) => {
        logger.error("[MediaGen] Failed to reserve free-tier allowance", {
          model,
          error: error.message,
        });
        return fail({
          message: tCredits("errors.getBalanceFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      });
      if (!cap.success) {
        await CreditRepository.releaseCreditHolds([holdId], logger);
        // The allowance gate knows which shared limit refused the request and
        // when it resets. Speech's balance formatter describes a wallet only.
        // Typed like the unreserved branch above: an untyped 402 was grouped
        // per caller, so every guest who met the free slot on image, video,
        // speech or transcription opened its own warn row (prod 2026-12-17:
        // seven single-hit rows, all slot/highDemand scopes). PublicCap
        // already logged the planned refusal with its math, and the studio
        // form, Read Aloud and the voice input show the reason and reset.
        const refusal = withRouteFailureSource(
          cap,
          "handler-result",
          "media-daily-allowance",
          {
            model,
            requiredCredits: creditCost,
          },
        );
        if (
          isPlannedAllowanceRefusal(cap.allowance, !user.isPublic) &&
          httpCallerForLogger(logger)?.requestContext?.fetchSite ===
            "same-origin"
        ) {
          markHttpRefusalReported(refusal);
        }
        return refusal;
      }
      publicCapReservationId = cap.data?.reservationId ?? null;
    }

    const keepAliveTimer = setInterval(() => {
      void CreditRepository.extendCreditHolds([holdId], logger);
      if (publicCapReservationId) {
        void PublicCapRepository.extendReservation(
          publicCapReservationId,
          logger,
        );
      }
    }, CREDIT_HOLD_KEEPALIVE_MS);
    unrefTimer(keepAliveTimer);
    let released = false;
    const releaseHold = async (settled = false): Promise<void> => {
      if (released) {
        return;
      }
      released = true;
      clearInterval(keepAliveTimer);
      if (publicCapReservationId && !settled) {
        await PublicCapRepository.releaseUnusedReservation(
          publicCapReservationId,
          logger,
        );
      }
      if (!settled) {
        await CreditRepository.releaseCreditHolds([holdId], logger);
      }
    };
    call?.reserved({ holdId, publicCapReservationId }, releaseHold);
    return success({
      tCredits,
      holdId,
      releaseHold,
      publicCapReservationId,
      limitCharge: options.speech
        ? (actual, evidence) => {
            if (actual > reservation.data.granted) {
              logger.error(
                "[Speech] Provider cost exceeded the reserved catalog price",
                {
                  model,
                  actualCredits: actual,
                  reservedCredits: reservation.data.granted,
                  ...(evidence !== undefined && {
                    speechChargeEvidence: evidence,
                  }),
                },
              );
            }
            return Math.min(actual, reservation.data.granted);
          }
        : undefined,
    });
  }

  return success({ tCredits });
}

/**
 * Credits a finished media generation is billed: the provider's real
 * reported cost x markup, else the listed price. A provider that reports its
 * cost on every call (`reportsUpstreamCost`) but did not this time is logged,
 * so a missing cost is visible instead of silently billing the list price.
 */
export function chargeMediaGeneration(params: {
  apiProvider: ApiProvider;
  /** The serving route's model: a route can carry its own markup. */
  providerModel?: string;
  upstreamCostUsd: number | undefined;
  listedCredits: number;
  reportsUpstreamCost: boolean;
  model: string;
  logTag: string;
  logger: EndpointLogger;
}): number {
  const charge = resolveMediaCharge(
    params.upstreamCostUsd,
    params.listedCredits,
    {
      apiProvider: params.apiProvider,
      providerModel: params.providerModel,
    },
  );
  if (!charge.fromUpstreamCost && params.reportsUpstreamCost) {
    params.logger.warn(
      `[${params.logTag}] Upstream cost missing - billing listed price`,
      {
        model: params.model,
        reportedCostUsd: params.upstreamCostUsd ?? null,
        listedCredits: params.listedCredits,
      },
    );
  }
  return charge.credits;
}

/** Provider cost metadata for one media charge, with quotes stored as estimates. */
export function resolveMediaUpstreamCost(
  creditCost: number,
  apiProvider: UsageAttribution["apiProvider"],
  upstreamCostUsd: number | undefined,
  providerCostEstimate?: number | { quoteUsd: number },
): UsageUpstreamCost | undefined {
  if (
    upstreamCostUsd !== undefined &&
    Number.isFinite(upstreamCostUsd) &&
    (upstreamCostUsd > 0 ||
      (upstreamCostUsd === 0 && apiProvider !== ApiProvider.VENICE_AI))
  ) {
    return {
      upstreamCostUsd,
      fallbackCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "upstream_cost",
    };
  }
  if (apiProvider === ApiProvider.UNBOTTLED || !(creditCost > 0)) {
    return undefined;
  }
  return {
    upstreamCostUsd: 0,
    fallbackCostUsd:
      typeof providerCostEstimate === "object"
        ? providerCostEstimate.quoteUsd
        : (providerCostEstimate ??
            creditCost /
              (getProviderMarkupFactor(apiProvider) *
                getProviderFundingFactor(apiProvider))) * CREDIT_VALUE_USD,
    upstreamProvider: null,
    billingBasis: "token_price",
  };
}

/**
 * Settle credits for a delivered generation or a billed provider refusal.
 * Uses the credits scoped translation internally.
 * Returns what the wallet really paid (free credits can cost less than the
 * listed price): the `creditCost` of a result. A fail() if deduction fails.
 */
export async function deductMediaCredits(
  user: JwtPayloadType,
  creditCost: number,
  feature: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
  tCredits: CreditsT,
  attribution: UsageAttribution,
  upstreamCostUsd?: number,
  holdIds?: readonly string[],
  publicCapReservationId?: string | null,
  providerCostEstimate?: number | { quoteUsd: number },
  billedRefusal = false,
): Promise<ResponseType<{ charged: number }>> {
  const call = currentMediaCall();
  if (call && !(await call.claimDelivery())) {
    // Stopped while the provider worked: no result, no debit.
    return toolCancelledResult(locale);
  }
  const upstreamCost = resolveMediaUpstreamCost(
    creditCost,
    attribution.apiProvider,
    upstreamCostUsd,
    providerCostEstimate,
  );
  const deductResult = await CreditRepository.deductCreditsForFeature(
    user,
    creditCost,
    feature,
    logger,
    tCredits,
    locale,
    attribution,
    upstreamCost
      ? {
          ...upstreamCost,
          ...(billedRefusal && { reason: MEDIA_PROVIDER_REFUSAL_REASON }),
        }
      : undefined,
    holdIds,
    publicCapReservationId,
  );

  if (!deductResult.success) {
    logger.error("[MediaGen] Failed to deduct credits", {
      creditCost,
      feature,
      errorKey: deductResult.errorType.errorKey,
      refusalDetail: {
        model: attribution.modelId,
        apiProvider: attribution.apiProvider,
        providerJobId: attribution.providerJobId ?? null,
        priceSource:
          upstreamCost?.billingBasis === "upstream_cost"
            ? "provider"
            : "listed",
        stage: "post-generation-settlement",
      },
      causeKey: deductResult.cause?.errorType.errorKey,
    });
    if (creditPolicyReason(deductResult.errorType.errorKey)) {
      return withRouteFailureSource(deductResult, "credit-settlement");
    }
    // An empty wallet stays a 402 so every client shows its top-up path.
    const outOfCredits =
      deductResult.errorType.errorCode ===
      ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
    const paymentError = fail({
      message: tCredits("errors.deductCreditsFailed"),
      errorType: ErrorResponseTypes.PAYMENT_ERROR,
    });
    if (!outOfCredits) {
      return paymentError;
    }
    return withRouteFailureSource(
      fail({
        message: tCredits("errors.insufficientCredits", { cost: creditCost }),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        cause: paymentError,
      }),
      "credit-settlement",
    );
  }

  return success({ charged: deductResult.data.charged });
}

/** Only an omitted model may be filled from a skill or a platform default. */
export function keepsExplicitMediaModel(
  requestedModel: string | undefined,
): boolean {
  return requestedModel !== undefined;
}

/** Position on the filtering scale: higher is less filtered. */
function contentRank(content: string): number {
  return ContentLevelDB.findIndex((level) => level === content);
}

/**
 * Names of the models a content refusal offers instead of `refused`: only
 * models less filtered than it (a filter refused the prompt, an equally
 * filtered model would refuse it too), least filtered first, one per model,
 * at most three. Empty when none is less filtered. Prod 2026-12-20 vy6UT_w2:
 * the video refusal said "pick a less filtered model" without naming one and
 * the calling model sent the same refused call four times.
 */
export function lessFilteredModelNames(
  pool: readonly { id: string; name: string; content: string }[],
  refused: { id: string; content: string },
  limit = 3,
): string {
  const refusedRank = contentRank(refused.content);
  const seen = new Set<string>([refused.id]);
  const names: { name: string; rank: number; index: number }[] = [];
  pool.forEach((model, index) => {
    if (!seen.has(model.id) && contentRank(model.content) > refusedRank) {
      seen.add(model.id);
      names.push({ name: model.name, rank: contentRank(model.content), index });
    }
  });
  return names
    .toSorted((a, b) => b.rank - a.rank || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.name)
    .join(", ");
}
