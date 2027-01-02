/** How long the parts of a turn normally take, measured on production. */
import type {
  MediaProviderAttempt,
  MediaToolTiming,
} from "../../../media/shared/media-tool-timing";
import { ChatModelId } from "../../models";

export const SLOW_PHASE_MS = 20_000;
export const SLOW_GENERATION_MS = 60_000;

/**
 * Normal time a fetch-url call spends at the scraping supplier (Scrappey),
 * from request to returned page. Prod chat turns 2026-12-01..15 (n=43): p50
 * 23.6 s, p90 38.3 s, p99 49.9 s, max 50.1 s; Cloudflare-protected pages need
 * the browser lane (p50 27.3 s). The flat SLOW_PHASE_MS sat below the median,
 * so 34 of 43 normal fetches were reported as vendor stalls. A wait above the
 * supplier's p99 still warns and names Scrappey.
 */
export const SCRAPPEY_FETCH_P99_MS = 50_000;

// P99 of persisted provider attempts and steps for the 24h ending 2026-12-05
// 04:39 UTC. Keep the existing minimum until the baseline exceeds it.
export const OPENUNCENSORED_TIMING_P99 = new Map<
  ChatModelId,
  { firstByteMs: number; generationMs: number }
>([
  [
    ChatModelId.GLM_5_3_UNCENSORED,
    { firstByteMs: 6_955, generationMs: 453_078 },
  ],
  [
    ChatModelId.GLM_5_3_FLASH_UNCENSORED,
    { firstByteMs: 4_098, generationMs: 57_792 },
  ],
  [
    ChatModelId.QWEN_3_8_27B_UNCENSORED,
    { firstByteMs: 34_758, generationMs: 37_271 },
  ],
]);

/**
 * Normal provider time of one model step on every route of a model, where
 * the flat SLOW_GENERATION_MS sits below it. Gemini 4 Argon: prod
 * chat_messages turnTiming steps (sdkProviderMs), 14 days to 2026-12-15,
 * n=80: p50 15.5 s, p90 45.6 s, p99 88.2 s, max 180.5 s. A step above the
 * p99 still warns and names the vendor.
 */
export const MODEL_STEP_P99_MS = new Map<ChatModelId, number>([
  [ChatModelId.GEMINI_4_ARGON, 88_200],
]);

/**
 * Normal time to the first output of a model that sits above SLOW_PHASE_MS on
 * its only route. Subq Savant 1.5 writes before it streams: prod chat turns,
 * 2 days to 2027-01-02, n=10: p50 22.7 s, p99 108 s (first byte p99 10.5 s).
 */
export const MODEL_FIRST_OUTPUT_P99_MS = new Map<ChatModelId, number>([
  [ChatModelId.SUBQ_SAVANT_1_5, 108_000],
]);

/**
 * Normal generation time per media provider model (`provider:providerModel`).
 * A diffusion or video job takes its model's time on every request, so a flat
 * SLOW_PHASE_MS reported most normal runs as vendor stalls (prod 2026-12-14:
 * Seedream 5.5 at 20-45 s, ModelsLab Z-Image at 36-40 s). A run within its
 * model's normal time is not slow; above it, the vendor wait still warns.
 */
