/**
 * ffmpeg / ffprobe runner for the media muxing tools (image_audio_to_video,
 * concat_video). Pure muxing and re-encoding on this server: no provider, no
 * model. The production image installs ffmpeg (Dockerfile); a server without
 * it answers with a clear "not installed" failure instead of a crash.
 *
 * Every job works in its own temp folder, removed afterwards. At most
 * FFMPEG_MAX_PARALLEL jobs encode at once (each capped to FFMPEG_THREADS
 * threads), so a burst of requests cannot take every core from the web
 * server; later jobs wait, and a free slot goes to whoever runs the fewest.
 */

import "server-only";

import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  describeAudioContainer,
  readAudioSignature,
} from "../speech-to-text/audio-container";

/** Encoding jobs running at once on one server, for all users together. */
export const FFMPEG_MAX_PARALLEL = 2;

/** Threads one ffmpeg job may use. */
export const FFMPEG_THREADS = 2;

/** Longest one ffmpeg or ffprobe run may take before it is stopped. */
const FFMPEG_JOB_TIMEOUT_MS = 15 * 60 * 1000;
const FFPROBE_TIMEOUT_MS = 30 * 1000;

/** stderr kept for the failure log (ffmpeg prints progress there). */
const STDERR_TAIL_CHARS = 2000;

export type FfmpegRunResult =
  | { ok: true; stdout: string }
  | {
      ok: false;
      reason:
        | "missing-binary"
        | "timeout"
        | "failed"
        | "cancelled"
        | "output-limit";
      exitCode: number | null;
      stderrTail: string;
      outputBytes?: number;
    };

interface FfmpegProgressOptions {
  onProgress?: () => void;
  /** Stop once the muxer reports more bytes than the caller can accept. */
  outputByteLimit?: number;
}

function runBinary(
  binary: "ffmpeg" | "ffprobe",
  args: readonly string[],
  timeoutMs: number | undefined,
  signal?: AbortSignal,
  progressOptions?: FfmpegProgressOptions,
): Promise<FfmpegRunResult> {
  if (signal?.aborted) {
    return Promise.resolve({
      ok: false,
      reason: "cancelled",
      exitCode: null,
      stderrTail: "",
    });
  }
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let progressTail = "";
    const progress = { frame: 0, out_time_us: 0 };
    const byteLimit = progressOptions?.outputByteLimit;
    let timedOut = false;
    let outputLimitBytes: number | undefined;
    const child = spawn(binary, [...args], {
      stdio: ["ignore", "pipe", "pipe"],
      signal,
    });
    const timer =
      timeoutMs === undefined
        ? undefined
        : setTimeout(() => {
            timedOut = true;
            child.kill("SIGKILL");
          }, timeoutMs);
    child.stdout.on("data", (chunk: Buffer) => {
      if (!progressOptions) {
        stdout += chunk.toString("utf8");
        return;
      }
      const lines = (progressTail + chunk.toString("utf8")).split("\n");
      progressTail = lines.pop()?.slice(-100) ?? "";
      let advanced = false;
      for (const line of lines) {
        const [key, value] = line.split("=", 2);
        const next = Number(value);
        if (
          key === "total_size" &&
          byteLimit !== undefined &&
          Number.isFinite(next) &&
          next > byteLimit &&
          outputLimitBytes === undefined
        ) {
          outputLimitBytes = next;
          child.kill();
        }
        if (key !== "frame" && key !== "out_time_us") {
          continue;
        }
        if (Number.isFinite(next) && next > progress[key]) {
          progress[key] = next;
          advanced = true;
        }
      }
      if (advanced) {
        progressOptions.onProgress?.();
      }
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString("utf8")).slice(-STDERR_TAIL_CHARS * 4);
    });
    child.on("error", (error: NodeJS.ErrnoException) => {
      // Aborting a spawned child emits an error before it exits. Hold its
      // workspace and encoder slot until the process and its pipes close.
      if (error.code === "ABORT_ERR") {
        return;
      }
      clearTimeout(timer);
      resolve({
        ok: false,
        reason: error.code === "ENOENT" ? "missing-binary" : "failed",
        exitCode: null,
        stderrTail: parseError(error).message,
      });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (
        code === 0 &&
        !timedOut &&
        !signal?.aborted &&
        outputLimitBytes === undefined
      ) {
        resolve({ ok: true, stdout });
        return;
      }
      resolve({
        ok: false,
        reason: signal?.aborted
          ? "cancelled"
          : outputLimitBytes !== undefined
            ? "output-limit"
            : timedOut
              ? "timeout"
              : "failed",
        exitCode: code,
        stderrTail: stderr.slice(-STDERR_TAIL_CHARS),
        outputBytes: outputLimitBytes,
      });
    });
  });
}

