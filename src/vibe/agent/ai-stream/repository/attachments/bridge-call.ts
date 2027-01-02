/** Modality bridge calls (vision / STT / media-URL) + their prompts, driven by GapFillExecutor. */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";

import type { FilePart, ImagePart, ModelMessage } from "ai";
import {
  APICallError,
  generateText as aiGenerateText,
  JSONParseError,
  RetryError,
  TypeValidationError,
} from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CreditsT } from "@/credits/i18n";
import { scopedTranslation as publicCapTranslation } from "@/credits/public-cap/i18n";
import type { CreditHoldGrant } from "@/credits/repository";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import {
  fetchStorageFileBytes,
  linkedFileTooLargeNote,
  type StorageFileReadFailure,
} from "../../../chat/storage/url-utils";
import {
  compactVideoForVision,
  isVideoTooShortForModel,
  shortVideoFramesReason,
  type UnplayableVideoReason,
} from "../../../media/describe-video/compact-video";
import {
  extractVideoFrames,
  type VideoFrame,
} from "../../../media/describe-video/video-frames";
import {
  compactImageForVision,
  toVisionImageFormat,
} from "../../../media/shared/compact-vision-image";
import { mediaResponseReceipt } from "../../../media/shared/media-tool-timing";
import {
  extractHeaderRequestId,
  extractLanguageModelRequestId,
  mergeProviderJobIds,
} from "../../../media/shared/provider-job-id";
import { parseRetryAfterMs } from "../../../media/shared/retry-after";
import { readAudioSignature } from "../../../media/speech-to-text/audio-container";
import {
  SpeechToTextRepository,
  type SttTranscription,
} from "../../../media/speech-to-text/repository";
import type { Modality } from "../../../models/enum";
import {
  ApiProvider,
  estimateTurnCredits,
  type ModelOptionTokenBased,
} from "../../../models/models";
import { isOwnerMetered } from "../../../usage-meter/policy";
import {
  type ChatModelId,
  type ChatModelOption,
  shownRoute,
} from "../../models";
import {
  type OpenUncensoredCharge,
  takeOpenUncensoredCharge,
} from "../../providers/openuncensored/openuncensored";
import {
  endsOnContentRefusal,
  isModelFamilyPause,
} from "../../providers/routing/content-refusal-failover";
import {
  activeProviderAccountHold,
  isRouteStalled,
  recordRouteStall,
  routeStallRequester,
} from "../../providers/routing/route-stall-breaker";
import { isProviderFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { AudioAttachmentMode } from "../../stream/audio-attachment-mode";
import {
  type AudioVisionModelId,
  filterImageVisionModels,
  type ImageVisionModelId,
  type VideoVisionModelId,
} from "../../vision-models";
import { stepOutputTokenLimit } from "../billing/output-token-limit";
import { minAffordableOutputTokens } from "../billing/step-price";
import { readCacheUsage, TokenAccumulator } from "../billing/token-accumulator";
import { tokenCalibrationForCreator } from "../billing/token-calibration";
import { estimateModelMessageTokens } from "../billing/token-estimator";
import {
  attachmentIdOfPart,
  audioModeOfPart,
} from "../context/bridged-attachment";
import { sniffImageMediaType } from "../context/image-media-type";
import { isProviderTermsRefusalText } from "../errors/provider-error-key";
import type { MessageDbWriter } from "../messages/message-db-writer";
import { ProviderFactory } from "../model-choice/infra";
import {
  type BridgeContext,
  type MessageVariant,
  ModalityResolver,
} from "../model-choice/modality-resolver";
import {
  AbortReason,
  isStreamAbort,
  type StreamAbortError,
} from "../run-state/constants";
import { describeMediaOptions } from "../setup/description-options";
import {
  addBridgeCreditWait,
  addBridgeProviderTime,
  addBridgeSttTime,
  type BridgeTextSource,
  recordBridgeTextSource,
  recordBridgeVideoPreparation,
} from "./bridge-provider-time";
import { type BridgeFailureClass, maxBridgeModels } from "./vision-fallback";
import {
  detectVisionRefusal,
  isModerationError,
  isReasoningOnlyVisionOutput,
  MODEL_PAUSED_REASON,
} from "./vision-refusal";

const BRIDGE_PROMPTS = {
  image: `You are a vision bridge. Your output will be the ONLY representation of this image that another AI model will ever receive - it cannot see the image itself.

Describe everything you observe with maximum fidelity and detail:
- **Subject & composition**: What is the main subject? How is it framed and positioned?
- **Objects & elements**: List every significant object, person, animal, text, symbol, or UI element present.
- **Text & typography**: Transcribe ALL text visible in the image exactly as written, including signs, labels, captions, watermarks, UI text.
- **Colors**: Describe colors precisely (e.g. "deep burgundy", "muted sage green") - not just "red" or "green".
- **Spatial layout**: Where are things relative to each other? Foreground/background, left/right, overlapping?
- **Style & medium**: Is it a photograph, illustration, screenshot, chart, diagram, painting? What visual style?
- **Mood & lighting**: What is the atmosphere, lighting condition, time of day if relevant?
- **Fine details**: Expressions, textures, patterns, any small but potentially meaningful details.

Write in flowing prose. Do not summarize. Do not omit. The receiving AI must be able to reconstruct a near-perfect mental model of this image from your description alone.`,

  audio: `You are an audio bridge. Your output will be the ONLY representation of this audio that another AI model will ever receive - it cannot hear the audio itself.

Transcribe and describe everything you hear with maximum fidelity and detail:

**If speech is present:**
- Transcribe ALL spoken words verbatim, exactly as said, including filler words, hesitations, repetitions
- Note speaker characteristics: accent, gender, age estimate, emotional tone, speaking pace
- Note any background voices or overlapping speech

**If music is present:**
- Genre, subgenre, and closest reference artists or songs
- Tempo (BPM estimate), key/scale if discernible, time signature
- All instruments heard and how they interact (e.g. "driving 808 bass under a sparse piano melody")
- Vocals: lyrics verbatim if present, vocal style, harmonies
- Song structure: intro, verse, chorus, bridge - what happens when
- Production style: raw/lo-fi vs polished, reverb, effects, notable characteristics
- Mood and emotional arc over the duration

**For any audio:**
- Duration impression (short clip, full track, extended)
- Sound quality, recording environment (studio, room, outdoor, phone mic)
- Any notable sound effects, ambient sounds, or non-musical audio events
- If silence or near-silence: note that explicitly

Write in structured prose. Do not summarize. Do not omit. The receiving AI must be able to reconstruct a near-perfect mental model of this audio from your description alone.`,

  video: `You are a video bridge. Your output will be the ONLY representation of this video that another AI model will ever receive - it cannot see or hear it.

Describe everything with maximum fidelity and detail:

**Visual content (frame by frame if needed):**
- What happens over time: describe the sequence of scenes, actions, or changes
- Every significant person, object, animal, text, or UI element visible
- Setting/environment: indoor/outdoor, location cues, time of day, era
- Camera work: cuts, pans, zooms, angles, shot types (close-up, wide, POV)
- Text on screen: transcribe ALL text exactly - titles, captions, subtitles, UI labels, watermarks

**Audio (if present):**
- Transcribe ALL speech verbatim, including who is speaking if identifiable
- Background music: genre, tempo, mood, instruments
- Sound effects, ambient audio, notable audio events

**Style & production:**
- Is it a movie, TV show, social media clip, screen recording, animation, news broadcast, tutorial?
- Visual style: realistic, animated, stylized, filtered, documentary?
- Production quality: professional, amateur, lo-fi?

**Mood & arc:**
- What is the emotional tone at the start vs end?
- Is there a narrative, argument, or demonstration being made?

**Duration & pacing:**
- Approximate length, pacing (slow/fast cuts, talking speed)

Write in structured prose. Do not summarize. Do not omit. The receiving AI must be able to reconstruct a near-perfect mental model of this video from your description alone.`,
};

/** Decode inline image/file data into a Buffer; null for remote URLs. */
function inlineDataToBuffer(
  data: ImagePart["image"] | FilePart["data"],
): Buffer | null {
  if (data instanceof URL) {
    return null;
  }
  if (typeof data === "string") {
    if (/^https?:\/\//i.test(data)) {
      return null;
    }
    const commaIdx = data.startsWith("data:") ? data.indexOf(",") : -1;
    const base64 = commaIdx >= 0 ? data.slice(commaIdx + 1) : data;
    return Buffer.from(base64, "base64");
  }
  if (data instanceof Uint8Array) {
    return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  }
  if (data instanceof ArrayBuffer) {
    return Buffer.from(data);
  }
  return null;
}

const UNREADABLE_BRIDGE_IMAGE =
  "the attachment could not be decoded as an image. Ask for a PNG or JPEG copy.";

async function prepareBridgeImage(
  bytes: Buffer,
  declaredMimeType: string,
  logger: EndpointLogger,
): Promise<Awaited<ReturnType<typeof compactImageForVision>> | null> {
  const sniffedMimeType = sniffImageMediaType(
    bytes.subarray(0, 12).toString("base64"),
  );
  const image = await toVisionImageFormat(
    bytes,
    sniffedMimeType,
    declaredMimeType,
    logger,
  );
  if (!image.ok) {
    logger.info(OperationalOutcome.UNSUPPORTED_IMAGE_FORMAT_REJECTED, {
      tool: "vision-bridge",
      byteLength: bytes.byteLength,
    });
    return null;
  }
  return compactImageForVision(image.bytes, image.mimeType, logger);
}

/**
 * Build a FilePart from a raw part that has either `.data` or `.url`.
 * Returns null if neither is present.
 */
function resolveFilePart(
  part: FilePart,
  defaultMimeType: string,
): FilePart | null {
  const mimeType =
    "mediaType" in part && part.mediaType ? part.mediaType : defaultMimeType;

  if ("data" in part && part.data) {
    return {
      type: "file" as const,
      data: part.data,
      mediaType: mimeType,
    };
  }
  if (
    "url" in part &&
    (typeof part.url === "string" || part.url instanceof URL)
  ) {
    return {
      type: "file" as const,
      data: part.url instanceof URL ? part.url : new URL(part.url),
      mediaType: mimeType,
    };
  }
  return null;
}

/** The address of a file part that is a web link, "" for inline data. */
function linkedHref(part: FilePart): string {
  const { data } = part;
  const href =
    data instanceof URL ? data.href : typeof data === "string" ? data : "";
  return /^https?:\/\//i.test(href) ? href : "";
}

/**
 * Shared tail for all bridge calls: run aiGenerateText, emit completion, deduct credits.
 */
type BridgeModelId =
  | ChatModelId
  | ImageVisionModelId
  | VideoVisionModelId
  | AudioVisionModelId;

/** Successful bridge description, a failure reason string (prefixed with \0), or null (aborted). */
export type BridgeCallResult = string | null;

/** Sentinel prefix to distinguish a bridge failure message from real description text. */
const BRIDGE_FAIL_PREFIX = "\0BRIDGE_FAIL:";

/** Pack a failure reason into a BridgeCallResult sentinel. */
function bridgeFail(reason: string): BridgeCallResult {
  return `${BRIDGE_FAIL_PREFIX}${reason}`;
}

/** Model-facing reason for a video no vision model can watch (no paid call). */
function unplayableVideoBridgeReason(reason: UnplayableVideoReason): string {
  return reason === "still-image"
    ? "the file is a still image, not a video"
    : "the video has no playable picture (audio only or zero frames)";
}

/** True if the result is a packed failure (not real description text). */
export function isBridgeFail(result: BridgeCallResult): result is string {
  return typeof result === "string" && result.startsWith(BRIDGE_FAIL_PREFIX);
}

/** Extract the human-readable reason from a failure sentinel. */
export function getBridgeFailReason(result: string): string {
  return result.slice(BRIDGE_FAIL_PREFIX.length);
}

/** A bridge-capable model option (any vision pool or a chat model). */
type BridgeModelOption = ModelOptionTokenBased & { id: BridgeModelId };

interface BridgeCreditHold {
  id: string;
  release: (settled?: boolean) => Promise<void>;
}

interface BridgeWallet {
  user: JwtPayloadType;
  locale: CountryLanguage;
  t: CreditsT;
}

interface BridgeCreditBatch {
  admission: Promise<void>;
  settled: Map<string, Promise<void>>;
  aborted: Promise<void>;
}

type BridgeCreditAdmission =
  | { kind: "done"; result: ResponseType<BridgeCreditHold | undefined> }
  | {
      kind: "refused";
      grant: CreditHoldGrant;
      knownHolds?: ReadonlyMap<string, Promise<void>>;
    };

const bridgeCreditBatch = new AsyncLocalStorage<BridgeCreditBatch>();
const activeBridgeHolds = new Map<string, Promise<void>>();

/**
 * Why one attempt ended. refusal-reply / content-filter / empty-output /
 * provider-moderation are content refusals (deterministic, never re-sent to
 * the same model); request-error is a provider error.
 */
type BridgeAttemptStage =
  | "ok"
  | "refusal-reply"
  | "content-filter"
  | "empty-output"
  | "provider-moderation"
  | "request-error"
  | "aborted";

/**
 * One model call of a bridge, kept for the single log row of the bridge's
 * outcome. Logged under `visionAttempt` (fingerprint-ignored): the durations
 * and raw provider errors vary per occurrence, the stages do not.
 */
export interface BridgeAttemptRecord {
  modelId: string;
  apiProvider: string;
  /** 1 or 2: the same model gets one retry after a transient request error. */
  attempt: number;
  stage: BridgeAttemptStage;
  durationMs: number;
  /** Output budget sent with the call (route maxOutputTokens, output-token-limit.ts). */
  maxOutputTokens?: number;
  /** Who ended a failed call: our parent stream (stop, drain) or upstream / transport. */
  endedBy?: BridgeAttemptEndedBy;
  /** Parent stream abort reason (e.g. user_cancelled). */
  abortReason?: string;
  abortSource?: StreamAbortError["cancelSource"];
  upstreamStatus?: number;
  upstreamRetryable?: boolean;
  upstreamRequestId?: string;
  providerFailureLogged?: boolean;
  requestStartedAt?: string;
  providerResponseDate?: string;
  edgeRequestId?: string;
  upstreamRetryAfterMs?: number;
  upstreamProvider?: string;
  upstreamResponse?: ReturnType<typeof describeBridgeResponse>;
  sdkRetryCount?: number;
  sdkEarlierFailures?: ReturnType<typeof bridgeHttpFailureReceipt>[];
  errorName?: string;
  localStackFrames?: string[];
  finishReason?: string;
  /** Usage of an answered call: tells a long write from a slow upstream. */
  outputTokens?: number;
  reasoningTokens?: number;
  /**
   * Characters of the raw answer and of the returned reasoning on an
   * unusable answer: tells "reasoning held the answer" from "nothing written"
   * (prod uNAuFp 12-15: 408 of 411 output tokens were reasoning, text empty).
   */
  textChars?: number;
  reasoningChars?: number;
  error?: string;
}

/** Who ended a failed bridge call. */
export type BridgeAttemptEndedBy = "parent-stream" | "provider-or-sdk";

function bridgeHttpFailureReceipt(error: APICallError): {
  upstreamStatus?: number;
  upstreamRequestId?: string;
  upstreamRetryAfterMs?: number;
} {
  const headers = new Headers(error.responseHeaders);
  const retryMsHeader = headers.get("retry-after-ms")?.trim();
  const retryAfterMs =
    retryMsHeader && /^\d{1,9}$/.test(retryMsHeader)
      ? Number(retryMsHeader)
      : parseRetryAfterMs(headers);
  return {
    upstreamStatus: error.statusCode,
    upstreamRequestId: extractHeaderRequestId(error.responseHeaders)?.match(
      /^[a-z0-9_.:-]{1,128}$/i,
    )?.[0],
    ...(retryAfterMs !== null &&
      Number.isFinite(retryAfterMs) && { upstreamRetryAfterMs: retryAfterMs }),
  };
}

/** Record the wire shape without retaining a provider body or header value. */
export function describeBridgeResponse(error: APICallError): {
  contentType: "json" | "html" | "sse" | "other" | "missing";
  bodyShape: "missing" | "blank" | "markup" | "structured" | "sse" | "other";
  bodyCharacters: number | null;
  decoder: "json" | "schema" | null;
} {
  const contentType = error.responseHeaders?.["content-type"]
    ?.split(";", 1)[0]
    ?.trim()
    .toLowerCase();
  const body = error.responseBody;
  const payload = body?.trimStart();
  return {
    contentType: !contentType
      ? "missing"
      : contentType === "application/json" || contentType.endsWith("+json")
        ? "json"
        : contentType === "text/html"
          ? "html"
          : contentType === "text/event-stream"
            ? "sse"
            : "other",
    bodyShape:
      payload === undefined
        ? "missing"
        : payload === ""
          ? "blank"
          : payload.startsWith("<")
            ? "markup"
            : payload.startsWith("{") || payload.startsWith("[")
              ? "structured"
              : /^(?:data|event):/.test(payload)
                ? "sse"
                : "other",
    bodyCharacters: body?.length ?? null,
    decoder: JSONParseError.isInstance(error.cause)
      ? "json"
      : TypeValidationError.isInstance(error.cause)
        ? "schema"
        : null,
  };
}

/** Outcome of running ONE model (with its single request-error retry). */
export type BridgeAttemptOutcome =
  | {
      kind: "ok";
      requestStartedAt: number;
      result: Awaited<ReturnType<typeof aiGenerateText>>;
      output: string;
      wireCharge?: OpenUncensoredCharge;
      creditHold?: BridgeCreditHold;
    }
  | { kind: "fail"; reason: string; failureClass: BridgeFailureClass }
  | { kind: "wallet-refused"; reason: string }
  | { kind: "aborted" };

function refusalStage(
  reason: string,
  finishReason: string,
): BridgeAttemptStage {
  if (finishReason === "content-filter") {
    return "content-filter";
  }
  return reason.startsWith("empty description")
    ? "empty-output"
    : "refusal-reply";
}

function bridgeAbortReceipt(
  signal: AbortSignal,
): Pick<BridgeAttemptRecord, "abortReason" | "abortSource"> {
  const reason: string | Error | undefined =
    typeof signal.reason === "string" || signal.reason instanceof Error
      ? signal.reason
      : undefined;
  if (reason === undefined) {
    return { abortReason: "unknown" };
  }
  if (typeof reason === "string") {
    return { abortReason: reason };
  }
  return isStreamAbort(reason)
    ? { abortReason: reason.reason, abortSource: reason.cancelSource }
    : { abortReason: parseError(reason).message };
}

/**
 * Whether a failed bridge attempt gets a second call on the same model.
 * Only a transient request error on the first attempt does.
 */
export function retriesSameModel(
  attemptIndex: number,
  endedBy: BridgeAttemptEndedBy,
  apiError?: Pick<APICallError, "isRetryable" | "statusCode">,
): boolean {
  return (
    attemptIndex === 0 &&
    endedBy === "provider-or-sdk" &&
    apiError?.isRetryable !== false &&
    // The provider transport owns rate-limit backoff. Once a 429 reaches
    // the bridge, move to the fallback instead of starting that wait again.
    apiError?.statusCode !== 429
  );
}

function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle !== "number") {
    handle.unref?.();
  }
}