const MEDIA_TIMING_P99 = new Map<string, number>([
  // AI/ML API tool durations 2026-12-04..14: normal runs 20-69 s (n=36). The
  // second cluster at 90-160 s sends headers after ~60 s: their gateway stall.
  ["aimlapi:aimlapi/seedream-5.5-uncensored", 70_000],
  // AI/ML API n=9, max 22.6 s; OpenRouter's route of the model takes 28.7 s.
  // OpenAI moderates the finished render, so a refusal takes a full render:
  // prod 2026-12-19 cwbkerRYMFI849JF refused after 31.1 s (first body byte at
  // 31.07 s, no stall inside the request). Back-to-back AI/ML API renders of
  // 2026-12-14 sit 21-27 s apart including the model step. Its sibling
  // gpt-image-2.6-flare has a 36.2 s P99 on OpenRouter; above that it warns.
  ["aimlapi:openai/gpt-image-2.6-sunburst", 36_200],
  // Seedance 2.5 Flash renders a clip in ~62 s every time: prod 2026-12-15
  // 00:41 job 62.0 s (6 polls, no failed poll), chat tool call 64.3 s, v1 API
  // job (seedance-2-5-flash) 61.9 s. Every completed video model on prod
  // needs ~60 s or more (veo-3-1-fast p50 66 s, grok-imagine-video p50 59 s).
  ["aimlapi:aimlapi/seedance-2.5-flash-uncensored", 70_000],
  // P99 of OpenRouter body time (provider_generation_attempts, 14 days to
  // 2026-12-14, models with at least 10 delivered generations).
  ["openrouter:black-forest-labs/flux.2-pro", 22_900],
  ["openrouter:bytedance-seed/seedream-4.5", 42_200],
  ["openrouter:bytedance-seed/seedream-5-5", 37_300],
  ["openrouter:openai/gpt-image-2.6-flare", 36_200],
  ["openrouter:qwen/qwen-image-3", 87_300],
  // Same, 14 days to 2027-01-01, n=12: p50 105 s, max 226 s.
  ["openrouter:qwen/qwen-image-3-pro", 226_100],
  // Completed chat video jobs, prod to 2027-01-02 (media_call_jobs), wan-2-2
  // n=11: p50 91 s, max 251 s (fyxSWdYT). wan-3-0 text-to-video, 15 s clips,
  // n=3: 266-316 s.
  ["venice-ai:wan-2-2-enhanced-image-to-video", 251_000],
  ["venice-ai:wan-3-0-text-to-video", 316_000],
  // Delivered renders, prod and dev 2027-01-01/02, n=11: 12-64 s.
  ["venice-ai:qwen-image-3-5", 64_000],
  // One song, prod and dev 2027-01-02, n=6: 32-44 s.
  ["venice-ai:lyria-3-pro", 50_000],
  // One song, prod and dev 2027-01-01/02, n=4: 30-38 s.
  ["modelslab:sonauto_song", 45_000],
  ["openrouter:x-ai/grok-imagine-image-2.0", 115_000],
  ["openrouter:x-ai/grok-imagine-video-1.5-lite", 78_700],
]);

/**
 * Normal time of a video job whose model has no measured baseline above.
 * The measured video P99s sit at 70-79 s (Seedance 2.5 Flash, Grok Imagine
 * Video 1.5 Lite), and OpenRouter's Veo 3.1 Fast runs take 69-75 s
 * (provider_generation_attempts, 21 days to 2026-12-18). The flat
 * SLOW_PHASE_MS reported a Veo 3.1 Fast job that Google refused after 23 s
 * as a slow AI/ML API wait (prod 2026-12-18 cBhadXFBYXOHnjVb).
 */
const VIDEO_JOB_FLOOR_MS = 70_000;

/**
 * Normal time of one video description (describe_video): the vision model
 * reads every sampled frame before it writes. Every completed describe_video
 * call on prod took 50-73 s (chat tool messages 2026-12-15..18, n=6: 50, 58,
 * 60, 62, 66, 73 s), so the flat SLOW_PHASE_MS reported each one as a slow
 * OpenRouter wait (2Bryf_2OR4KpodSo, CXvZdYIINA5gVwkk, 55Pn38i1I7XfA1uF,
 * xSdNEPgV1R3__JLt). A description above this still warns.
 */
const VIDEO_DESCRIPTION_FLOOR_MS = 80_000;

/**
 * Normal time of one image description (describe_image, and a long
 * describe_video): the vision model
 * writes the whole description before the non-streaming call returns, so the
 * time grows with its length. NanoGPT's DeepSeek V4.1 Flash 1214 (the default
 * describer) on single-attempt chat turns of 450-700 output tokens, 4 days to
 * 2026-12-19 (n=52): p50 14.5 s, p90 21.8 s, p99 28.2 s, median 49 tokens/s.
 * The flat SLOW_PHASE_MS reported a normal 559-token description in 22.7 s as
 * a slow vendor wait (prod 2026-12-19 00:08 5-5Ktyu21vcy4eeR). A fixed part
 * for prefill plus half the median speed per token: 559 tokens -> 30.4 s,
 * 700 -> 36 s. A description above it still warns.
 */
