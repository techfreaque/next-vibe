/**
 * Music via the Venice audio queue: POST /audio/queue, then poll
 * POST /audio/retrieve until the body is the audio file itself (JSON means
 * still processing). The media is deleted from Venice storage on the final
 * retrieve. Venice reports no cost per job: the route bills its listed
 * price (models?type=all pricing.generation / durations).
 * https://docs.venice.ai/api-reference/endpoint/audio/queue
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { resolveWalletProviderApiKey } from "../../../env";
import { parseMp3 } from "../../audio-concat/mp3";
import { sendMediaOrder } from "../../shared/media-call-scope";
import { MediaJobPoll } from "../../shared/media-job-poll";
import {
  MediaRequestTrace,
  recordMediaProviderAnswer,
} from "../../shared/media-request-trace";
import { scopedTranslation } from "../i18n";

const VENICE_AUDIO_QUEUE_URL = "https://api.venice.ai/api/v1/audio/queue";
const VENICE_AUDIO_RETRIEVE_URL = "https://api.venice.ai/api/v1/audio/retrieve";
const POLL_INTERVAL_MS = 3000;
/** 3 s x 200 = 10 min: a full 3 minute song that is not done by then is a dead job. */

/**
 * Models whose /models entry carries no duration metadata: Venice answers
 * 400 "This model does not support duration_seconds" when one is sent
 * (checked 2026-12-15 on /audio/quote and /audio/queue). The model picks the
 * song length itself.
 */
const VENICE_MODEL_PICKS_LENGTH: ReadonlySet<string> = new Set(["lyria-3-pro"]);

const queueResponseSchema = z.object({
  queue_id: z.string().min(1),
});

const processingSchema = z.object({
  status: z.string().optional(),
  execution_duration: z.number().optional(),
});

const errorBodySchema = z.object({
  error: z.union([z.string(), z.object({ message: z.string() })]).optional(),
  issues: z.array(z.object({ message: z.string() })).optional(),
});

/** Venice's error text plus its validation issues, never the whole body. */
function readError(text: string): string {
  try {
    const parsed = errorBodySchema.safeParse(JSON.parse(text));
    if (parsed.success) {
      const { error, issues } = parsed.data;
      const head = typeof error === "string" ? error : error?.message;
      const detail = issues?.map((issue) => issue.message).join("; ");
      if (head || detail) {
        return [head, detail].filter(Boolean).join(": ");
      }
    }
  } catch {
    // Non-JSON error body: report its start below.
  }
  return text.slice(0, 200);
}

/**
 * 422 is Venice's content violation answer; the wording makes the shared
 * classifier read it as a refusal, not an outage.
 */
function httpFailureMessage(message: string, status: number): string {
  return status === 422
    ? `${message} (HTTP 422 content violation)`
    : `${message} (HTTP ${String(status)})`;
}

export async function generateMusicWithVenice(params: {
  providerModel: string;
  prompt: string;
  durationSeconds: number;
  onProviderJobId?: (providerJobId: string) => void;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
}): Promise<
  ResponseType<{
    audioUrl: string;
    durationSeconds?: number;
    providerJobId: string;
  }>
> {
  const {
    providerModel,
    prompt,
    durationSeconds,
    onProviderJobId,
    logger,
    locale,
    fetchImpl: providerFetch,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  const apiKey = resolveWalletProviderApiKey("veniceAI");
  if (!apiKey) {
    return fail({
      message: t("post.errors.apiKeyNotConfigured"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  const headers = {
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  const sendsDuration = !VENICE_MODEL_PICKS_LENGTH.has(providerModel);

  logger.debug("[Venice Music] Queueing generation", {
    providerModel,
    durationSeconds: sendsDuration ? durationSeconds : null,
    promptLength: prompt.length,
  });

  try {
    const queued = await sendMediaOrder(fetchImpl)(VENICE_AUDIO_QUEUE_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: providerModel,
        prompt,
        ...(sendsDuration ? { duration_seconds: durationSeconds } : {}),
      }),
    });
    const queuedText = await queued.text();
    if (!queued.ok) {
      const message = readError(queuedText);
      logger.error("[Venice Music] Queue failed", {
        providerModel,
        status: queued.status,
        message,
        promptLength: prompt.length,
      });
      return fail({
        message: t("post.errors.externalServiceError", {
          message: httpFailureMessage(message, queued.status),
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const job = queueResponseSchema.safeParse(JSON.parse(queuedText));
    if (!job.success) {
      logger.error("[Venice Music] Queue answered without a queue id", {
        providerModel,
        body: queuedText.slice(0, 200),
      });
      return fail({
        message: t("post.errors.externalServiceError", {
          message: "no queue_id in the queue response",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const queueId = job.data.queue_id;
    onProviderJobId?.(queueId);

    let last: Response = queued;
    const jobPoll = new MediaJobPoll(POLL_INTERVAL_MS);
    for (let poll = 0; jobPoll.open; poll++) {
      await jobPoll.wait(last);
      const res = await fetchImpl(VENICE_AUDIO_RETRIEVE_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: providerModel,
          queue_id: queueId,
          delete_media_on_completion: true,
        }),
      });
      last = res;
      if (!res.ok) {
        const message = readError(await res.text());
        const receipt = {
          ...jobPoll.receipt(res),
          providerModel,
          providerJobId: queueId,
        };
        logger.error("[Venice Music] Retrieve failed", {
          ...receipt,
          queueId,
          message,
          poll,
          occurrenceEvidence: receipt,
        });
        return fail({
          message: t("post.errors.externalServiceError", {
            message: httpFailureMessage(message, res.status),
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const contentType =
        res.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
      if (contentType === "application/json") {
        const state = processingSchema.safeParse(await res.json());
        recordMediaProviderAnswer(res, state.data?.status);
        logger.debug("[Venice Music] Still processing", {
          queueId,
          status: state.data?.status ?? null,
          elapsedMs: state.data?.execution_duration ?? null,
        });
        continue;
      }
      const audio = new Uint8Array(await res.arrayBuffer());
      if (audio.length === 0) {
        logger.error("[Venice Music] Retrieve returned an empty file", {
          providerModel,
          queueId,
          contentType,
        });
        return fail({
          message: t("post.errors.noAudioUrl"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      // The model picks the length: report what was rendered, not what was asked.
      const renderedSeconds = parseMp3(audio)?.durationSeconds;
      logger.debug("[Venice Music] Track generated", {
        queueId,
        bytes: audio.length,
        contentType,
        renderedSeconds: renderedSeconds ?? null,
      });
      return success({
        audioUrl: `data:${contentType.startsWith("audio/") ? contentType : "audio/mpeg"};base64,${Buffer.from(audio).toString("base64")}`,
        durationSeconds:
          renderedSeconds === undefined
            ? undefined
            : Math.round(renderedSeconds),
        providerJobId: queueId,
      });
    }
    logger.error("[Venice Music] Job never finished", {
      providerModel,
      queueId,
      polls: jobPoll.polls,
      elapsedMs: jobPoll.elapsedMs,
    });
    return fail({
      message: t("post.errors.requestTimedOut"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  } catch (error) {
    const errorMessage = parseError(error).message;
    logger.error("[Venice Music] Request failed", {
      providerModel,
      error: errorMessage,
      ...requests.receipt(),
    });
    return fail({
      message: t("post.errors.requestFailed", { message: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