async function reserveBridgeCredits(
  wallet: BridgeWallet,
  model: BridgeModelOption,
  inputTokens: number,
  maxOutputTokens: number | undefined,
  abortSignal: AbortSignal,
  logger: EndpointLogger,
): Promise<ResponseType<BridgeCreditHold | undefined>> {
  // Attachment bridges can run in parallel before the chat model's first
  // request. Give each billable request its own pool hold until its debit.
  const { user, locale, t } = wallet;
  const outputTokens =
    maxOutputTokens ?? Math.max(0, model.contextWindow - inputTokens);
  const desired = estimateTurnCredits(model, inputTokens, outputTokens);
  const minimum = estimateTurnCredits(
    model,
    inputTokens,
    Math.min(outputTokens, minAffordableOutputTokens(model)),
  );
  if (desired <= 0) {
    return success(undefined);
  }
  const { CREDIT_HOLD_KEEPALIVE_MS, CreditRepository } =
    await import("@/credits/repository");
  const batch = bridgeCreditBatch.getStore();
  const waited = new Set<string>();
  const reserve = async (): Promise<BridgeCreditAdmission> => {
    if (abortSignal.aborted) {
      return { kind: "done", result: success(undefined) };
    }
    // The database can see a hold that settles before the result arrives.
    const knownHolds = batch ? new Map(activeBridgeHolds) : undefined;
    const reserved = await CreditRepository.reserveModelRequest(
      // Siblings of one batch start together only when each holds what it
      // can run with. A worst-case hold (the route's whole output budget,
      // 131k tokens for a description of ~800) let the first call take the
      // pool, so the rest waited for it to settle: prod 2026-12-17 T3r22 and
      // h7y3, eight and three image descriptions dispatched two at a time,
      // each later start at an earlier call's end (11-30 s queued per call).
      // The debit still settles the real cost.
      {
        user,
        model: model.id,
        apiProvider: model.apiProvider,
        desired: batch ? minimum : desired,
        minimum,
      },
      logger,
      t,
      locale,
    );
    if (!reserved.success) {
      return { kind: "done", result: reserved };
    }
    const id = reserved.data.holdId;
    if (id !== null) {
      const { promise, resolve } = Promise.withResolvers<void>();
      batch?.settled.set(id, promise);
      activeBridgeHolds.set(id, promise);
      const timer = setInterval(() => {
        void CreditRepository.extendCreditHolds([id], logger);
      }, CREDIT_HOLD_KEEPALIVE_MS);
      unrefTimer(timer);
      return {
        kind: "done",
        result: success({
          id,
          release: async (settled = false) => {
            clearInterval(timer);
            try {
              if (!settled) {
                await CreditRepository.releaseCreditHolds([id], logger);
              }
            } finally {
              activeBridgeHolds.delete(id);
              resolve();
            }
          },
        }),
      };
    }
    return { kind: "refused", grant: reserved.data, knownHolds };
  };

  for (;;) {
    // Queue only the reservation so each local hold is registered before
    // another bridge sees it in the wallet. Provider calls can still overlap.
    const admission = batch ? batch.admission.then(reserve) : reserve();
    if (batch) {
      batch.admission = admission.then(
        () => undefined,
        () => undefined,
      );
    }
    const outcome = await admission;
    if (outcome.kind === "done") {
      return outcome.result;
    }
    if (abortSignal.aborted) {
      return success(undefined);
    }
    const grant = outcome.grant;
    if (batch && grant.spendable + 1e-9 >= minimum) {
      // Other bridge batches for the same wallet can block this batch too.
      // Only wait on bridge holds registered here. A chat hold can depend
      // on this bridge's output, and a hold on another node has no signal.
      const blockingBridgeHolds = (grant.holders ?? []).flatMap(
        ({ holdId }) => {
          const settled =
            batch.settled.get(holdId) ??
            outcome.knownHolds?.get(holdId) ??
            activeBridgeHolds.get(holdId);
          return settled && !waited.has(holdId) ? [{ holdId, settled }] : [];
        },
      );
      if (blockingBridgeHolds.length > 0) {
        const released = await Promise.race([
          batch.aborted.then(() => null),
          ...blockingBridgeHolds.map(({ holdId, settled }) =>
            settled.then(() => holdId),
          ),
        ]);
        if (released === null) {
          return success(undefined);
        }
        waited.add(released);
        continue;
      }
    }
    const creditsAlreadyReserved =
      grant.spendable + 1e-9 >= minimum && grant.reserved > 0;
    // Same rule as the chat request gate (loop/admit-turn.ts): every hold on the pool is
    // a fresh hold of another running reply, and none comes from this bridge
    // batch. The user sees "held by a running reply", the turn that holds the
    // credits settles them, and nothing waits on this bridge. Prod 12-17
    // 12:06 and 14:04: 19.8 and 13.6 spendable credits, all held by two
    // fresh holds of other replies (the 19.2 GLM hold debited 1.9 twenty
    // seconds later), so a 0.16-credit vision bridge was refused correctly.
    const heldByOtherReplies =
      creditsAlreadyReserved &&
      grant.activeHolderCount !== undefined &&
      grant.freshHolderCount === grant.activeHolderCount &&
      grant.freshHeldCredits !== undefined &&
      Math.abs(grant.freshHeldCredits - grant.reserved) < 1e-6 &&
      !(grant.holders ?? []).some(({ holdId }) => batch?.settled.has(holdId));
    const log = heldByOtherReplies
      ? logger.info.bind(logger)
      : logger.warn.bind(logger);
    log(
      heldByOtherReplies
        ? OperationalOutcome.CONCURRENT_BRIDGE_CREDIT_HOLD
        : "[GapFill] Bridge credit reservation refused before provider dispatch",
      {
        apiProvider: model.apiProvider,
        refusalReason: creditsAlreadyReserved
          ? "live-holds"
          : "insufficient-balance",
        // Model, amounts and holders differ per occurrence. Prod 12-17 split
        // one refusal class into two groups by these fields.
        refusalDetail: {
          modelId: model.id,
          minimumCredits: minimum,
          availableCredits: grant.available,
          spendableCredits: grant.spendable,
          reservedCredits: grant.reserved,
          activeHolderCount: grant.activeHolderCount,
          freshHolderCount: grant.freshHolderCount,
          freshHeldCredits: grant.freshHeldCredits,
          holders: grant.holders?.map(
            ({ amount, modelId, ageMs, lastRefreshAgeMs, expiresInMs }) => ({
              amount,
              modelId,
              ageMs,
              lastRefreshAgeMs,
              expiresInMs,
            }),
          ),
          reservationEvidence: {
            reason: creditsAlreadyReserved
              ? "live-holds"
              : "insufficient-balance",
            siblingHoldsWaited: waited.size,
            sampledHolds: grant.holders?.map(({ holdId }) => ({
              holdTag: createHash("sha256")
                .update(holdId)
                .digest("hex")
                .slice(0, 16),
              fromThisBridgeBatch: batch?.settled.has(holdId) ?? false,
            })),
          },
        },
      },
    );
    return fail({
      message: creditsAlreadyReserved
        ? publicCapTranslation
            .scopedT(locale)
            .t("repository.heldByRunningReply")
        : t("errors.insufficientCredits", { cost: minimum }),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
  }
}

/**
 * Run one bridge model: bounded attempts, moderation/refusal detection.
 * Refusals are deterministic, so they are never retried on the same model.
 * Every call lands in `attempts`; only debug lines are logged here, the
 * caller writes ONE row per bridge outcome.
 */
export async function attemptBridgeModel(params: {
  model: BridgeModelOption;
  toolExecutionContext: ToolExecutionContext;
  contentPart: ImagePart | FilePart;
  /** Several media parts sent together (video still frames); replaces
   *  contentPart in the request, contentPart then only describes the input. */
  contentParts?: readonly FilePart[];
  promptText: string;
  abortSignal: AbortSignal;
  logger: EndpointLogger;
  errorLabel: string;
  attempts: BridgeAttemptRecord[];
  overloadFallback?: BridgeModelOption;
  wallet?: BridgeWallet;
  /** Route whose price the person sees: the most this call may cost. */
  shownPrice?: ChatModelOption;
  settleWireCharge: (
    model: BridgeModelOption,
    charge: OpenUncensoredCharge,
    holdId?: string,
  ) => Promise<void>;
}): Promise<BridgeAttemptOutcome> {
  const { model, contentPart, promptText, abortSignal, logger, attempts } =
    params;
  const provider = ProviderFactory.getProviderForModel(
    model,
    logger,
    params.toolExecutionContext,
    undefined,
    "bridge",
    undefined,
    params.overloadFallback,
  );

  // No attempt deadline of our own (AGENTS.md: abort only on real dead
  // connections). The former fixed 150 s cut ended live calls: prod uNAuFp
  // 12-15 cut MiMo V2.6 Flash at 150 s on a 1.1 MB MP3 that the same model
  // described ~50 s into the next turn; successful bridges took up to 124 s
  // (Qwen, 17.5 MB video, 7BhWFW). A non-streaming answer is silent until it
  // is complete, so the provider transport waits like a v1 call
  // (waitForProviderResponse): a call ends on the user's stop or a drain
  // (parent signal), the provider's own error, or a closed connection.
  const messages: ModelMessage[] = [
    {
      role: "user" as const,
      content: [
        ...(params.contentParts ?? [contentPart]),
        { type: "text" as const, text: promptText },
      ],
    },
  ];
  // The route's own output limit (output-token-limit.ts), like every chat
  // step: without max_tokens the host applies its own default, which can sit
  // below what a reasoning model needs before it answers.
  const inputTokens = estimateModelMessageTokens(
    messages,
    tokenCalibrationForCreator(model.provider),
  );
  const maxOutputTokens = stepOutputTokenLimit(model, inputTokens);
  for (let attempt = 0; attempt < 2; attempt++) {
    const base = {
      modelId: model.id,
      apiProvider: model.apiProvider,
      attempt: attempt + 1,
      ...(maxOutputTokens !== undefined && { maxOutputTokens }),
    };
    const recordAbort = (): BridgeAttemptOutcome => {
      attempts.push({
        ...base,
        stage: "aborted",
        durationMs: 0,
        endedBy: "parent-stream",
        ...bridgeAbortReceipt(abortSignal),
      });
      return { kind: "aborted" };
    };
    if (abortSignal.aborted) {
      return recordAbort();
    }
    const languageModel = provider.chat(model.providerModel);
    const admissionStartedAt = performance.now();
    const reservation = params.wallet
      ? await reserveBridgeCredits(
          params.wallet,
          model,
          inputTokens,
          maxOutputTokens,
          abortSignal,
          logger,
        )
      : success(undefined);
    if (params.wallet) {
      addBridgeCreditWait(performance.now() - admissionStartedAt);
    }
    if (abortSignal.aborted) {
      if (reservation.success) {
        await reservation.data?.release();
      }
      return recordAbort();
    }
    if (!reservation.success) {
      const { errorCode, errorKey } = reservation.errorType;
      const meta = {
        modelId: model.id,
        apiProvider: model.apiProvider,
        errorType: errorKey,
      };
      if (errorCode >= 500) {
        logger.error("[GapFill] Could not reserve bridge credits", meta);
      } else if (errorKey !== ErrorResponseTypes.PAYMENT_REQUIRED.errorKey) {
        logger.warn(
          "[GapFill] Bridge billing refused before provider dispatch",
          meta,
        );
      }
      return { kind: "wallet-refused", reason: reservation.message };
    }
    const creditHold = reservation.data;
    const requestStartedAt = Date.now();
    let settlesInCaller = false;
    let settledWireHold = false;
    let settlement: Promise<OpenUncensoredCharge | null> | undefined;
    const settle = (): Promise<OpenUncensoredCharge | null> => {
      settlement ??= (async (): Promise<OpenUncensoredCharge | null> => {
        const charge = await takeOpenUncensoredCharge(
          languageModel,
          "gap-fill-bridge",
          undefined,
          undefined,
          params.shownPrice,
        );
        if (charge && charge.credits > 0) {
          await params.settleWireCharge(model, charge, creditHold?.id);
          settledWireHold = true;
        }
        return charge;
      })();
      return settlement;
    };
    try {
      const result = await aiGenerateText({
        model: languageModel,
        abortSignal,
        messages,
        maxOutputTokens,
        ...describeMediaOptions(
          model,
          contentPart.type === "file" ? contentPart.mediaType : "image/*",
        ),
      });
      const output = result.text.trim();
      const refusal = detectVisionRefusal(output, result.finishReason);
      const durationMs = Date.now() - requestStartedAt;
      const answerUsage = {
        outputTokens: result.usage.outputTokens,
        reasoningTokens: result.usage.outputTokenDetails.reasoningTokens,
      };
      const upstreamRequestId = extractLanguageModelRequestId(
        result.response,
        result.providerMetadata,
      );
      const responseReceipt = {
        requestStartedAt: new Date(requestStartedAt).toISOString(),
        ...mediaResponseReceipt(result.response.headers),
      };
      const rawServingProvider =
        result.providerMetadata?.[model.apiProvider]?.provider;
      const upstreamProvider =
        typeof rawServingProvider === "string" &&
        /^[a-z0-9][a-z0-9 /_.-]{0,79}$/i.test(rawServingProvider)
          ? rawServingProvider
          : undefined;
      if (refusal) {
        const stage = refusalStage(refusal, result.finishReason);
        // A provider that stopped after returning only reasoning supplied
        // neither an answer nor an explicit content refusal.
        const reasoningOnly = isReasoningOnlyVisionOutput(
          refusal,
          answerUsage.reasoningTokens,
          result.reasoningText,
        );
        attempts.push({
          ...base,
          stage,
          durationMs,
          finishReason: result.finishReason,
          ...answerUsage,
          textChars: result.text.length,
          reasoningChars: result.reasoningText?.length ?? 0,
          upstreamRequestId,
          ...responseReceipt,
          ...(upstreamProvider && { upstreamProvider }),
          error: refusal,
        });
        logger.debug(`[GapFill] ${params.errorLabel} bridge model refused`, {
          modelId: model.id,
          reason: refusal,
        });
        return {
          kind: "fail",
          reason: refusal,
          failureClass: reasoningOnly ? "provider-error" : "content-refusal",
        };
      }
      attempts.push({
        ...base,
        stage: "ok",
        durationMs,
        finishReason: result.finishReason,
        ...answerUsage,
        upstreamRequestId,
        ...responseReceipt,
        ...(upstreamProvider && { upstreamProvider }),
      });
      const wireCharge = (await settle()) ?? undefined;
      settlesInCaller = wireCharge === undefined;
      return {
        kind: "ok",
        result,
        output,
        requestStartedAt,
        wireCharge,
        creditHold: settlesInCaller ? creditHold : undefined,
      };
    } catch (attemptErr) {
      const parsedAttemptErr = parseError(attemptErr);
      const sdkRetryError = RetryError.isInstance(attemptErr)
        ? attemptErr
        : null;
      const finalError = sdkRetryError?.lastError ?? attemptErr;
      const apiError = APICallError.isInstance(finalError) ? finalError : null;
      const localError = apiError ? null : parseError(finalError);
      const providerFailureLogged = sdkRetryError
        ? sdkRetryError.errors.length > 0 &&
          sdkRetryError.errors.every(
            (error) => error instanceof Error && isProviderFailureLogged(error),
          )
        : finalError instanceof Error && isProviderFailureLogged(finalError);
      // Keep package and source locations. Stack messages can contain
      // provider data, and URLs or absolute paths are unnecessary here.
      const localStackFrames = localError?.stack
        ?.split("\n")
        .slice(1)
        .flatMap((line) => {
          const frame =
            /(?:^|\/)((?:node_modules|src)\/[\w@./-]+:\d+:\d+)/.exec(line)?.[1];
          return frame ? [frame] : [];
        })
        .slice(0, 5);
      const endedBy: BridgeAttemptEndedBy = abortSignal.aborted
        ? "parent-stream"
        : "provider-or-sdk";
      const record: BridgeAttemptRecord = {
        ...base,
        stage: "request-error",
        durationMs: Date.now() - requestStartedAt,
        requestStartedAt: new Date(requestStartedAt).toISOString(),
        ...mediaResponseReceipt(apiError?.responseHeaders),
        endedBy,
        ...(apiError && bridgeHttpFailureReceipt(apiError)),
        ...(providerFailureLogged && { providerFailureLogged }),
        upstreamRetryable: apiError?.isRetryable,
        upstreamResponse: apiError
          ? describeBridgeResponse(apiError)
          : undefined,
        sdkRetryCount: sdkRetryError?.errors.length,
        sdkEarlierFailures: sdkRetryError?.errors
          .slice(0, -1)
          .slice(-3)
          .filter((error) => APICallError.isInstance(error))
          .map(bridgeHttpFailureReceipt),
        errorName: localError?.name ?? apiError?.name,
        localStackFrames,
        error: parsedAttemptErr.message,
      };
      // Parent stream cancelled -> stop immediately.
      if (abortSignal.aborted) {
        attempts.push({
          ...record,
          stage: "aborted",
          ...bridgeAbortReceipt(abortSignal),
        });
        return { kind: "aborted" };
      }
      // A provider moderation block (Gemini PROHIBITED_CONTENT / SAFETY,
      // Alibaba data_inspection_failed, content-filter refusals) is
      // deterministic: retrying the same payload on the same model only
      // bills a second refusal.
      const paused = isModelFamilyPause(
        apiError?.statusCode,
        apiError?.responseBody,
      );
      if (!paused && isModerationError(parsedAttemptErr.message)) {
        attempts.push({ ...record, stage: "provider-moderation" });
        return {
          kind: "fail",
          reason: `refused by provider moderation: ${parsedAttemptErr.message}`,
          failureClass: "content-refusal",
        };
      }
      // OpenRouter 403 Terms of Service refusal for a model family: hold the
      // route so subsequent bridge calls go straight to the fallback instead of
      // repeating a deterministic 403.
      if (
        apiError?.statusCode === 403 &&
        (isProviderTermsRefusalText(parsedAttemptErr.message) ||
          isProviderTermsRefusalText(apiError.responseBody ?? null))
      ) {
        recordRouteStall(model.apiProvider, model.providerModel, {
          kind: "provider-terms-refused",
          providerRequestId: record.upstreamRequestId ?? null,
          requester: routeStallRequester(logger),
        });
      }
      attempts.push(record);
      logger.debug(`[GapFill] ${params.errorLabel} bridge attempt failed`, {
        modelId: model.id,
        attempt: attempt + 1,
        error: parsedAttemptErr.message,
      });
      if (!retriesSameModel(attempt, endedBy, apiError ?? undefined)) {
        return {
          kind: "fail",
          reason: paused ? MODEL_PAUSED_REASON : parsedAttemptErr.message,
          failureClass: "provider-error",
        };
      }
    } finally {
      try {
        await settle();
      } finally {
        if (!settlesInCaller) {
          await creditHold?.release(settledWireHold);
        }
      }
    }
  }
  return {
    kind: "fail",
    reason: "no attempt completed",
    failureClass: "provider-error",
  };
}

/** State the fallback picker sees after a model failed. */
interface BridgeFallbackState {
  tried: readonly BridgeModelOption[];
  refused: readonly BridgeModelOption[];
  failureClass: BridgeFailureClass;
}

type BridgeFallbackResolver = (
  state: BridgeFallbackState,
) => BridgeModelOption | null;

/**
 * Video bridge model for one turn: the picked (or default) video vision
 * model. A route held after a stall goes to another route of the SAME model
 * when one is servable; it is never swapped for another model (Max
 * 2026-12-18).
 */
export function resolveVideoBridgeModel(
  bridgeContext: BridgeContext,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ReturnType<typeof ModalityResolver.resolveVideoVisionModel> {
  const resolved = ModalityResolver.resolveVideoVisionModel(
    bridgeContext,
    user,
    availability,
  );
  if (!resolved || !isRouteStalled(resolved)) {
    return resolved;
  }
  return (
    ModalityResolver.nextSameModelRoute(
      resolved,
      [resolved],
      user,
      availability,
      (route) =>
        ModalityResolver.isVideoVisionRoute(route) && !isRouteStalled(route),
    ) ?? resolved
  );
}

/** Same-model routes and the refusal message inputs for one bridge. */
interface BridgeRoutes {
  /** Another route of the model in `tried[0]`; never another model. */
  next: BridgeFallbackResolver;
  /** Names of the other models that can describe this modality. */
  alternatives: (failedId: string) => string;
  /** Route whose price the person sees: the most a call may cost. */
  shown: (modelId: string) => ChatModelOption | undefined;
}

function bridgeRoutes(
  modality: Modality,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): BridgeRoutes {
  const routeOk = (route: ModelOptionTokenBased): boolean =>
    !isRouteStalled(route) &&
    (modality === "video"
      ? ModalityResolver.isVideoVisionRoute(route)
      : modality === "audio" || ModalityResolver.isVisionRoute(route));
  return {
    next: ({ tried }) => {
      const [requested] = tried;
      return requested
        ? ModalityResolver.nextSameModelRoute(
            requested,
            tried,
            user,
            availability,
            routeOk,
          )
        : null;
    },
    alternatives: (failedId) =>
      ModalityResolver.alternativeVisionModelNames(
        modality,
        failedId,
        user,
        availability,
      ),
    shown: (modelId) => shownRoute(modelId, user, availability),
  };
}

function isExplicitContentRefusalStage(stage: BridgeAttemptStage): boolean {
  return (
    stage === "refusal-reply" ||
    stage === "content-filter" ||
    stage === "provider-moderation"
  );
}

/** Fingerprint-stable summary of a chain: "model:stage" per attempt. */
function attemptStages(attempts: readonly BridgeAttemptRecord[]): string[] {
  return attempts.map((a) => `${a.modelId}:${a.stage}`);
}

/**
 * Run the bridge model chain: the resolved model first, then other routes
 * of that SAME model (never another model, vision-fallback.ts) until one
 * describes the media or no route is left. The bridge outcome carries every
 * attempt and records recovered failures that have no provider error receipt.
 */
export async function runBridgeChain(params: {
  model: BridgeModelOption;
  resolveFallback: BridgeFallbackResolver;
  attempt: (
    model: BridgeModelOption,
    attempts: BridgeAttemptRecord[],
    overloadFallback?: BridgeModelOption,
  ) => Promise<BridgeAttemptOutcome>;
  bridgeType: "stt" | "vision" | "translation" | "tts";
  modality: Modality;
  inputContext: Record<string, string | number | undefined>;
  logger: EndpointLogger;
  errorLabel: string;
  streamRunId?: string;
  /**
   * The caller tries another way when this chain gives no description (a
   * refused video goes on as still frames): a chain without a provider error
   * then logs a warn and the caller logs the terminal row.
   */
  continuesWith?: string;
}): Promise<
  | {
      kind: "ok";
      model: BridgeModelOption;
      outcome: Extract<BridgeAttemptOutcome, { kind: "ok" }>;
    }
  | {
      kind: "fail";
      reason: string;
      walletRefused?: true;
      /** Every attempt was an explicit content-policy refusal. */
      contentRefused?: true;
    }
  | { kind: "aborted" }
> {
  const { model, resolveFallback, bridgeType, modality, logger, errorLabel } =
    params;
  const attempts: BridgeAttemptRecord[] = [];
  const tried: BridgeModelOption[] = [];
  const refused: BridgeModelOption[] = [];
  const failureClasses: BridgeFailureClass[] = [];
  const reasons: string[] = [];
  let walletRefused = false;
  let terminalPolicyRefusal = false;
  let current: BridgeModelOption | null = model;

  const chainContext = (): Record<
    string,
    | string
    | number
    | string[]
    | undefined
    | { attempts: BridgeAttemptRecord[]; failureClasses: BridgeFailureClass[] }
  > => ({
    ...params.inputContext,
    bridgeType,
    modality,
    requestedModelId: model.id,
    modelsTried: tried.length,
    attemptStages: attemptStages(attempts),
    visionAttempt: { attempts, failureClasses: [...failureClasses] },
  });

  while (current) {
    tried.push(current);
    // Our provider account refuses every request (spend cap, balance hold
    // recorded by the provider wrapper, route-stall-breaker.ts): the wrapper
    // would answer this attempt from the recorded refusal, so it cannot
    // describe anything. Go straight to the next model; the hold itself was
    // logged once per episode at warn by the wrapper (prod 12-08 21:24-21:58
    // JpRS50/Xugv7W/ldtewC/1wundt: NanoGPT key cap, two failed attempts per
    // image before the fallback served).
    const hold = activeProviderAccountHold(current.apiProvider);
    const next: BridgeModelOption | null = hold
      ? resolveFallback({ tried, refused, failureClass: "provider-error" })
      : null;
    if (hold && next) {
      logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
        source: "bridge-chain",
        bridgeType,
        modality,
        heldProvider: current.apiProvider,
        holdReason: hold.reason,
        skippedModelId: current.id,
        fallbackModelId: next.id,
      });
      reasons.push(`${current.id}: provider account held (${hold.reason})`);
      current = next;
      continue;
    }
    if (!hold && isRouteStalled(current)) {
      const stalledFallback = resolveFallback({
        tried,
        refused,
        failureClass: "provider-error",
      });
      if (stalledFallback) {
        logger.info("[GapFill] Skipping stalled bridge route", {
          bridgeType,
          modality,
          stalledModelId: current.id,
          stalledProvider: current.apiProvider,
          fallbackModelId: stalledFallback.id,
        });
        reasons.push(`${current.id}: route stalled`);
        current = stalledFallback;
        continue;
      }
    }
    // Keep NanoGPT's normal retry policy when no other provider can take
    // this attachment within the remaining chain budget.
    const overloadFallback: BridgeModelOption | null =
      current.apiProvider === ApiProvider.NANO_GPT &&
      tried.length < maxBridgeModels([...failureClasses, "provider-error"])
        ? resolveFallback({ tried, refused, failureClass: "provider-error" })
        : null;
    const attemptsBefore = attempts.length;
    const outcome = await params.attempt(
      current,
      attempts,
      overloadFallback &&
        overloadFallback.apiProvider !== current.apiProvider &&
        !activeProviderAccountHold(overloadFallback.apiProvider) &&
        !isRouteStalled(overloadFallback)
        ? overloadFallback
        : undefined,
    );
    addBridgeProviderTime(attempts.slice(attemptsBefore));
    if (outcome.kind === "wallet-refused") {
      if (attempts.length === 0) {
        return { kind: "fail", reason: outcome.reason, walletRefused: true };
      }
      reasons.push(outcome.reason);
      walletRefused = true;
      break;
    }
    if (outcome.kind === "aborted") {
      const lastAttempt = attempts.at(-1);
      const abortReason = lastAttempt?.abortReason ?? "unknown";
      const abortMeta = {
        ...chainContext(),
        aborted: true,
        abortReason,
        abortSource: lastAttempt?.abortSource,
        ...(params.streamRunId ? { streamRunId: params.streamRunId } : {}),
        cancelledModelId: current.id,
        cancelledProvider: current.apiProvider,
        durationMs: attempts.reduce(
          (total, attempt) => total + attempt.durationMs,
          0,
        ),
      };
      // The parent intentionally ends the bridge on Stop or when a newer
      // run owns the thread. A shutdown, an unverified abort, or a chain
      // with a provider failure still needs its warning and attempt history.
      const priorAttempts = attempts.slice(0, -1);
      const userCancelledReason: string = AbortReason.USER_CANCELLED;
      const supersededReason: string = AbortReason.SUPERSEDED;
      const replaced =
        abortReason === supersededReason &&
        lastAttempt?.abortSource === "replacement";
      if (
        lastAttempt?.endedBy === "parent-stream" &&
        (abortReason === userCancelledReason || replaced) &&
        (lastAttempt.upstreamStatus ?? 0) < 400 &&
        !lastAttempt.sdkEarlierFailures?.length &&
        priorAttempts.every((attempt) =>
          isExplicitContentRefusalStage(attempt.stage),
        )
      ) {
        logger.info(
          replaced
            ? OperationalOutcome.GAP_FILL_BRIDGE_SUPERSEDED
            : OperationalOutcome.GAP_FILL_BRIDGE_USER_CANCELLED,
          abortMeta,
        );
      } else {
        logger.warn(`[GapFill] ${errorLabel} bridge call aborted`, abortMeta);
      }
      return { kind: "aborted" };
    }
    if (outcome.kind === "ok") {
      if (attempts.length > 1) {
        const recoveredMeta = {
          ...chainContext(),
          outcome: "recovered",
          modelId: current.id,
          apiProvider: current.apiProvider,
        };
        const priorAttempts = attempts.slice(0, -1);
        const onlyContentRefusals =
          priorAttempts.length > 0 &&
          priorAttempts.every((attempt) =>
            isExplicitContentRefusalStage(attempt.stage),
          );
        if (onlyContentRefusals) {
          logger.info(
            OperationalOutcome.GAP_FILL_BRIDGE_REFUSAL_FALLBACK_RECOVERED,
            recoveredMeta,
          );
        } else {
          const failedProviders = [
            ...new Set(
              priorAttempts
                .filter(({ stage }) => stage === "request-error")
                .map(({ apiProvider }) => apiProvider),
            ),
          ];
          const message = `[GapFill] ${errorLabel} bridge recovered after failed attempts`;
          if (
            failedProviders.length > 0 &&
            priorAttempts.every(
              (attempt) =>
                isExplicitContentRefusalStage(attempt.stage) ||
                (attempt.stage === "request-error" &&
                  attempt.providerFailureLogged),
            )
          ) {
            logger.info(
              OperationalOutcome.GAP_FILL_BRIDGE_PROVIDER_FALLBACK_RECOVERED,
              { ...recoveredMeta, failedProviders },
            );
          } else if (failedProviders.length > 0) {
            logger.error(`${message} at ${failedProviders.join(", ")}`, {
              ...recoveredMeta,
              failedProviders,
            });
          } else {
            logger.warn(message, recoveredMeta);
          }
        }
      }
      return { kind: "ok", model: current, outcome };
    }
    reasons.push(`${current.id}: ${outcome.reason}`);
    failureClasses.push(outcome.failureClass);
    if (outcome.failureClass === "content-refusal") {
      refused.push(current);
      const lastAttempt = attempts.at(-1);
      if (
        endsOnContentRefusal(current) &&
        (lastAttempt?.stage === "content-filter" ||
          lastAttempt?.stage === "provider-moderation")
      ) {
        terminalPolicyRefusal = true;
        break;
      }
    }
    current =
      tried.length < maxBridgeModels(failureClasses)
        ? resolveFallback({
            tried,
            refused,
            failureClass: outcome.failureClass,
          })
        : null;
    if (current) {
      logger.debug(`[GapFill] ${errorLabel} bridge falling back`, {
        failedModelId: tried.at(-1)?.id,
        fallbackModelId: current.id,
        failureClass: outcome.failureClass,
      });
    }
  }

  const failureMeta = {
    ...chainContext(),
    outcome: failureClasses.every((c) => c === "content-refusal")
      ? "refused"
      : "failed",
    failureClasses: [...new Set(failureClasses)],
  };
  const allExplicitContentRefusals =
    attempts.length > 0 &&
    attempts.every((attempt) => isExplicitContentRefusalStage(attempt.stage));
  // Every tried provider explicitly refused the media under its content policy:
  // zero credits are billed to the user and GapFillExecutor instructs the chat
  // model to tell the user plainly that the attachment could not be described.
  // Keep empty-output, request-error, and mixed chains at error.
  if (allExplicitContentRefusals) {
    logger.info(
      OperationalOutcome.GAP_FILL_BRIDGE_CONTENT_REFUSED,
      failureMeta,
    );
  } else if (
    params.continuesWith &&
    !walletRefused &&
    !terminalPolicyRefusal &&
    !failureClasses.includes("provider-error")
  ) {
    logger.warn(
      `[GapFill] ${errorLabel} bridge gave no description, trying ${params.continuesWith}`,
      failureMeta,
    );
  } else {
    logger.error(`[GapFill] ${errorLabel} bridge failed`, failureMeta);
  }
  return {
    kind: "fail",
    reason: reasons.join("; "),
    ...(walletRefused ? { walletRefused: true as const } : {}),
    ...((allExplicitContentRefusals || terminalPolicyRefusal) && !walletRefused
      ? { contentRefused: true as const }
      : {}),
  };
}

/**
 * Shared tail for all bridge calls: run the model chain, emit completion,
 * deduct credits. A failure is always returned as an explicit bridgeFail
 * (never as text that could pass for a description).
 */
async function runBridgeCall(params: {
  model: BridgeModelOption;
  /** Same-model routes only: the picked model is never swapped. */
  routes: BridgeRoutes;
  toolExecutionContext: ToolExecutionContext;
  contentPart: ImagePart | FilePart;
  promptText: string;
  abortSignal: AbortSignal;
  chatMessageId: string | null;
  /** Attachment being described (tags the cached variant). */
  attachmentId: string | undefined;
  bridgeType: "stt" | "vision" | "translation" | "tts";
  modality: Modality;
  /** Credit feature label; the model id that produced the output is appended. */
  creditFeaturePrefix: string;
  /** Bill the call even when there is no chat message to attach it to. */
  billWithoutMessage?: boolean;
  dbWriter: MessageDbWriter;
  user: JwtPayloadType;
  logger: EndpointLogger;
  errorLabel: string;
  /** Present only for LLM calls describing uploaded audio. */
  audioTextEvidence?: Pick<BridgeTextSource, "reason" | "sttFallback">;
  /** Several media parts sent together (see attemptBridgeModel). */
  contentParts?: readonly FilePart[];
  /**
   * Another way to describe the media when the chain gave none (not on a
   * wallet refusal or abort): a refused video goes on as still frames.
   */
  onChainFailed?: {
    label: string;
    run: (reason: string) => Promise<BridgeCallResult>;
  };
  /**
   * Caller-managed fallback that runs after this bridge call returns a
   * failure (e.g., audio LLM bridge falling back to speech-to-text).
   */
  continuesWith?: string;
}): Promise<BridgeCallResult> {
  const {
    model,
    contentPart,
    chatMessageId,
    attachmentId,
    bridgeType,
    modality,
    creditFeaturePrefix,
    billWithoutMessage,
    dbWriter,
    user,
    logger,
    errorLabel,
  } = params;

  const media =
    contentPart.type === "file" ? contentPart.data : contentPart.image;
  const mediaBytes =
    media instanceof ArrayBuffer || ArrayBuffer.isView(media)
      ? media.byteLength
      : undefined;
  if (modality === "audio") {
    if (params.abortSignal.aborted) {
      return null;
    }
    const inlineAudioBytes =
      typeof media === "string"
        ? Buffer.byteLength(media, "base64")
        : mediaBytes;
    if (inlineAudioBytes !== undefined && inlineAudioBytes > MAX_UPLOAD_BYTES) {
      logger.warn("[GapFill] Audio exceeds the inline vision payload limit", {
        inlineAudioBytes,
        maxBytes: MAX_UPLOAD_BYTES,
        bridgeType,
        continuesWith: params.continuesWith,
      });
      return bridgeFail("audio exceeds the inline vision payload limit");
    }
  }
  const inputContext = {
    mediaType: contentPart.mediaType,
    inputRepresentation:
      media instanceof URL
        ? "url"
        : typeof media === "string"
          ? "inline-text"
          : mediaBytes === undefined
            ? "structured"
            : "binary",
    bridgeInputSize: typeof media === "string" ? media.length : mediaBytes,
    // A vendor that only says "invalid request" leaves the file as the one
    // unknown: its magic bytes tell what was really sent.
    ...(modality === "audio" &&
      typeof media === "string" && {
        audioHeadHex: readAudioSignature(Buffer.from(media, "base64")).headHex,
      }),
  };

  const execution = dbWriter.toolExecutionContext;
  const ownerMetered =
    execution.ownerUsageRun?.actorId === user.id &&
    isOwnerMetered(
      user,
      execution.relayReceiver ||
        execution.remoteHttpDispatch ||
        execution.remoteOriginInstanceId
        ? "inbound-remote"
        : "local",
    );
  const billedWithoutWire = Boolean(chatMessageId || billWithoutMessage);
  let creditHold: BridgeCreditHold | undefined;
  let settledHold = false;

  try {
    const chain = await runBridgeChain({
      model,
      resolveFallback: params.routes.next,
      attempt: (candidate, attempts, overloadFallback) =>
        attemptBridgeModel({
          ...params,
          model: candidate,
          attempts,
          overloadFallback,
          shownPrice: params.routes.shown(candidate.id),
          wallet:
            !ownerMetered &&
            (billedWithoutWire ||
              candidate.apiProvider === ApiProvider.OPENUNCENSORED)
              ? {
                  user,
                  locale: dbWriter.deps.locale,
                  t: dbWriter.deps.creditsT,
                }
              : undefined,
          settleWireCharge: (usedModel, charge, holdId) =>
            dbWriter.deductAndEmitCredits({
              user,
              amount: charge.credits,
              feature: `${creditFeaturePrefix}:${usedModel.id}`,
              type: "model",
              model: usedModel.id,
              apiProvider: usedModel.apiProvider,
              upstreamCost: charge.upstreamCost,
              tokenUsage: charge.tokenUsage,
              providerJob: charge.providerJob,
              settlesHoldIds: holdId === undefined ? undefined : [holdId],
            }),
        }),
      bridgeType,
      modality,
      inputContext,
      logger,
      errorLabel,
      streamRunId: execution.streamRunId,
      continuesWith: params.onChainFailed?.label ?? params.continuesWith,
    });
    if (chain.kind === "aborted") {
      return null;
    }
    if (chain.kind === "fail") {
      if (chain.contentRefused) {
        // No other model is tried (Max 2026-12-18): the chat model tells the
        // user which model refused and which ones can take this media.
        return bridgeFail(
          `${model.name} refused this ${modality} under its provider's content policy (${chain.reason}). It is not replaced by another model. Models that can describe ${modality}: ${params.routes.alternatives(model.id) || "none available"}. The user can pick one of them as the ${modality} vision model in the favorite settings and send the ${modality} again`,
        );
      }
      if (
        params.onChainFailed &&
        !chain.walletRefused &&
        !params.abortSignal.aborted
      ) {
        return await params.onChainFailed.run(chain.reason);
      }
      return bridgeFail(chain.reason);
    }
    const usedModel = chain.model;
    const { result, output, requestStartedAt, wireCharge } = chain.outcome;
    creditHold = chain.outcome.creditHold;
    const cache = readCacheUsage(
      result.usage,
      result.providerMetadata,
      usedModel.providerModel.startsWith("anthropic/"),
    );
    const { credits: creditCost, upstreamCost } =
      wireCharge ??
      TokenAccumulator.chargeSingleCall(
        usedModel,
        {
          inputTokens: result.usage.inputTokens ?? 0,
          outputTokens: result.usage.outputTokens ?? 0,
          ...cache,
          requestStartedAt,
          promptCountKnown: (result.usage.inputTokens ?? 0) > 0,
        },
        result.providerMetadata,
        logger,
        undefined,
        params.routes.shown(usedModel.id),
      );

    if (chatMessageId) {
      const variant: MessageVariant = {
        modality: "text",
        content: output,
        modelId: usedModel.id,
        creditCost,
        createdAt: new Date().toISOString(),
        bridgeType,
        ...(attachmentId ? { attachmentId } : {}),
      };

      await dbWriter.emitGapFillCompleted({
        messageId: chatMessageId,
        bridgeType,
        modality,
        variant,
      });
    }

    if (!wireCharge && creditCost > 0 && billedWithoutWire) {
      await dbWriter.deductAndEmitCredits({
        user,
        amount: creditCost,
        feature: `${creditFeaturePrefix}:${usedModel.id}`,
        type: "model",
        model: usedModel.id,
        apiProvider: usedModel.apiProvider,
        upstreamCost,
        tokenUsage: {
          cachedInputTokens: cache.cachedInputTokens,
          cacheWriteTokens: cache.cacheWriteTokens,
        },
        providerJob: mergeProviderJobIds([
          extractLanguageModelRequestId(result.response),
        ]),
        settlesHoldIds: creditHold === undefined ? undefined : [creditHold.id],
      });
      settledHold = true;
    }

    if (params.audioTextEvidence) {
      recordBridgeTextSource({
        ...params.audioTextEvidence,
        path: "llm-bridge",
        provider: usedModel.apiProvider,
        model: usedModel.id,
      });
    }
    return output;
  } catch (err) {
    // Not a model failure (those are caught per attempt): provider setup,
    // the completion emit or the credit deduction threw.
    const parsed = parseError(err);
    logger.warn(`[GapFill] ${errorLabel} bridge threw outside the model call`, {
      ...inputContext,
      error: parsed.message,
      errorStack: parsed.stack,
      modelId: model.id,
      modality,
      bridgeType,
    });
    return bridgeFail(parsed.message);
  } finally {
    await creditHold?.release(settledHold);
  }
}

type RunBridgeCallParams = Parameters<typeof runBridgeCall>[0];

const VIDEO_FRAMES_LABEL = "still frames";

/** Compares a role-pool id with another pool's id (different enums). */
function sameModelId(a: string, b: string): boolean {
  return a === b;
}

/**
 * A video the video model failed on (not a content refusal), described from
 * evenly spaced still frames by the SAME model (same chain as the
 * describe_video tool). Frames never go to another model (Max 2026-12-18);
 * a model that takes no images gets no frames. The text says it came from
 * frames, so the chat model never claims to have seen motion or heard audio.
 */
async function bridgeVideoFromFrames(
  params: Omit<
    RunBridgeCallParams,
    | "model"
    | "routes"
    | "contentPart"
    | "contentParts"
    | "promptText"
    | "creditFeaturePrefix"
    | "errorLabel"
    | "onChainFailed"
  > & {
    videoData: FilePart["data"];
    videoReason: string;
    /** The video model: frames go to this same model, never another one. */
    videoModelId: string;
    availability: AgentEnvAvailability;
  },
): Promise<BridgeCallResult> {
  const {
    videoData,
    videoReason,
    videoModelId,
    availability,
    logger,
    user,
    ...call
  } = params;
  const imageModel =
    filterImageVisionModels(null, user, availability)
      .filter(ModalityResolver.isVisionRoute)
      .find((candidate) => sameModelId(candidate.id, videoModelId)) ?? null;
  const videoBytes = imageModel
    ? await mediaAttachmentBytes(videoData, call.abortSignal)
    : null;
  const frames = videoBytes
    ? await extractVideoFrames(videoBytes, logger, call.abortSignal)
    : null;
  if (call.abortSignal.aborted) {
    return null;
  }
  if (!imageModel || !frames?.ok) {
    const framesReason = !imageModel
      ? `${videoModelId} takes no still images`
      : !videoBytes
        ? "video bytes unavailable"
        : `frames unavailable (${frames && !frames.ok ? frames.reason : "unknown"})`;
    logger.error("[GapFill] Video vision bridge failed", {
      videoReason,
      framesFallback: framesReason,
      modality: call.modality,
      bridgeType: call.bridgeType,
    });
    return bridgeFail(`${videoReason}; ${framesReason}`);
  }
  const frameParts: FilePart[] = frames.frames.map((frame) => ({
    type: "file",
    data: frame.bytes,
    mediaType: frame.mimeType,
  }));
  const [firstFrame] = frameParts;
  if (!firstFrame) {
    return bridgeFail(`${videoReason}; frames unavailable (no-picture)`);
  }
  const described = await runBridgeCall({
    ...call,
    logger,
    user,
    model: imageModel,
    routes: {
      ...bridgeRoutes("image", user, availability),
      alternatives: bridgeRoutes("video", user, availability).alternatives,
    },
    contentPart: firstFrame,
    contentParts: frameParts,
    promptText: videoFramesBridgePrompt(frames.frames, frames.durationSeconds),
    creditFeaturePrefix: "video-frames-bridge",
    errorLabel: "Video frames vision",
  });
  if (described === null) {
    return null;
  }
  // isBridgeFail narrows a plain string to never in its false branch.
  const description: string = described;
  if (isBridgeFail(described)) {
    return bridgeFail(`${videoReason}; ${getBridgeFailReason(described)}`);
  }
  logger.info(OperationalOutcome.VIDEO_DESCRIBED_FROM_FRAMES, {
    source: "chat-bridge",
    videoReason,
    imageModelId: imageModel.id,
    frameCount: frames.frames.length,
    durationSeconds: frames.durationSeconds,
  });
  return `${videoFramesNote(frames.frames)}\n\n${description}`;
}

function frameTimeLabel(frame: VideoFrame): string {
  return `${frame.atSeconds.toFixed(1)}s`;
}

function videoFramesBridgePrompt(
  frames: readonly VideoFrame[],
  durationSeconds: number,
): string {
  return `These ${frames.length} images are still frames from one ${durationSeconds.toFixed(1)}-second video, in order, taken at ${frames.map(frameTimeLabel).join(", ")}.

${BRIDGE_PROMPTS.video}

There is no audio track available to you: describe only what the frames show, and say how people, objects and scenes change from one frame to the next.`;
}

function videoFramesNote(frames: readonly VideoFrame[]): string {
  return `[Described from ${frames.length} still frames (${frames.map(frameTimeLabel).join(", ")}) because the video models refused this clip. Motion between frames and audio were not observed.]`;
}

/** File extension speech providers read the format from, per audio MIME type. */
const AUDIO_UPLOAD_EXTENSIONS: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/m4a": "m4a",
  "audio/x-m4a": "m4a",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/x-flac": "flac",
};