const IMAGE_DESCRIPTION_BASE_MS = 8_000;
const IMAGE_DESCRIPTION_MS_PER_OUTPUT_TOKEN = 40;

/** A description is written whole before the call returns. */
function descriptionMs(outputTokens: number): number {
  return (
    IMAGE_DESCRIPTION_BASE_MS +
    outputTokens * IMAGE_DESCRIPTION_MS_PER_OUTPUT_TOKEN
  );
}

/**
 * Speech takes its text's length: ElevenLabs needed 19-22 ms per character
 * for 1,050, 3,045 and 4,200 characters (dev 2027-01-02, 23, 60 and 81 s).
 */
const SPEECH_BASE_MS = 5_000;
const SPEECH_MS_PER_CHAR = 25;

/**
 * Render time of a video model that grows with the clip: a fixed job
 * overhead plus time per clip second at 720p, scaled by pixel count for
 * other resolutions. Full Seedance 2.5 (not Flash) on prod:
 *   - 5 s clip, OpenRouter route default resolution, v1 job 2026-12-01: 152.8 s
 *   - 6 s 720p, AI/ML API, chat 2026-12-16 (xkfzULhbm9w8qKwn): 188 s
 *   - 15 s 720p, AI/ML API, chat 2026-12-18 (ksy23IzPW5CfJBv5): 236 s
 * The two 720p runs fit 156 s + 5.3 s per clip second (the 5 s run sits
 * below that line). Base 150 s + 5.5 s per second, times 1.25 headroom:
 * 5 s -> 222 s, 6 s -> 229 s, 15 s -> 291 s. A run clearly above still warns.
 * The 70 s VIDEO_JOB_FLOOR_MS came from Flash and Veo (60-75 s) and reported
 * every full Seedance 2.5 render as a slow vendor wait.
 */
const VIDEO_CLIP_TIMING = new Map<
  string,
  { baseMs: number; perClipSecondMs: number }
>([
  [
    "aimlapi:aimlapi/seedance-2.5-uncensored",
    { baseMs: 150_000, perClipSecondMs: 5_500 },
  ],
  [
    "openrouter:bytedance/seedance-2.5",
    { baseMs: 150_000, perClipSecondMs: 5_500 },
  ],
]);

const VIDEO_CLIP_HEADROOM = 1.25;

/** Pixel count of a resolution relative to 720p (unknown: 1). */
function resolutionPixelFactor(resolution: string | undefined): number {
  const lines = Number(/^(\d{3,4})p$/i.exec(resolution ?? "")?.[1]);
  return Number.isFinite(lines) && lines > 0 ? (lines / 720) ** 2 : 1;
}

/** Normal render time of this video job from its clip, or undefined. */
export function expectedVideoClipMs(
  attempt: Pick<MediaProviderAttempt, "provider" | "model" | "clip">,
): number | undefined {
  const timing = VIDEO_CLIP_TIMING.get(`${attempt.provider}:${attempt.model}`);
  if (!timing || !attempt.clip) {
    return undefined;
  }
  return Math.round(
    (timing.baseMs +
      timing.perClipSecondMs *
        attempt.clip.seconds *
        resolutionPixelFactor(attempt.clip.resolution)) *
      VIDEO_CLIP_HEADROOM,
  );
}

/**
 * Time a media attempt may take before it counts as a slow vendor wait: the
 * model's normal time, or the vendor's own estimate for this job (ModelsLab
 * reports an ETA per job), never under SLOW_PHASE_MS.
 */