// ─── Concurrency gate ────────────────────────────────────────────────────────

/** The turn or call a job belongs to: its stop signal, or the job itself. */
type EncodeOwner = AbortSignal | symbol;

interface EncodeGate {
  /** Running jobs per owner. */
  running: Map<EncodeOwner, number>;
  /** Jobs waiting for a slot, oldest first. */
  waiting: Array<{ owner: EncodeOwner; grant: () => void }>;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeEncodeGate: EncodeGate | undefined;
}

/**
 * One gate per server process: the production build evaluates this module once
 * per bundle, and a gate in each would let every copy run its own jobs.
 */
const gate: EncodeGate = (globalThis.__vibeEncodeGate ??= {
  running: new Map(),
  waiting: [],
});

function runningJobs(): number {
  let total = 0;
  for (const count of gate.running.values()) {
    total += count;
  }
  return total;
}

function occupySlot(owner: EncodeOwner): void {
  gate.running.set(owner, (gate.running.get(owner) ?? 0) + 1);
}

/**
 * Frees a slot and hands it to the waiting job whose owner runs the fewest
 * jobs, the oldest first among equals: a message with six videos takes the
 * slots nobody else wants, and never makes the next person wait for all six.
 */
function releaseSlot(owner: EncodeOwner): void {
  const left = (gate.running.get(owner) ?? 1) - 1;
  if (left > 0) {
    gate.running.set(owner, left);
  } else {
    gate.running.delete(owner);
  }
  let next = gate.waiting[0];
  for (const candidate of gate.waiting) {
    if (
      next &&
      (gate.running.get(candidate.owner) ?? 0) <
        (gate.running.get(next.owner) ?? 0)
    ) {
      next = candidate;
    }
  }
  if (next) {
    gate.waiting.splice(gate.waiting.indexOf(next), 1);
    // Reserve it here, before another caller can claim it.
    occupySlot(next.owner);
    next.grant();
  }
}

interface EncodeCancellation<T> {
  signal: AbortSignal | undefined;
  cancelled: () => T;
}

async function withEncodeSlot<T>(
  job: () => Promise<T>,
  cancellation?: EncodeCancellation<T>,
): Promise<T> {
  const signal = cancellation?.signal;
  if (signal?.aborted && cancellation) {
    return cancellation.cancelled();
  }
  const owner: EncodeOwner = signal ?? Symbol("encode");
  if (runningJobs() >= FFMPEG_MAX_PARALLEL) {
    const granted = await new Promise<boolean>((resolve) => {
      const entry = {
        owner,
        grant: (): void => {
          signal?.removeEventListener("abort", cancel);
          resolve(true);
        },
      };
      const cancel = (): void => {
        const index = gate.waiting.indexOf(entry);
        if (index >= 0) {
          gate.waiting.splice(index, 1);
        }
        resolve(false);
      };
      gate.waiting.push(entry);
      signal?.addEventListener("abort", cancel, { once: true });
    });
    if (!granted && cancellation) {
      return cancellation.cancelled();
    }
  } else {
    occupySlot(owner);
  }
  try {
    if (signal?.aborted && cancellation) {
      return cancellation.cancelled();
    }
    return await job();
  } finally {
    releaseSlot(owner);
  }
}

// ─── Probe ───────────────────────────────────────────────────────────────────

const probeSchema = z.object({
  streams: z
    .array(
      z.object({
        codec_type: z.string().optional(),
        codec_name: z.string().optional(),
        width: z.number().optional(),
        height: z.number().optional(),
        pix_fmt: z.string().optional(),
        r_frame_rate: z.string().optional(),
        avg_frame_rate: z.string().optional(),
        duration: z.string().optional(),
        start_time: z.string().optional(),
        time_base: z.string().optional(),
        has_b_frames: z.number().optional(),
        sample_rate: z.string().optional(),
        channels: z.number().optional(),
      }),
    )
    .default([]),
  format: z
    .object({
      duration: z.string().optional(),
      format_name: z.string().optional(),
    })
    .default({}),
});