/** Raw bytes of an audio or video attachment part (inline data or our storage URL). */
async function mediaAttachmentBytes(
  data: FilePart["data"],
  signal: AbortSignal,
  onFailure?: (failure: StorageFileReadFailure) => void,
): Promise<Buffer | null> {
  if (signal.aborted) {
    return null;
  }
  const inline = inlineDataToBuffer(data);
  if (inline) {
    return inline;
  }
  const href =
    data instanceof URL ? data.href : typeof data === "string" ? data : null;
  if (!href) {
    return null;
  }
  return fetchStorageFileBytes(href, undefined, undefined, onFailure, signal);
}

/**
 * Raw bytes of the file a stored media tool result names. The history shows
 * the model a chat file by its short name, so the name is turned back into the
 * file first (prod 0niU94b-fepf6f1r 2026-12-28: the name was read as a link,
 * and a text model never got the description of a made picture).
 */
export async function toolResultMediaBytes(
  mediaUrl: string,
  context: ToolExecutionContext,
  signal: AbortSignal,
  onFailure?: (failure: StorageFileReadFailure) => void,
): Promise<Buffer | null> {
  const path = chatMediaNames(context)?.pathOf(mediaUrl) ?? mediaUrl;
  if (path.startsWith("data:")) {
    return inlineDataToBuffer(path);
  }
  return fetchStorageFileBytes(path, undefined, undefined, onFailure, signal);
}

