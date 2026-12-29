/**
 * Ask a media provider for the result of a job we stopped waiting for.
 *
 * One function per provider API, all answering the same question with the
 * stored provider job id: is the output ready (then its bytes), still
 * running, or failed/unknown at the provider? Used by recover-media-job for
 * Studio generations whose provider job finished after we gave up (prod
 * 2026-12-19: a Venice video finished after our 10-minute poll ceiling).
 */

import "server-only";

import { z } from "zod";

import { agentEnv, resolveWalletProviderApiKey } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { modelsLabImageFetchUrl } from "../../image-generation/providers/modelslab";
import { readDeliveredMedia } from "../../shared/delivered-media";
import {
  aimlapiVideoUrl,
  isAimlapiVideoRunning,
  parseAimlapiVideoResponse,
} from "../../video-generation/providers/aimlapi";

export type RetrievedJob =
  | { state: "ready"; bytes: Buffer; mimeType: string }
  | { state: "running"; detail: string | null }
  | { state: "failed"; detail: string; terminal?: true };

export interface MediaJobRoute {
  apiProvider: ApiProvider;
  providerModel: string;
}

export type MediaJobKind = "image" | "video" | "music" | "sound";

type FetchImpl = typeof globalThis.fetch;

const VENICE_BASE = "https://api.venice.ai/api/v1";
const MODELSLAB_FETCH_URLS = [
  "https://modelslab.com/api/v7/video-fusion/fetch/",
  "https://modelslab.com/api/v6/video/fetch/",
];
const AIMLAPI_VIDEO_URL = "https://api.aimlapi.com/v2/video/generations";
const OPENROUTER_VIDEO_URL = "https://openrouter.ai/api/v1/videos/";

const errorTextSchema = z
  .object({
    error: z.union([z.string(), z.object({ message: z.string() })]).optional(),
    message: z.string().optional(),
  })
  .loose();

function errorText(body: string, status: number): string {
  const parsed = errorTextSchema.safeParse(safeJson(body));
  const error = parsed.success ? parsed.data.error : undefined;
  const message =
    typeof error === "string"
      ? error
      : (error?.message ?? (parsed.success ? parsed.data.message : undefined));
  return `HTTP ${String(status)}${message ? `: ${message.slice(0, 200)}` : ""}`;
}

function safeJson(body: string): WireJson {
  try {
    return wireJsonSchema.parse(JSON.parse(body));
  } catch {
    return null;
  }
}

type WireJson =
  | string
  | number
  | boolean
  | null
  | WireJson[]
  | { [key: string]: WireJson };
const wireJsonSchema: z.ZodType<WireJson> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(wireJsonSchema),
    z.record(z.string(), wireJsonSchema),
  ]),
);

async function download(
  url: string,
  fetchImpl: FetchImpl,
  fallbackMime: string,
  headers?: Record<string, string>,
): Promise<RetrievedJob> {
  const response = await fetchImpl(url, headers ? { headers } : undefined);
  const mimeType =
    response.headers.get("content-type")?.split(";")[0]?.trim() || fallbackMime;
  const delivered = await readDeliveredMedia(response);
  if (!delivered.delivered) {
    return {
      state: "failed",
      detail: `output download ${delivered.reason} (HTTP ${String(delivered.status)})`,
    };
  }
  return { state: "ready", bytes: delivered.buffer, mimeType };
}