export interface MediaProbe {
  durationSeconds: number;
  formatName: string;
  video: {
    codec: string;
    width: number;
    height: number;
    pixelFormat: string;
    fps: number;
    avgFps: number;
    durationSeconds: number;
    timeBase?: string;
    startTimeSeconds?: number;
    hasBFrames?: number;
  } | null;
  audio: {
    codec: string;
    sampleRate: number;
    channels: number;
    durationSeconds: number;
  } | null;
}

/** A readable container without an audio track differs from a failed probe. */
export function withAudioTrackFailure(
  error: ErrorResponseType,
  probe: MediaProbe | null,
): ErrorResponseType {
  return withRouteFailureSource(
    error,
    "handler-result",
    probe === null ? "media-input-undecodable" : "media-audio-track-missing",
    { hasVideoTrack: probe === null ? null : probe.video !== null },
  );
}

function parseFrameRate(value: string | undefined): number {
  if (!value) {
    return 0;
  }
  const [num, den] = value.split("/").map(Number);
  if (!num || !Number.isFinite(num)) {
    return 0;
  }
  return den && Number.isFinite(den) ? num / den : num;
}

function parseDuration(value: string | undefined): number {
  if (!value) {
    return 0;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/** Streams and length of a media file, or null when ffprobe cannot read it. */
export async function probeMedia(
  filePath: string,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<{ probe: MediaProbe } | { probe: null; failure: FfmpegRunResult }> {
  const run = await runBinary(
    "ffprobe",
    [
      "-v",
      "error",
      "-print_format",
      "json",
      "-show_streams",
      "-show_format",
      filePath,
    ],
    FFPROBE_TIMEOUT_MS,
    signal,
  );
  if (!run.ok) {
    return { probe: null, failure: run };
  }
  let parsed: ReturnType<typeof probeSchema.safeParse>;
  try {
    parsed = probeSchema.safeParse(JSON.parse(run.stdout));
  } catch (error) {
    logger.warn("[ffmpeg] ffprobe printed no JSON", {
      error: parseError(error).message,
    });
    return {
      probe: null,
      failure: { ok: false, reason: "failed", exitCode: 0, stderrTail: "" },
    };
  }
  if (!parsed.success) {
    return {
      probe: null,
      failure: { ok: false, reason: "failed", exitCode: 0, stderrTail: "" },
    };
  }
  const video = parsed.data.streams.find((s) => s.codec_type === "video");
  const audio = parsed.data.streams.find((s) => s.codec_type === "audio");
  const duration = Number(parsed.data.format.duration ?? "0");
  return {
    probe: {
      durationSeconds: Number.isFinite(duration) ? duration : 0,
      formatName: parsed.data.format.format_name ?? "",
      video:
        video?.width && video.height
          ? {
              codec: video.codec_name ?? "",
              width: video.width,
              height: video.height,
              pixelFormat: video.pix_fmt ?? "",
              fps: parseFrameRate(video.r_frame_rate),
              avgFps: parseFrameRate(video.avg_frame_rate),
              durationSeconds: parseDuration(video.duration),
              timeBase: video.time_base,
              startTimeSeconds:
                video.start_time !== undefined &&
                Number.isFinite(Number(video.start_time))
                  ? Number(video.start_time)
                  : undefined,
              hasBFrames: video.has_b_frames,
            }
          : null,
      audio: audio
        ? {
            codec: audio.codec_name ?? "",
            sampleRate: Number(audio.sample_rate ?? "0"),
            channels: audio.channels ?? 0,
            durationSeconds: parseDuration(audio.duration),
          }
        : null,
    },
  };
}

/**
 * Probe bytes that are not on disk yet, without taking an encode slot: a
 * probe is cheap and must never queue behind two long encodes.
 */
export async function probeMediaBytes(
  bytes: Buffer,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<Awaited<ReturnType<typeof probeMedia>>> {
  const dir = await mkdtemp(path.join(tmpdir(), "vibe-ffprobe-"));
  try {
    const file = path.join(dir, "input.media");
    await writeFile(file, bytes);
    return await probeMedia(file, logger, signal);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch((error: Error) => {
      logger.warn("[ffmpeg] Temp folder not removed", {
        error: parseError(error).message,
      });
    });
  }
}

/**
 * Read the actual audio timeline. Browser WebM recordings can omit container
 * duration, and uploaded files can declare a duration shorter than the audio.
 * Demux only supported local media, and decode just the first audio stream.
 */
export async function scanAudioDuration(
  file: File,
  signal: AbortSignal,
  logger: EndpointLogger,
): Promise<number | null> {
  return withEncodeSlot(
    async () => {
      const dir = await mkdtemp(path.join(tmpdir(), "vibe-stt-duration-"));
      try {
        const input = path.join(dir, "input.media");
        const bytes = new Uint8Array(await file.arrayBuffer());
        await writeFile(input, bytes);
        const run = await runBinary(
          "ffmpeg",
          [
            "-v",
            "error",
            "-nostdin",
            // No -xerror: one bad frame (joined files, a tag or junk at the
            // end) must not refuse a playable recording. ffmpeg itself fails
            // when most frames do not decode.
            "-progress",
            "pipe:1",
            "-nostats",
            "-protocol_whitelist",
            "file",
            "-format_whitelist",
            "aac,aiff,amr,ape,asf,flac,matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,mp3,ogg,wav",
            "-threads",
            String(FFMPEG_THREADS),
            "-i",
            input,
            "-map",
            "0:a:0",
            "-f",
            "null",
            "-",
          ],
          undefined,
          signal,
        );
        if (!run.ok) {
          if (!signal.aborted) {
            const containerEvidence = describeAudioContainer(bytes);
            // Strip per-run temp directory and ffmpeg heap pointers so identical
            // demux failures group together instead of opening a singleton row.
            const detail = run.stderrTail
              .replaceAll(dir, "<tmp>")
              .replace(/\b0x[0-9a-f]{6,}\b/gi, "<ptr>");
            logger.warn("[STT] Could not measure audio duration", {
              reason: run.reason,
              detail,
              mimeType: file.type || null,
              sizeBytes: bytes.length,
              container: containerEvidence.container,
              mp4Brand: containerEvidence.mp4Brand,
              mp4Boxes: containerEvidence.mp4Boxes,
              mp4Truncated: containerEvidence.mp4Truncated,
              ...readAudioSignature(bytes),
            });
          }
          return null;
        }
        const time = [...run.stdout.matchAll(/^out_time_us=(\d+)$/gm)].at(
          -1,
        )?.[1];
        const seconds = Number(time) / 1_000_000;
        return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
      } catch (error) {
        logger.error("[STT] Failed to read uploaded audio", parseError(error));
        return null;
      } finally {
        await rm(dir, { recursive: true, force: true }).catch(
          (error: Error) => {
            logger.warn("[ffmpeg] Temp folder not removed", {
              error: parseError(error).message,
            });
          },
        );
      }
    },
    { signal, cancelled: () => null },
  );
}

/** Single-image containers ffprobe reports as a one-frame "video" stream. */
const STILL_IMAGE_FORMAT = /(?:^|,)(?:image2|[a-z0-9]+_pipe)(?:,|$)/;

/**
 * True when the probed file is a still picture (PNG, JPEG, WebP, ...), not a
 * clip: ffprobe lists it with a video stream of zero length, and ffmpeg
 * turns it into an MP4 with no frames at all.
 */
export function isStillImageProbe(probe: MediaProbe): boolean {
  return STILL_IMAGE_FORMAT.test(probe.formatName);
}

/**
 * Video keyframe presentation timestamps (in seconds, sorted ascending) read
 * from container packet headers without decoding frames.
 */
export async function probeKeyframeTimes(
  filePath: string,
  logger: EndpointLogger,
): Promise<
  | { keyframesSeconds: number[] }
  | { keyframesSeconds: null; failure: FfmpegRunResult }
> {
  const run = await runBinary(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "packet=pts_time,flags",
      "-of",
      "csv=p=0",
      filePath,
    ],
    FFPROBE_TIMEOUT_MS,
  );
  if (!run.ok) {
    logger.warn("[ffmpeg] ffprobe could not read keyframe packet headers", {
      reason: run.reason,
      exitCode: run.exitCode,
    });
    return { keyframesSeconds: null, failure: run };
  }
  const keyframesSeconds: number[] = [];
  for (const rawLine of run.stdout.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    const [ptsRaw, flagsRaw] = line.split(",");
    if (!flagsRaw || !flagsRaw.includes("K")) {
      continue;
    }
    const pts = Number(ptsRaw);
    if (Number.isFinite(pts)) {
      keyframesSeconds.push(pts);
    }
  }
  keyframesSeconds.sort((a, b) => a - b);
  return { keyframesSeconds };
}

// ─── Job workspace ───────────────────────────────────────────────────────────

export interface FfmpegWorkspace {
  dir: string;
  /** Write input bytes to `<dir>/<name>` and return the full path. */
  writeInput: (name: string, bytes: Buffer) => Promise<string>;
  /** Full path for a file in the workspace. */
  file: (name: string) => string;
  /** Progress uses stdout for FFmpeg's counters. Use it with file outputs. */
  ffmpeg: (
    args: readonly string[],
    progressOptions?: FfmpegProgressOptions,
  ) => Promise<FfmpegRunResult>;
  readOutput: (name: string) => Promise<Buffer>;
}

/**
 * Run `job` in a fresh temp folder holding one encode slot; the folder is
 * removed afterwards whatever happens.
 */
export function withFfmpegWorkspace<T>(
  logger: EndpointLogger,
  job: (workspace: FfmpegWorkspace) => Promise<T>,
  cancellation?: EncodeCancellation<T>,
): Promise<T> {
  return withEncodeSlot(async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "vibe-ffmpeg-"));
    const workspace: FfmpegWorkspace = {
      dir,
      file: (name) => path.join(dir, name),
      writeInput: async (name, bytes) => {
        const target = path.join(dir, name);
        await writeFile(target, bytes);
        return target;
      },
      ffmpeg: (args, progressOptions) =>
        runBinary(
          "ffmpeg",
          [
            "-hide_banner",
            "-nostdin",
            "-y",
            ...(progressOptions ? ["-nostats", "-progress", "pipe:1"] : []),
            "-threads",
            String(FFMPEG_THREADS),
            ...args,
          ],
          FFMPEG_JOB_TIMEOUT_MS,
          cancellation?.signal,
          progressOptions,
        ),
      readOutput: (name) => readFile(path.join(dir, name)),
    };
    try {
      return await job(workspace);
    } finally {
      await rm(dir, { recursive: true, force: true }).catch((error: Error) => {
        logger.warn("[ffmpeg] Temp folder not removed", {
          error: parseError(error).message,
        });
      });
    }
  }, cancellation);
}