/**
 * The text the chat model reads for an STT-transcribed audio attachment
 * (wrapped by formatBridgedAttachmentText like every bridge output, and
 * cached as the attachment's variant). It names the file and says plainly
 * that only the spoken words are known, so the model does not claim to have
 * heard voice, tone, music or other sounds.
 */
export function formatSttTranscript(
  filename: string | undefined,
  sttModelId: string,
  text: string,
): string {
  const name = filename ? `"${filename}"` : "the audio file";
  return `Speech transcript of ${name} (speech-to-text model ${sttModelId}). Words only: voice, tone, music and other sounds are not described.\n${text}`;
}

/** Why an audio attachment went to the LLM bridge instead of an STT transcript. */
type SttAttachmentOutcome =
  | { kind: "transcript"; transcription: SttTranscription }
  | {
      kind: "fallback";
      reason: "stt-failed" | "no-speech" | "stt-unavailable";
      /** STT failure message (shown to the model only if the bridge fails too). */
      detail?: string;
    }
  | { kind: "aborted" };

/**
 * Transcribe an audio attachment on the dedicated STT route voice input uses.
 *
 * Fallback rule (to the audio LLM bridge), evidence only:
 * - STT failed: provider error, no route/credentials, rejected format, a
 *   wallet refusal (nothing is billed for a failed transcription), or the
 *   bytes could not be read.
 * - No speech: STT succeeded but returned an empty transcript (music, sound
 *   effects, noise, silence). The STT call is billed like voice input bills
 *   an empty recording; the LLM bridge then describes the sound.
 * Not used: confidence or language thresholds (no measured cut-off; providers
 * report them inconsistently) and a prompt-intent check ("what's the tone?")
 * that keyword lists in 10 locales cannot make reliable. The transcript label
 * tells the model it only has the words, so it says so instead of guessing.
 */
