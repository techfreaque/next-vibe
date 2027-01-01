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
import { sendMediaOrder } from "../../shared/media-call-scope";
import {
  MediaRequestTrace,
  recordMediaProviderAnswer,
} from "../../shared/media-request-trace";
import { markMediaFailureLogged } from "../../shared/media-tool-timing";
import { pollDelay } from "../../shared/poll-delay";
import { extractModelsLabJobId } from "../../shared/provider-job-id";
import { scopedTranslation } from "../i18n";
import {
  classifyMusicProviderFailure,
  type MusicProviderFailureKind,
} from "../provider-failure";

const modelsLabMusicResponseSchema = z.object({
  status: z.string().nullish(),
  id: z.number().nullish(),
  output: z.array(z.string()).nullish(),
  fetch_result: z.string().nullish(),
  eta: z.number().nullish(),
  generationTime: z.number().nullish(),
  message: z.string().nullish(),
  code: z.string().nullish(),
  nsfw: z.boolean().nullish(),
  nsfw_content_detected: z.union([z.boolean(), z.array(z.boolean())]).nullish(),
});

const POLL_INTERVAL_MS = 3000;
const RESUBMIT_DELAY_MS = 1500;

/**
 * ModelsLab's own upstream failed this job ("provider_error" or "status":
 * "failed" with "Request failed, try new API call"). A fresh submit usually
 * succeeds. Content/balance refusals never match; they are final.
 */
function isProviderSideFailure(
  body:
    | {
        status?: string | null;
        code?: string | null;
        message?: string | null;
      }
    | undefined,
): boolean {
  if (!body) {
    return false;
  }
  return (
    body.code === "provider_error" ||
    body.status === "failed" ||
    /\btry (?:a )?new API call\b/i.test(body.message ?? "")
  );
}

type ModelsLabMusicAttemptEvidence = {
  stage: "submit" | "poll";
  httpStatus: number;
  status: string | null;
  code: string | null;
  message: string | null;
  jobId: string | null;
};

/** ElevenLabs Music renders at least 10 s. */
const ELEVENLABS_MIN_LENGTH_MS = 10_000;

/**
 * The request field that sets the track length. ElevenLabs Music
 * (`music_v1`) ignores `duration` and takes `music_length_ms`: without it
 * every track rendered 3 minutes, billed at $0.007 per second, against a
 * 30 s clip price (prod 2026-12-18 20:05 job 5210967: 180 s, $1.26 for a
 * $0.21 charge; a 2026-12-19 probe with music_length_ms 10000 rendered
 * 10 s for $0.077). Sonauto's fixed-length song API takes no length.
 */
function lengthField(
  providerModel: string,
  durationSeconds: number,
): { duration?: number; music_length_ms?: number } {
  if (providerModel === "sonauto_song") {
    return {};
  }
  if (providerModel === "music_v1") {
    return {
      music_length_ms: Math.max(
        ELEVENLABS_MIN_LENGTH_MS,
        Math.round(durationSeconds * 1000),
      ),
    };
  }
  return { duration: durationSeconds };
}

export async function generateMusicWithModelsLab(params: {
  providerModel: string;
  prompt: string;
  durationSeconds: number;
  logger: EndpointLogger;
  locale: CountryLanguage;
  signal?: AbortSignal;
  inputMediaUrl?: string;
  onProviderJobId?: (providerJobId: string) => void;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
}): Promise<
  ResponseType<{ audioUrl: string; providerJobId?: string }> & {
    failureKind?: MusicProviderFailureKind;
  }