/**
 * Transcode an audio file to 16 kHz mono PCM WAV for STT providers (such as
 * NanoGPT Qwen3 ASR) that only accept MP3, WAV, FLAC, or OGG and reject
 * browser WebM and Safari M4A/AAC recordings.
 */
export async function transcodeAudioToWav(
  file: File,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<File | null> {
  return transcodeSttAudio(file, "wav", logger, signal);
}

/** Re-encode speech that is too large to send as it is. */
export async function compactAudioForStt(
  file: File,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<File | null> {
  return transcodeSttAudio(file, "mp3", logger, signal);
}

async function transcodeSttAudio(
  file: File,
  format: "wav" | "mp3",
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<File | null> {
  return withFfmpegWorkspace<File | null>(
    logger,
    async (ws) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const input = await ws.writeInput("input.media", Buffer.from(bytes));
      const outputName = `output.${format}`;
      const output = ws.file(outputName);
      const run = await ws.ffmpeg([
        "-v",
        "error",
        "-protocol_whitelist",
        "file",
        "-format_whitelist",
        "aac,aiff,amr,ape,asf,flac,matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,mp3,ogg,wav",
        "-i",
        input,
        "-map",
        "0:a:0",
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        ...(format === "wav"
          ? ["-c:a", "pcm_s16le"]
          : ["-c:a", "libmp3lame", "-b:a", "32k"]),
        output,
      ]);
      if (signal?.aborted) {
        return null;
      }
      if (!run.ok) {
        const containerEvidence = describeAudioContainer(bytes);
        const detail = run.stderrTail
          .replaceAll(ws.dir, "<tmp>")
          .replace(/\b0x[0-9a-f]{6,}\b/gi, "<ptr>");
        logger.warn("[STT] Could not transcode audio", {
          reason: run.reason,
          format,
          detail,
          mimeType: file.type || null,
          sizeBytes: bytes.length,
          container: containerEvidence.container,
          mp4Brand: containerEvidence.mp4Brand,
        });
        return null;
      }
      const outputBytes = await ws.readOutput(outputName);
      return new File([new Uint8Array(outputBytes)], `audio.${format}`, {
        type: format === "wav" ? "audio/wav" : "audio/mpeg",
      });
    },
    { signal, cancelled: () => null },
  );
}