async function transcribeAudioAttachment(params: {
  part: FilePart;
  fileData: FilePart;
  canFallBackToDescription: boolean;
  bridgeContext: BridgeContext;
  abortSignal: AbortSignal;
  logger: EndpointLogger;
  user: JwtPayloadType;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
}): Promise<SttAttachmentOutcome> {
  const { part, fileData, logger, user, canFallBackToDescription } = params;
  const bytes = await mediaAttachmentBytes(fileData.data, params.abortSignal);
  if (params.abortSignal.aborted) {
    return { kind: "aborted" };
  }
  if (!bytes || bytes.byteLength === 0) {
    logger.warn(
      canFallBackToDescription
        ? "[GapFill] Audio attachment bytes unavailable for speech-to-text, using the audio LLM bridge"
        : "[GapFill] Audio attachment bytes unavailable for speech-to-text fallback",
      { mediaType: fileData.mediaType },
    );
    return { kind: "fallback", reason: "stt-unavailable" };
  }
  const mimeType = fileData.mediaType.split(";")[0]?.trim() || "audio/webm";
  const extension =
    AUDIO_UPLOAD_EXTENSIONS[mimeType] ?? mimeType.split("/")[1] ?? "webm";
  const file = new File(
    [new Uint8Array(bytes)],
    part.filename ?? `audio.${extension}`,
    { type: mimeType },
  );
  const startedAt = performance.now();
  const result = await SpeechToTextRepository.transcribe(
    [file],
    user,
    params.locale,
    logger,
    ModalityResolver.resolveSttSelection(params.bridgeContext),
    {
      ...params.toolExecutionContext,
      abortSignal: combineAbortSignals([
        params.toolExecutionContext.abortSignal,
        params.abortSignal,
      ]),
    },
    { recordProviderWait: addBridgeSttTime },
  );
  const elapsedMs = Math.round(performance.now() - startedAt);
  if (params.abortSignal.aborted) {
    return { kind: "aborted" };
  }
  if (!result.success) {
    // Same levels as a failed voice-input transcription (intake/messages.ts):
    // provider and server failures (5xx) stay errors although the bridge may
    // still recover the turn; a too-short file is already reported by STT;
    // other refusals (wallet, rejected audio) warn.
    const errorCode = result.errorType.errorCode;
    const failureMeta = {
      error: result.message,
      errorType: errorCode,
      mediaType: mimeType,
      fileSize: file.size,
      elapsedMs,
      ...(canFallBackToDescription && { fallback: "audio-vision LLM bridge" }),
    };
    const message = canFallBackToDescription
      ? "[GapFill] Audio attachment transcription failed, using the audio LLM bridge"
      : "[GapFill] Audio attachment transcription fallback failed";
    if (errorCode >= 500) {
      logger.error(message, failureMeta);
    } else if (
      (await SpeechToTextRepository.assessRecordingLength([file])).tooShort
    ) {
      logger.debug(message, failureMeta);
    } else {
      logger.warn(message, failureMeta);
    }
    return { kind: "fallback", reason: "stt-failed", detail: result.message };
  }
  if (result.data.text.trim() === "") {
    logger.info(
      canFallBackToDescription
        ? "[GapFill] Audio attachment has no speech, describing it with the audio LLM bridge"
        : "[GapFill] Audio attachment transcription fallback found no speech",
      {
        sttModelId: result.data.sttModelId,
        sttProvider: result.data.provider,
        durationSeconds: result.data.duration,
        creditCost: result.data.creditCost,
      },
    );
    return { kind: "fallback", reason: "no-speech" };
  }
  return { kind: "transcript", transcription: result.data };
}