/** Venice queue API (video and audio share it): the body IS the file when done. */
async function retrieveVenice(
  kind: MediaJobKind,
  route: MediaJobRoute,
  queueId: string,
  fetchImpl: FetchImpl,
  deleteOnCompletion: boolean,
): Promise<RetrievedJob> {
  const url = `${VENICE_BASE}/${kind === "video" ? "video" : "audio"}/retrieve`;
  const response = await fetchImpl(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resolveWalletProviderApiKey("veniceAI")}`,
      "Content-Type": "application/json",
    },
    // Venice keeps its copy until our stored file exists (releaseMediaJob).
    body: JSON.stringify({
      model: route.providerModel,
      queue_id: queueId,
      delete_media_on_completion: deleteOnCompletion,
    }),
  });
  const contentType =
    response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
  if (!response.ok || contentType === "application/json") {
    const payload = await response.text();
    const detail = errorText(payload, response.status);
    const state = z
      .object({
        status: z.string().optional(),
        credits_refunded: z.boolean().optional(),
      })
      .safeParse(safeJson(payload)).data;
    if (
      kind === "video" &&
      (state?.credits_refunded !== undefined ||
        state?.status === "FAILED" ||
        // Venice documents a 404 for expired/deleted media. A bare 404
        // can also come from the edge or from probing a different route.
        (response.status === 404 &&
          /\b(?:media|video|output|file|generation|job) (?:has (?:been )?|is |was )?(?:expired|deleted)\b/i.test(
            detail,
          )))
    ) {
      return {
        state: "failed",
        detail,
        terminal: true,
      };
    }
    if (!response.ok) {
      return { state: "failed", detail };
    }
    if (kind === "video" && state?.status === "COMPLETED") {
      return {
        state: "failed",
        detail: "completed without a retrievable video",
        terminal: true,
      };
    }
    return { state: "running", detail: state?.status ?? null };
  }
  const delivered = await readDeliveredMedia(response);
  if (!delivered.delivered) {
    return { state: "failed", detail: "empty file" };
  }
  return {
    state: "ready",
    bytes: delivered.buffer,
    mimeType: contentType || (kind === "video" ? "video/mp4" : "audio/mpeg"),
  };
}

const modelsLabLinks = z
  .union([
    z.array(z.string()),
    z.string().transform((url) => (url ? [url] : [])),
  ])
  .nullish()
  .catch(null);

const modelsLabFetchSchema = z
  .object({
    status: z.string().nullish(),
    output: modelsLabLinks,
    proxy_links: modelsLabLinks,
    future_links: modelsLabLinks,
    message: z.string().nullish(),
  })
  .loose();

function modelsLabFetchTargets(
  kind: MediaJobKind,
  providerModel: string,
  jobId: string,
): { urls: string[]; mimeType: string } | null {
  const id = encodeURIComponent(jobId);
  switch (kind) {
    case "image": {
      const url = modelsLabImageFetchUrl(providerModel, jobId);
      return url ? { urls: [url], mimeType: "image/png" } : null;
    }
    case "video":
      return {
        urls: MODELSLAB_FETCH_URLS.map((base) => `${base}${id}`),
        mimeType: "video/mp4",
      };
    case "music":
      return providerModel === "music_gen"
        ? null
        : {
            urls: [`https://modelslab.com/api/v7/voice/fetch/${id}`],
            mimeType: "audio/mpeg",
          };
  }
  return null;
}

async function retrieveModelsLab(
  kind: MediaJobKind,
  providerModel: string,
  jobId: string,
  fetchImpl: FetchImpl,
): Promise<RetrievedJob | null> {
  const targets = modelsLabFetchTargets(kind, providerModel, jobId);
  if (!targets) {
    return null;
  }
  let last: RetrievedJob = { state: "failed", detail: "no fetch answer" };
  let terminal: RetrievedJob | undefined;
  for (const url of targets.urls) {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: resolveWalletProviderApiKey("modelsLab") }),
    });
    const body = await response.text();
    const parsed = modelsLabFetchSchema.safeParse(safeJson(body));
    if (!response.ok || !parsed.success) {
      last = { state: "failed", detail: errorText(body, response.status) };
      continue;
    }
    const output = parsed.data.output ?? [];
    const proxies = parsed.data.proxy_links ?? [];
    const links =
      kind === "image" ? [...proxies, ...output] : [...output, ...proxies];
    if (parsed.data.status === "success") {
      const candidates = new Set([
        ...links,
        ...(parsed.data.future_links ?? []),
      ]);
      for (const outputUrl of candidates) {
        last = await download(outputUrl, fetchImpl, targets.mimeType);
        if (last.state === "ready") {
          return last;
        }
      }
      return candidates.size
        ? last
        : { state: "running", detail: "success without an output URL" };
    }
    if (parsed.data.status === "processing") {
      return { state: "running", detail: "processing" };
    }
    last = {
      state: "failed",
      detail: `${parsed.data.status ?? "unknown"}${parsed.data.message ? `: ${parsed.data.message.slice(0, 200)}` : ""}`,
    };
    if (parsed.data.status === "failed" || parsed.data.status === "error") {
      terminal = { ...last, terminal: true };
    }
  }
  return terminal ?? last;
}