> {
  const {
    providerModel,
    prompt,
    durationSeconds,
    logger,
    locale,
    signal,
    inputMediaUrl,
    onProviderJobId,
    fetchImpl: providerFetch,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  const key = resolveWalletProviderApiKey("modelsLab");
  if (!key) {
    return fail({
      message: t("post.errors.apiKeyNotConfigured"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  logger.debug("[ModelsLab Music] Submitting generation request", {
    providerModel,
    durationSeconds,
    promptLength: prompt.length,
  });

  try {
    // MusicGen has its own v6 endpoint with no model_id field. The v7
    // model selector rejects music_gen before creating a job.
    const standaloneMusicGen = providerModel === "music_gen";
    const request = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
    };
    const submitUrl = standaloneMusicGen
      ? "https://modelslab.com/api/v6/voice/music_gen"
      : "https://modelslab.com/api/v7/voice/music-gen";
    const submitBody = JSON.stringify({
      key,
      ...(standaloneMusicGen ? {} : { model_id: providerModel }),
      prompt,
      ...lengthField(providerModel, durationSeconds),
      ...(inputMediaUrl ? { init_audio: inputMediaUrl } : {}),
    });

    const priorAttempts: ModelsLabMusicAttemptEvidence[] = [];

    for (let attempt = 0; attempt < 2; attempt++) {
      if (signal?.aborted) {
        break;
      }
      let response = await sendMediaOrder(fetchImpl)(submitUrl, {
        ...request,
        body: submitBody,
      });

      let providerJobId: string | undefined;
      let fetchUrl: string | undefined;
      let retryNextAttempt = false;
      while (true) {
        if (signal?.aborted) {
          break;
        }
        const parsed = modelsLabMusicResponseSchema.safeParse(
          await response
            .clone()
            .json()
            .catch(() => undefined),
        );
        const result = parsed.success ? parsed.data : undefined;
        recordMediaProviderAnswer(response, result?.status);
        const jobId = extractModelsLabJobId(
          result?.id ?? undefined,
          result?.fetch_result ?? undefined,
          fetchUrl ? undefined : response.headers,
        );
        if (jobId && jobId !== providerJobId) {
          providerJobId = jobId;
          onProviderJobId?.(jobId);
        }

        const nsfw = result?.nsfw_content_detected;
        const moderated =
          result?.nsfw === true ||
          nsfw === true ||
          (Array.isArray(nsfw) && nsfw.includes(true)) ||
          classifyMusicProviderFailure(
            result?.code?.replaceAll("_", " ") ?? "",
          ) === "contentPolicy" ||
          (result?.status !== "processing" &&
            !result?.output?.[0] &&
            classifyMusicProviderFailure(result?.message ?? "") ===
              "contentPolicy");

        if (
          !moderated &&
          response.ok &&
          result?.status === "success" &&
          result.output?.[0]
        ) {
          if (priorAttempts.length > 0) {
            logger.info("[ModelsLab Music] Recovered after resubmitting", {
              providerModel,
              providerJobId: providerJobId ?? null,
              outcome: "recovered-via-retry",
              attempts: priorAttempts,
            });
          } else {
            logger.debug("[ModelsLab Music] Music generated successfully", {
              providerJobId: providerJobId ?? null,
              generationTime: result.generationTime ?? null,
            });
          }
          return success({ audioUrl: result.output[0], providerJobId });
        }

        const hadFetchUrl = Boolean(fetchUrl);
        fetchUrl = result?.fetch_result ?? fetchUrl;
        if (
          moderated ||
          !response.ok ||
          result?.status !== "processing" ||
          !fetchUrl
        ) {
          const reason = result?.message?.replaceAll(key, "[redacted]");
          // Our ModelsLab wallet is empty: HTTP 402 or a 200 error with code
          // insufficient_balance / "Insufficient credits. Please add more
          // credits to continue." (ModelsLab error docs).
          const outOfFunds =
            response.status === 402 ||
            result?.code === "insufficient_balance" ||
            classifyMusicProviderFailure(result?.message ?? "") ===
              "providerBalance";

          // "provider_error" / "Request failed, try new API call" is
          // ModelsLab's upstream failing this one job, not our request (prod
          // 2026-12-22 CqwxmkBvdIUd-eqc, sonauto_song job 5229039). A fresh
          // submit usually works and nothing is billed for a failed attempt.
          if (
            attempt === 0 &&
            !moderated &&
            !outOfFunds &&
            response.ok &&
            isProviderSideFailure(result)
          ) {
            priorAttempts.push({
              stage: hadFetchUrl ? "poll" : "submit",
              httpStatus: response.status,
              status: result?.status ?? null,
              code: result?.code ?? null,
              message: reason ?? null,
              jobId: providerJobId ?? null,
            });
            await pollDelay(RESUBMIT_DELAY_MS, response, signal);
            retryNextAttempt = true;
            break;
          }

          const providerResponse = (await response.text()).replaceAll(
            key,
            "[redacted]",
          );
          const evidence = {
            providerModel,
            providerJobId: providerJobId ?? null,
            httpStatus: response.status,
            providerCode: result?.code ?? null,
            providerResponse,
            ...(priorAttempts.length > 0 && {
              outcome: "exhausted",
              attempts: [
                ...priorAttempts,
                {
                  stage: hadFetchUrl ? "poll" : "submit",
                  httpStatus: response.status,
                  status: result?.status ?? null,
                  code: result?.code ?? null,
                  message: reason ?? null,
                  jobId: providerJobId ?? null,
                },
              ],
            }),
          };
          if (moderated) {
            logger.warn("[ModelsLab Music] Content rejected", evidence);
          } else {
            logger.error(
              "[ModelsLab Music] Generation response failed",
              evidence,
            );
          }
          const failureKind: MusicProviderFailureKind = moderated
            ? "contentPolicy"
            : outOfFunds
              ? "providerBalance"
              : response.status >= 500
                ? "outage"
                : "unknown";
          const failure = {
            ...fail({
              message: reason
                ? t("post.errors.externalServiceError", { message: reason })
                : moderated
                  ? t("post.errors.moderationFlag")
                  : response.ok
                    ? t("post.errors.noAudioUrl")
                    : t("post.errors.requestFailed", {
                        message: String(response.status),
                      }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            failureKind,
          };
          markMediaFailureLogged(failure);
          return failure;
        }

        logger.debug("[ModelsLab Music] Processing", {
          providerJobId: providerJobId ?? null,
          fetchUrl,
          eta: result.eta ?? null,
        });
        // Fetch replies can omit ETA even for healthy jobs. Keep the existing
        // cadence in that case, and let fixture replay shorten the wait.
        await pollDelay(
          Math.max(POLL_INTERVAL_MS, (result.eta ?? 0) * 1000),
          response,
          signal,
        );
        if (signal?.aborted) {
          break;
        }
        response = await fetchImpl(fetchUrl, {
          ...request,
          body: JSON.stringify({ key }),
        });
      }

      if (!retryNextAttempt) {
        break;
      }
    }

    return fail({
      message: t("post.errors.requestAborted"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  } catch (error) {
    if (signal?.aborted) {
      return fail({
        message: t("post.errors.requestAborted"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const errorMessage = parseError(error).message.replaceAll(
      key,
      "[redacted]",
    );
    logger.error("[ModelsLab Music] Request failed", {
      error: errorMessage,
      ...requests.receipt(),
    });
    const failure = {
      ...fail({
        message: t("post.errors.requestFailed", { message: errorMessage }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      failureKind: classifyMusicProviderFailure(errorMessage),
    };
    markMediaFailureLogged(failure);
    return failure;
  }
}