export class BridgeCall {
  static async withSharedCreditHolds<T>(
    signal: AbortSignal,
    call: () => Promise<T>,
  ): Promise<T> {
    const { promise: aborted, resolve } = Promise.withResolvers<void>();
    const abort = (): void => resolve();
    if (signal.aborted) {
      abort();
    } else {
      signal.addEventListener("abort", abort, { once: true });
    }
    try {
      return await bridgeCreditBatch.run(
        { admission: Promise.resolve(), settled: new Map(), aborted },
        call,
      );
    } finally {
      signal.removeEventListener("abort", abort);
    }
  }

  static async bridgeAttachment(params: {
    part: ImagePart | FilePart;
    chatMessageId: string | null;
    bridgeContext: BridgeContext;
    dbWriter: MessageDbWriter;
    abortSignal: AbortSignal;
    logger: EndpointLogger;
    user: JwtPayloadType;
    /** Fixture chain of the owning stream — vision-bridge model calls bind it. */
    toolExecutionContext: ToolExecutionContext;
    locale: CountryLanguage;
    availability: AgentEnvAvailability;
  }): Promise<BridgeCallResult> {
    const {
      chatMessageId,
      bridgeContext,
      dbWriter,
      logger,
      user,
      locale,
      availability,
    } = params;

    let { part } = params;
    const isImage = part.type === "image";
    const mime =
      !isImage && "mediaType" in part && typeof part.mediaType === "string"
        ? part.mediaType
        : "";
    const isVideo = !isImage && mime.startsWith("video/");

    const bridgeType: "stt" | "vision" | "translation" | "tts" = isImage
      ? "vision"
      : isVideo
        ? "vision"
        : "stt";
    const modality: Modality = isImage ? "image" : isVideo ? "video" : "audio";

    // Emit GAP_FILL_STARTED
    if (chatMessageId) {
      dbWriter.emitGapFillStarted({
        messageId: chatMessageId,
        bridgeType,
        modality,
      });
    }

    // A linked recording or video is read once, here, with our size limit and
    // address check. Left as a link, the AI SDK downloads it for the model
    // call by itself, with a 2 GB limit.
    if (part.type === "file" && linkedHref(part)) {
      let failure: StorageFileReadFailure | undefined;
      const bytes = await mediaAttachmentBytes(
        linkedHref(part),
        params.abortSignal,
        (reported) => {
          failure = reported;
        },
      );
      if (params.abortSignal.aborted) {
        return null;
      }
      if (failure?.kind === "upstream-too-large") {
        logger.warn("[GapFill] Linked media is over the size limit", {
          modality,
          fileReadFailure: failure,
        });
        return bridgeFail(linkedFileTooLargeNote(part.filename));
      }
      if (bytes) {
        part = { ...part, data: bytes };
      }
    }

    if (part.type === "image") {
      return BridgeCall.bridgeVision({
        part,
        chatMessageId,
        bridgeContext,
        dbWriter,
        abortSignal: params.abortSignal,
        logger,
        user,
        locale,
        modality,
        bridgeType,
        availability,
        toolExecutionContext: params.toolExecutionContext,
      });
    }

    if (isVideo) {
      // Video file → video vision bridge
      return BridgeCall.bridgeVideoFilePart({
        part,
        chatMessageId,
        bridgeContext,
        dbWriter,
        abortSignal: params.abortSignal,
        logger,
        user,
        locale,
        modality,
        bridgeType,
        availability,
        toolExecutionContext: params.toolExecutionContext,
      });
    }

    // Audio file → honor the uploaded file’s listening preference.
    return BridgeCall.bridgeAudio({
      part,
      chatMessageId,
      bridgeContext,
      dbWriter,
      abortSignal: params.abortSignal,
      logger,
      user,
      locale,
      modality,
      bridgeType,
      availability,
      toolExecutionContext: params.toolExecutionContext,
    });
  }