async function retrieveAimlapi(
  generationId: string,
  fetchImpl: FetchImpl,
): Promise<RetrievedJob> {
  const response = await fetchImpl(
    `${AIMLAPI_VIDEO_URL}?generation_id=${encodeURIComponent(generationId)}`,
    { headers: { Authorization: `Bearer ${agentEnv.AIMLAPI_API_KEY}` } },
  );
  const body = await response.text();
  const parsed = parseAimlapiVideoResponse(body);
  if (!response.ok || !parsed) {
    return { state: "failed", detail: errorText(body, response.status) };
  }
  if (parsed.status === "completed") {
    const videoUrl = aimlapiVideoUrl(parsed);
    return videoUrl
      ? await download(videoUrl, fetchImpl, "video/mp4")
      : {
          state: "failed",
          detail: "completed without a retrievable video",
          terminal: true,
        };
  }
  if (isAimlapiVideoRunning(parsed.status)) {
    return { state: "running", detail: parsed.status ?? null };
  }
  return {
    state: "failed",
    detail: parsed.status ?? "unknown",
    ...(parsed.status === "error" && { terminal: true }),
  };
}

const openRouterSchema = z
  .object({
    status: z.string().optional(),
    unsigned_urls: z.array(z.string()).optional(),
    error: z.union([z.string(), z.object({}).loose()]).optional(),
  })
  .loose();

async function retrieveOpenRouter(
  jobId: string,
  fetchImpl: FetchImpl,
): Promise<RetrievedJob> {
  const auth = { Authorization: `Bearer ${agentEnv.OPENROUTER_API_KEY}` };
  const response = await fetchImpl(
    `${OPENROUTER_VIDEO_URL}${encodeURIComponent(jobId)}`,
    { headers: auth },
  );
  const body = await response.text();
  const parsed = openRouterSchema.safeParse(safeJson(body));
  if (!response.ok || !parsed.success) {
    return { state: "failed", detail: errorText(body, response.status) };
  }
  const videoUrl = parsed.data.unsigned_urls?.[0];
  if (parsed.data.status === "completed" && videoUrl) {
    // The content URL needs the same Bearer auth (see providers/openrouter.ts).
    return await download(videoUrl, fetchImpl, "video/mp4", auth);
  }
  if (
    parsed.data.status === "pending" ||
    parsed.data.status === "in_progress"
  ) {
    return { state: "running", detail: parsed.data.status };
  }
  return {
    state: "failed",
    detail: `${parsed.data.status ?? "unknown"}${typeof parsed.data.error === "string" ? `: ${parsed.data.error.slice(0, 200)}` : ""}`,
    ...((parsed.data.status === "completed" ||
      parsed.data.status === "failed" ||
      parsed.data.status === "cancelled" ||
      parsed.data.status === "expired") && { terminal: true }),
  };
}

/**
 * The provider's answer for this job, or null when this route's provider has
 * no retrieve API wired here (the caller reports it).
 */
export async function retrieveMediaJob(params: {
  kind: MediaJobKind;
  route: MediaJobRoute;
  providerJobId: string;
  fetchImpl: FetchImpl;
}): Promise<RetrievedJob | null> {
  const { kind, route, providerJobId, fetchImpl } = params;
  switch (route.apiProvider) {
    case ApiProvider.VENICE_AI:
      return kind === "image"
        ? null
        : await retrieveVenice(kind, route, providerJobId, fetchImpl, false);
    case ApiProvider.MODELSLAB:
      return await retrieveModelsLab(
        kind,
        route.providerModel,
        providerJobId,
        fetchImpl,
      );
    case ApiProvider.AIMLAPI:
      return kind === "video"
        ? await retrieveAimlapi(providerJobId, fetchImpl)
        : null;
    case ApiProvider.OPENROUTER:
      return kind === "video"
        ? await retrieveOpenRouter(providerJobId, fetchImpl)
        : null;
    default:
      return null;
  }
}

/**
 * After the recovered file is stored: drop the provider's copy where the
 * provider keeps one for us (Venice, privacy: same as a live run). Returns
 * whether the provider confirmed it.
 */
export async function releaseMediaJob(params: {
  kind: MediaJobKind;
  route: MediaJobRoute;
  providerJobId: string;
  fetchImpl: FetchImpl;
}): Promise<boolean> {
  if (
    params.route.apiProvider !== ApiProvider.VENICE_AI ||
    params.kind === "image"
  ) {
    return true;
  }
  const released = await retrieveVenice(
    params.kind,
    params.route,
    params.providerJobId,
    params.fetchImpl,
    true,
  );
  return released.state === "ready";
}