export function expectedMediaAttemptMs(
  attempt: MediaProviderAttempt,
  tool: string | undefined,
): number {
  const etaSeconds = attempt.jobTiming?.initialEtaSeconds ?? 0;
  const measured =
    expectedVideoClipMs(attempt) ??
    MEDIA_TIMING_P99.get(`${attempt.provider}:${attempt.model}`);
  return Math.max(
    SLOW_PHASE_MS,
    measured ??
      (tool === "generate_video"
        ? VIDEO_JOB_FLOOR_MS
        : tool === "describe_video"
          ? Math.max(
              VIDEO_DESCRIPTION_FLOOR_MS,
              descriptionMs(attempt.outputTokens ?? 0),
            )
          : tool === "describe_image" && attempt.outputTokens !== undefined
            ? descriptionMs(attempt.outputTokens)
            : attempt.textChars !== undefined
              ? SPEECH_BASE_MS + attempt.textChars * SPEECH_MS_PER_CHAR
              : 0),
    Math.round(etaSeconds * 1000),
  );
}

/**
 * Our own ffmpeg tools (concat_video, trim_video, mux_video_audio,
 * image_audio_to_video, extract_video_audio, trim_audio) take time in proportion to the media they write, so
 * a flat SLOW_PHASE_MS reported normal runs as slow tool code (prod
 * 2026-12-18 LO7y: image_audio_to_video wrote a 1,106 s 1072x1920 video,
 * encode 25.7 s = 0.023 s per output second; QpaZ: concat_video re-encoded
 * 11 clips in 42.4 s, about 0.6 s per second of generated clips). The
 * allowance per output second is about twice those rates; SLOW_PHASE_MS stays
 * as the fixed part for loading, probing and storing. A run above it warns.
 */
const OWN_MEDIA_STILL_ENCODE_MS_PER_SECOND = 50;
const OWN_MEDIA_REENCODE_MS_PER_SECOND = 1_200;
const OWN_MEDIA_COPY_MS_PER_SECOND = 20;

/**
 * extract_video_audio / trim_audio re-encoding audio only: AAC and MP3 encode
 * at 50x+ real time, so about twice 20 ms per output second.
 */
const OWN_MEDIA_AUDIO_ENCODE_MS_PER_SECOND = 40;

/** concat_video rows recorded before durationSeconds: a generated clip's length. */
const OWN_MEDIA_CLIP_SECONDS_FALLBACK = 10;
const FULL_HD_PIXELS = 1920 * 1080;

function ownMediaMsPerSecond(reencoded: boolean): number {
  return reencoded
    ? OWN_MEDIA_REENCODE_MS_PER_SECOND
    : OWN_MEDIA_COPY_MS_PER_SECOND;
}

/** Normal time of one of our ffmpeg tool runs, or undefined for other tools. */
export function expectedOwnMediaToolMs(
  timing: MediaToolTiming,
): number | undefined {
  switch (timing.tool) {
    case "image_audio_to_video":
      return Math.round(
        SLOW_PHASE_MS +
          timing.durationSeconds *
            OWN_MEDIA_STILL_ENCODE_MS_PER_SECOND *
            Math.max(1, (timing.width * timing.height) / FULL_HD_PIXELS),
      );
    case "concat_video":
      return Math.round(
        SLOW_PHASE_MS +
          (timing.durationSeconds ??
            timing.clipCount * OWN_MEDIA_CLIP_SECONDS_FALLBACK) *
            ownMediaMsPerSecond(timing.reencoded),
      );
    case "trim_video":
      return Math.round(
        SLOW_PHASE_MS +
          timing.durationSeconds * ownMediaMsPerSecond(timing.reencoded),
      );
    case "extract_video_audio":
    case "trim_audio":
      return Math.round(
        SLOW_PHASE_MS +
          timing.durationSeconds *
            (timing.reencoded
              ? OWN_MEDIA_AUDIO_ENCODE_MS_PER_SECOND
              : OWN_MEDIA_COPY_MS_PER_SECOND),
      );
    case "mux_video_audio":
      return Math.round(
        SLOW_PHASE_MS +
          timing.durationSeconds * ownMediaMsPerSecond(timing.reencodedVideo),
      );
    default:
      return undefined;
  }
}