  private static async bridgeVision(params: {
    part: ImagePart;
    chatMessageId: string | null;
    bridgeContext: BridgeContext;
    dbWriter: MessageDbWriter;
    abortSignal: AbortSignal;
    logger: EndpointLogger;
    user: JwtPayloadType;
    locale: CountryLanguage;
    modality: Modality;
    bridgeType: "stt" | "vision" | "translation" | "tts";
    availability: AgentEnvAvailability;
    /** Fixture chain of the owning stream — vision-bridge model calls bind it. */
    toolExecutionContext: ToolExecutionContext;
  }): Promise<BridgeCallResult> {
    const {
      part,
      chatMessageId,
      bridgeContext,
      dbWriter,
      logger,
      user,
      modality,
      bridgeType,
      availability,
    } = params;

    const visionModel = ModalityResolver.resolveImageVisionModel(
      bridgeContext,
      user,
      availability,
    );
    if (!visionModel) {
      logger.warn(
        "[GapFill] No image vision model configured, skipping image bridge",
        {
          modality,
        },
      );
      return bridgeFail(
        ModalityResolver.noVisionModelReason(
          "image",
          bridgeContext,
          user,
          availability,
        ),
      );
    }

    // ImagePart.image is DataContent | URL — AI SDK accepts it natively
    if (!part.image) {
      logger.warn("[GapFill] Image part has no image data, skipping");
      return bridgeFail("image data unavailable");
    }

    let imageData: FilePart["data"] = part.image;
    let imageMediaType = part.mediaType ?? "image";
    const inlineImageBytes = inlineDataToBuffer(part.image);
    if (inlineImageBytes) {
      const prepared = await prepareBridgeImage(
        inlineImageBytes,
        imageMediaType,
        logger,
      );
      if (!prepared) {
        return bridgeFail(UNREADABLE_BRIDGE_IMAGE);
      }
      imageData = prepared.bytes;
      imageMediaType = prepared.mimeType;
    }

    return runBridgeCall({
      model: visionModel,
      routes: bridgeRoutes("image", user, availability),
      toolExecutionContext: params.toolExecutionContext,
      contentPart: {
        type: "file",
        data: imageData,
        mediaType: imageMediaType,
      },
      promptText: BRIDGE_PROMPTS.image,
      abortSignal: params.abortSignal,
      chatMessageId,
      attachmentId: attachmentIdOfPart(part),
      bridgeType,
      modality,
      creditFeaturePrefix: "vision-bridge",
      dbWriter,
      user,
      logger,
      errorLabel: "Vision",
    });
  }

  private static async bridgeAudio(params: {
    part: FilePart;
    chatMessageId: string | null;
    bridgeContext: BridgeContext;
    dbWriter: MessageDbWriter;
    abortSignal: AbortSignal;
    logger: EndpointLogger;
    user: JwtPayloadType;
    locale: CountryLanguage;
    modality: Modality;
    bridgeType: "stt" | "vision" | "translation" | "tts";
    availability: AgentEnvAvailability;
    /** Fixture chain of the owning stream — vision-bridge model calls bind it. */
    toolExecutionContext: ToolExecutionContext;
  }): Promise<BridgeCallResult> {
    const {
      part,
      chatMessageId,
      bridgeContext,
      dbWriter,
      logger,
      user,
      modality,
      bridgeType,
      availability,
    } = params;

    const fileData = resolveFilePart(part, "audio/webm");
    if (!fileData) {
      logger.warn(
        "[GapFill] Audio FilePart has no data or url, skipping audio bridge",
      );
      return bridgeFail("audio data unavailable");
    }

    const mode = audioModeOfPart(part);
    const describe = (
      evidence: Pick<BridgeTextSource, "reason" | "sttFallback">,
      continuesWith?: string,
    ): Promise<BridgeCallResult> => {
      const audioVisionModel = ModalityResolver.resolveAudioVisionModel(
        bridgeContext,
        user,
        availability,
      );
      if (!audioVisionModel) {
        logger.warn("[GapFill] No audio-vision model configured", {
          modality,
          ...evidence,
        });
        return Promise.resolve(
          bridgeFail(
            ModalityResolver.noVisionModelReason(
              "audio",
              bridgeContext,
              user,
              availability,
            ),
          ),
        );
      }

      return runBridgeCall({
        model: audioVisionModel,
        routes: bridgeRoutes("audio", user, availability),
        toolExecutionContext: params.toolExecutionContext,
        contentPart: fileData,
        promptText: BRIDGE_PROMPTS.audio,
        abortSignal: params.abortSignal,
        chatMessageId,
        attachmentId: attachmentIdOfPart(part),
        bridgeType,
        modality,
        creditFeaturePrefix: "audio-vision-bridge",
        dbWriter,
        user,
        logger,
        errorLabel: "Audio-vision LLM",
        audioTextEvidence: evidence,
        continuesWith,
      });
    };

    if (params.abortSignal.aborted) {
      return null;
    }
    let descriptionFailure: string | undefined;
    if (mode !== AudioAttachmentMode.WORDS) {
      const described = await describe(
        {
          reason: mode ? "everything-selected" : "default",
        },
        "speech-to-text",
      );
      if (described === null || !isBridgeFail(described)) {
        return described;
      }
      descriptionFailure = getBridgeFailReason(described);
      logger.debug(
        "[GapFill] Falling back to speech-to-text for audio attachment",
        {
          reason: descriptionFailure,
        },
      );
    }

    const stt = await transcribeAudioAttachment({
      part,
      fileData,
      canFallBackToDescription: mode === AudioAttachmentMode.WORDS,
      bridgeContext,
      abortSignal: params.abortSignal,
      logger,
      user,
      locale: params.locale,
      toolExecutionContext: params.toolExecutionContext,
    });
    if (stt.kind === "aborted") {
      return null;
    }
    if (stt.kind === "transcript") {
      const { transcription } = stt;
      recordBridgeTextSource({
        path: "stt",
        reason:
          descriptionFailure === undefined
            ? "words-selected"
            : "llm-bridge-failed",
        provider: transcription.provider,
        model: transcription.sttModelId,
      });
      const output = formatSttTranscript(
        part.filename,
        transcription.sttModelId,
        transcription.text,
      );
      if (chatMessageId) {
        await dbWriter.emitGapFillCompleted({
          messageId: chatMessageId,
          bridgeType: "stt",
          modality,
          variant: {
            modality: "text",
            content: output,
            modelId: transcription.sttModelId,
            creditCost: transcription.creditCost,
            createdAt: new Date().toISOString(),
            bridgeType: "stt",
            ...(attachmentIdOfPart(part)
              ? { attachmentId: attachmentIdOfPart(part) }
              : {}),
          },
        });
      }
      return output;
    }

    const sttFailure = stt.detail ?? stt.reason;
    if (descriptionFailure !== undefined) {
      return bridgeFail(
        `audio bridge: ${descriptionFailure}; speech-to-text: ${sttFailure}`,
      );
    }
    const described = await describe({
      reason: stt.reason,
      sttFallback: stt.reason,
    });
    return described !== null && isBridgeFail(described)
      ? bridgeFail(
          `speech-to-text: ${sttFailure}; audio bridge: ${getBridgeFailReason(described)}`,
        )
      : described;
  }

