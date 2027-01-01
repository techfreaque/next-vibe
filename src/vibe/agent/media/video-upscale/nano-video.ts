import "server-only";

import { readBoundedRequestBody } from "next-vibe/core/route/body-limit";
import { parseJsonData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { fetchPublicUrl } from "next-vibe/core/utils/ssrf-guard";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type { ProviderJobIdRecorder } from "../media-studio/repository";
import { sendMediaOrder } from "../shared/media-call-scope";
import { isRetryablePollStatus, MediaJobPoll } from "../shared/media-job-poll";
import { nanoGptEndUserHeader } from "../shared/nano-gpt-end-user";
import { normalizeProviderJobId } from "../shared/provider-job-id";
import { VIDEO_UPSCALE_ROUTE, type VideoUpscaleResolution } from "./pricing";

const NANO_API = "https://api.nano-gpt.com/api";
const OUTPUT_MAX_BYTES = 100 * 1024 * 1024;

const responseSchema = z.object({
  runId: z.string().optional(),
  id: z.string().optional(),
  status: z.string().optional(),
  cost: z.number().finite().nonnegative().optional(),
  video_url: z.string().optional(),
  output: z
    .object({ video: z.object({ url: z.string().optional() }).optional() })
    .optional(),
});

function readJob(body: string): z.infer<typeof responseSchema> | undefined {
  const parsed = parseJsonData(body);
  const wrapped = z.object({ data: responseSchema }).safeParse(parsed);
  return wrapped.success
    ? wrapped.data.data
    : responseSchema.safeParse(parsed).data;
}

export async function upscaleWithNano({
  apiKey,
  endUserId,
  source,
  resolution,
  fetchImpl,
  signal,
  logger,
  recordProviderJobId,
}: {
  apiKey: string;
  endUserId: string | undefined;
  source: string;
  resolution: VideoUpscaleResolution;
  fetchImpl: typeof fetch;
  signal: AbortSignal | undefined;
  logger: EndpointLogger;
  recordProviderJobId?: ProviderJobIdRecorder;
}): Promise<{
  bytes: Buffer;
  jobId: string | undefined;
  costUsd: number | undefined;
} | null> {
  const headers = {
    ...nanoGptEndUserHeader(endUserId),
    "x-api-key": apiKey,
    "Content-Type": "application/json",
  };
  let jobId: string | undefined;
  try {
    let response = await sendMediaOrder(fetchImpl)(
      `${NANO_API}/generate-video`,
      {
        method: "POST",
        redirect: "error",
        headers,
        signal,
        body: JSON.stringify({
          model: VIDEO_UPSCALE_ROUTE.providerModel,
          resolution,
          videoDataUrl: source,
        }),
      },
    );
    let job = response.ok ? readJob(await response.text()) : undefined;
    jobId = normalizeProviderJobId(job?.runId ?? job?.id)?.match(
      /^[a-z0-9_-]{1,120}$/i,
    )?.[0];
    if (jobId) {
      await recordProviderJobId?.(jobId, VIDEO_UPSCALE_ROUTE.apiProvider);
    }
    // Only the submit answer states the cost; the finished job leaves it out.
    const submittedCostUsd = job?.cost;
    const poll = new MediaJobPoll(5_000);
    while (job && poll.open) {
      const status = job.status?.toUpperCase();
      const url = job.video_url ?? job.output?.video?.url;
      if (url && (status === "COMPLETED" || status === undefined)) {
        // NanoGPT returns its own signed link without a host.
        const videoUrl = URL.parse(url, NANO_API)?.href ?? url;
        let refusal: string | null = null;
        const video = await fetchPublicUrl(
          videoUrl,
          fetchImpl,
          { signal },
          (outcome) => {
            refusal = outcome.refusal;
          },
        );
        if (!video?.ok) {
          logger.error("[VideoUpscale] NanoGPT delivery failed", {
            jobId,
            status: video?.status,
            host: URL.parse(videoUrl)?.hostname,
            refusal,
          });
          return null;
        }
        const body = await readBoundedRequestBody(video.body, OUTPUT_MAX_BYTES);
        if (!body.tooLarge && body.bytes.byteLength > 0) {
          return {
            bytes: Buffer.from(body.bytes),
            jobId,
            costUsd: job.cost ?? submittedCostUsd,
          };
        }
        logger.error(
          "[VideoUpscale] NanoGPT delivered empty or oversized media",
          { jobId, tooLarge: body.tooLarge },
        );
        return null;
      }
      if (
        !jobId ||
        !status ||
        ![
          "PENDING",
          "QUEUED",
          "IN_QUEUE",
          "IN_PROGRESS",
          "PROCESSING",
        ].includes(status)
      ) {
        break;
      }
      await poll.wait(response, signal);
      response = await fetchImpl(
        `${NANO_API}/video/status?requestId=${encodeURIComponent(jobId)}`,
        { headers, signal, redirect: "error" },
      );
      if (!response.ok && isRetryablePollStatus(response.status)) {
        await response.body?.cancel();
        continue;
      }
      job = response.ok ? readJob(await response.text()) : undefined;
    }
    logger.error("[VideoUpscale] NanoGPT job did not deliver a video", {
      jobId,
      jobStatus: job?.status,
      ...poll.receipt(response),
    });
    return null;
  } catch (error) {
    if (!signal?.aborted) {
      logger.error("[VideoUpscale] NanoGPT request failed", {
        jobId,
        error: parseError(error).name,
      });
    }
    return null;
  }
}