  /**
   * Bridge a raw video file part to a text description via the video vision model.
   * Used when a user uploads a video file and the active model can't see video.
   */
  private static async bridgeVideoFilePart(params: {
    part: FilePart;
    chatMessageId: string | null;
    bridgeContext: BridgeContext;
    dbWriter: MessageDbWriter;
    abortSignal: AbortSignal;
    logger: EndpointLogger;
    user: JwtPayloadType;
    locale: CountryLanguage;
    modality: Modality;
    bridgeType: "stt" | "vision" | "translation" | "tts";
    availability: AgentEnvAvailability;
    /** Fixture chain of the owning stream — vision-bridge model calls bind it. */
    toolExecutionContext: ToolExecutionContext;
  }): Promise<BridgeCallResult> {
    const {
      part,
      chatMessageId,
      bridgeContext,
      dbWriter,
      logger,
      user,
      modality,
      bridgeType,
      availability,
    } = params;

    const videoVisionModel = resolveVideoBridgeModel(
      bridgeContext,
      user,
      availability,
    );
    if (!videoVisionModel) {
      logger.warn(
        "[GapFill] No video vision model configured, skipping video bridge",
        {
          modality,
        },
      );
      return bridgeFail(
        ModalityResolver.noVisionModelReason(
          "video",
          bridgeContext,
          user,
          availability,
        ),
      );
    }

    let fileData = resolveFilePart(part, "video/mp4");
    if (!fileData) {
      logger.warn("[GapFill] Video FilePart has no data or url, skipping");
      return bridgeFail("video data unavailable");
    }
    const inlineVideoBytes = inlineDataToBuffer(fileData.data);
    let probedDurationSeconds: number | undefined;
    if (inlineVideoBytes) {
      const compacted = await compactVideoForVision(
        inlineVideoBytes,
        fileData.mediaType,
        logger,
        params.abortSignal,
      );
      recordBridgeVideoPreparation({
        probeMs: compacted.videoProbeMs ?? 0,
        encodeMs: compacted.transcodeMs,
        encoderWaitMs: compacted.workspaceWaitMs ?? 0,
        inputBytes: inlineVideoBytes.byteLength,
        outputBytes: compacted.bytes.byteLength,
        encodeSource: compacted.encodeSource,
      });
      if (params.abortSignal.aborted) {
        return null;
      }
      if (compacted.unplayable) {
        return bridgeFail(unplayableVideoBridgeReason(compacted.unplayable));
      }
      probedDurationSeconds = compacted.durationSeconds;
      if (compacted.compacted) {
        fileData = {
          type: "file",
          data: compacted.bytes,
          mediaType: compacted.mimeType,
        };
      }
    }

    const videoData = fileData.data;
    if (isVideoTooShortForModel(videoVisionModel, probedDurationSeconds)) {
      return bridgeVideoFromFrames({
        videoData,
        videoReason: shortVideoFramesReason(
          videoVisionModel.id,
          probedDurationSeconds,
        ),
        videoModelId: videoVisionModel.id,
        availability,
        toolExecutionContext: params.toolExecutionContext,
        abortSignal: params.abortSignal,
        chatMessageId,
        attachmentId: attachmentIdOfPart(part),
        bridgeType,
        modality,
        dbWriter,
        user,
        logger,
      });
    }
    return runBridgeCall({
      model: videoVisionModel,
      routes: bridgeRoutes("video", user, availability),
      toolExecutionContext: params.toolExecutionContext,
      contentPart: fileData,
      promptText: BRIDGE_PROMPTS.video,
      abortSignal: params.abortSignal,
      chatMessageId,
      attachmentId: attachmentIdOfPart(part),
      bridgeType,
      modality,
      creditFeaturePrefix: "video-vision-bridge",
      dbWriter,
      user,
      logger,
      errorLabel: "Video vision",
      onChainFailed: {
        label: VIDEO_FRAMES_LABEL,
        run: (videoReason) =>
          bridgeVideoFromFrames({
            videoData,
            videoReason,
            videoModelId: videoVisionModel.id,
            availability,
            toolExecutionContext: params.toolExecutionContext,
            abortSignal: params.abortSignal,
            chatMessageId,
            attachmentId: attachmentIdOfPart(part),
            bridgeType,
            modality,
            dbWriter,
            user,
            logger,
          }),
      },
    });
  }

  /**
   * Bridge a media URL to a text description via the appropriate vision bridge model.
   * Used when a media tool result has a null text field and the active model can't see that modality.
   */
  static async bridgeMediaUrl(params: {
    mediaUrl: string;
    modality: Modality;
    chatMessageId: string | null;
    bridgeContext: BridgeContext;
    dbWriter: MessageDbWriter;
    abortSignal: AbortSignal;
    logger: EndpointLogger;
    user: JwtPayloadType;
    locale: CountryLanguage;
    availability: AgentEnvAvailability;
    /** Fixture chain of the owning stream — vision-bridge model calls bind it. */
    toolExecutionContext: ToolExecutionContext;
  }): Promise<BridgeCallResult> {
    const {
      mediaUrl,
      modality,
      chatMessageId,
      bridgeContext,
      dbWriter,
      abortSignal,
      logger,
      user,
      availability,
    } = params;

    // Pick the correct vision model resolver per modality
    const visionModel =
      modality === "video"
        ? resolveVideoBridgeModel(bridgeContext, user, availability)
        : modality === "audio"
          ? ModalityResolver.resolveAudioVisionModel(
              bridgeContext,
              user,
              availability,
            )
          : ModalityResolver.resolveImageVisionModel(
              bridgeContext,
              user,
              availability,
            );

    if (!visionModel) {
      logger.warn("[GapFill] No vision model configured for media URL bridge", {
        modality,
      });
      return bridgeFail(
        ModalityResolver.noVisionModelReason(
          modality,
          bridgeContext,
          user,
          availability,
        ),
      );
    }

    const promptText =
      modality === "video"
        ? BRIDGE_PROMPTS.video
        : modality === "audio"
          ? BRIDGE_PROMPTS.audio
          : BRIDGE_PROMPTS.image;

    // Resolve media bytes via direct storage access (bypasses HTTP auth) or HTTP fetch.
    // Direct storage is preferred because:
    // 1. It avoids the authentication requirement on the file-serving endpoint
    // 2. It works for localhost URLs in dev (no external access needed)
    // 3. It works for S3/CDN URLs in production
    let failure: StorageFileReadFailure | undefined;
    const bytes = await toolResultMediaBytes(
      mediaUrl,
      params.toolExecutionContext,
      abortSignal,
      (reported) => {
        failure = reported;
      },
    );
    if (abortSignal.aborted) {
      return null;
    }
    if (!bytes) {
      logger.warn("[GapFill] Failed to resolve media for vision bridge", {
        mediaUrl: mediaUrl.slice(0, 80),
        fileReadFailure: failure,
      });
      return bridgeFail(
        failure?.kind === "upstream-too-large"
          ? linkedFileTooLargeNote()
          : "could not retrieve media file from storage",
      );
    }

    // Build content parts per modality - separate paths for correct typing
    let mediaData: FilePart["data"] | undefined;
    let mediaType =
      modality === "image"
        ? "image/png"
        : modality === "video"
          ? "video/mp4"
          : "audio/mpeg";
    let probedDurationSeconds: number | undefined;
    if (modality === "image") {
      const prepared = await prepareBridgeImage(bytes, mediaType, logger);
      if (!prepared) {
        return bridgeFail(UNREADABLE_BRIDGE_IMAGE);
      }
      mediaData = prepared.bytes;
      mediaType = prepared.mimeType;
    } else if (modality === "video") {
      const compacted = await compactVideoForVision(
        bytes,
        mediaType,
        logger,
        abortSignal,
      );
      if (abortSignal.aborted) {
        return null;
      }
      if (compacted.unplayable) {
        return bridgeFail(unplayableVideoBridgeReason(compacted.unplayable));
      }
      probedDurationSeconds = compacted.durationSeconds;
      if (compacted.compacted) {
        mediaData = compacted.bytes;
        mediaType = compacted.mimeType;
      }
    }
    mediaData ??= bytes.toString("base64");
    const contentParts: FilePart = {
      type: "file",
      data: mediaData,
      mediaType,
    };

    // Emit GAP_FILL_STARTED so the frontend can show a status indicator
    if (chatMessageId) {
      dbWriter.emitGapFillStarted({
        messageId: chatMessageId,
        bridgeType: "vision",
        modality,
      });
    }

    if (
      modality === "video" &&
      isVideoTooShortForModel(visionModel, probedDurationSeconds)
    ) {
      return bridgeVideoFromFrames({
        videoData: mediaData,
        videoReason: shortVideoFramesReason(
          visionModel.id,
          probedDurationSeconds,
        ),
        videoModelId: visionModel.id,
        availability,
        toolExecutionContext: params.toolExecutionContext,
        abortSignal,
        chatMessageId,
        attachmentId: undefined,
        bridgeType: "vision",
        modality,
        billWithoutMessage: true,
        dbWriter,
        user,
        logger,
      });
    }

    return runBridgeCall({
      model: visionModel,
      routes: bridgeRoutes(modality, user, availability),
      toolExecutionContext: params.toolExecutionContext,
      contentPart: contentParts,
      promptText,
      abortSignal,
      chatMessageId,
      attachmentId: undefined,
      bridgeType: "vision",
      modality,
      creditFeaturePrefix: "vision-bridge",
      billWithoutMessage: true,
      dbWriter,
      user,
      logger,
      errorLabel: `${modality} tool-result vision`,
      ...(modality === "video"
        ? {
            onChainFailed: {
              label: VIDEO_FRAMES_LABEL,
              run: (videoReason: string): Promise<BridgeCallResult> =>
                bridgeVideoFromFrames({
                  videoData: mediaData,
                  videoReason,
                  videoModelId: visionModel.id,
                  availability,
                  toolExecutionContext: params.toolExecutionContext,
                  abortSignal,
                  chatMessageId,
                  attachmentId: undefined,
                  bridgeType: "vision",
                  modality,
                  billWithoutMessage: true,
                  dbWriter,
                  user,
                  logger,
                }),
            },
          }
        : {}),
    });
  }
}
