import { describe, expect, it, spyOn } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import * as ffmpeg from "../shared/ffmpeg";
import type { FfmpegWorkspace, MediaProbe } from "../shared/ffmpeg";
import {
  chooseKeptFrames,
  compactVideoForVision,
  DESCRIBE_VIDEO_MAX_DECODED_RGB_BYTES,
  DESCRIBE_VIDEO_MAX_DIMENSION,
  DESCRIBE_VIDEO_MAX_RAW_BYTES,
  estimateDecodedVideoRgbBytes,
  isVideoTooShortForModel,
  keyframesCoverRate,
  planVideoCompaction,
  QWEN_VIDEO_MIN_DURATION_SECONDS,
} from "./compact-video";

const logger = createEndpointLogger(false, defaultLocale);

function makeProbe(overrides: Partial<MediaProbe> = {}): MediaProbe {
  return {
    durationSeconds: 30,
    formatName: "mov,mp4,m4a,3gp,3g2,mj2",
    video: {
      codec: "h264",
      width: 640,
      height: 360,
      pixelFormat: "yuv420p",
      fps: 24,
      avgFps: 24,
      durationSeconds: 30,
    },
    audio: null,
    ...overrides,
  };
}

describe("keyframesCoverRate", () => {
  it("decodes keyframes only when they are as dense as the kept frames", () => {
    const everySecond = [0, 1.001, 2.002, 3.003];
    expect(keyframesCoverRate(everySecond, 4, 1)).toBe(true);
    expect(keyframesCoverRate(everySecond, 4, 2)).toBe(false);
    // A long tail without a keyframe would lose the end of the video.
    expect(keyframesCoverRate(everySecond, 9, 1)).toBe(false);
    // A stream may start later than zero.
    expect(keyframesCoverRate([1.4, 2.4], 2, 1)).toBe(true);
    expect(keyframesCoverRate([], 4, 1)).toBe(false);
  });
});

describe("chooseKeptFrames", () => {
  const everySecond = Array.from({ length: 420 }, (_, index) => index);

  it("keeps one keyframe a second of a clip already below the full rate", () => {
    expect(chooseKeptFrames(everySecond, 420, 1.4)).toEqual({
      fps: 1,
      keyframesOnly: true,
    });
  });

  it("leaves a short clip at the full rate and decodes it", () => {
    expect(chooseKeptFrames(everySecond, 420, 2)).toEqual({
      fps: 2,
      keyframesOnly: false,
    });
  });

  it("keeps the rate when keyframes are too far apart", () => {
    expect(chooseKeptFrames([0, 8, 16], 20, 1.4)).toEqual({
      fps: 1.4,
      keyframesOnly: false,
    });
  });
});

describe("planVideoCompaction", () => {
  it("skips compaction for small clips within both byte and decoded RGB budgets", () => {
    const probe = makeProbe({
      durationSeconds: 10,
      video: {
        codec: "h264",
        width: 640,
        height: 360,
        pixelFormat: "yuv420p",
        fps: 24,
        avgFps: 24,
        durationSeconds: 10,
      },
    });
    const plan = planVideoCompaction(2 * 1024 * 1024, probe);
    expect(plan.shouldCompact).toBe(false);
    expect(plan.estimatedDecodedRgbBytes).toBeLessThan(
      DESCRIBE_VIDEO_MAX_DECODED_RGB_BYTES,
    );
  });

  it("compacts videos whose decoded RGB payload exceeds upstream SMG_VIDEO_MAX_DECODED_BYTES (prod 6XvCqkLFlG6AD5jn)", () => {
    // 1920x1080 @ 30fps for 37.5s ≈ 6.99 GB decoded RGB (> 1 GB upstream limit).
    const probe = makeProbe({
      durationSeconds: 37.5,
      video: {
        codec: "h264",
        width: 1920,
        height: 1080,
        pixelFormat: "yuv420p",
        fps: 30,
        avgFps: 30,
        durationSeconds: 37.5,
      },
    });
    expect(estimateDecodedVideoRgbBytes(probe)).toBeGreaterThan(
      6_000_000_000,
    );
    const plan = planVideoCompaction(6 * 1024 * 1024, probe);
    expect(plan.shouldCompact).toBe(true);
    if (plan.shouldCompact) {
      expect(plan.reason).toBe("decoded-rgb-limit");
      expect(plan.maxDimension).toBe(DESCRIBE_VIDEO_MAX_DIMENSION);
      expect(plan.targetFps).toBe(2);
    }
  });

  it("lowers target fps below 2 for very long videos so decoded RGB stays inside budget", () => {
    const probe = makeProbe({
      durationSeconds: 600,
      video: {
        codec: "h264",
        width: 1280,
        height: 720,
        pixelFormat: "yuv420p",
        fps: 30,
        avgFps: 30,
        durationSeconds: 600,
      },
    });
    const plan = planVideoCompaction(20 * 1024 * 1024, probe);
    expect(plan.shouldCompact).toBe(true);
    if (plan.shouldCompact) {
      expect(plan.targetFps).toBeLessThan(2);
      expect(plan.targetFps).toBeGreaterThanOrEqual(0.5);
    }
  });

  it("compacts videos that exceed the raw payload byte limit (HTTP 413 guard)", () => {
    const plan = planVideoCompaction(DESCRIBE_VIDEO_MAX_RAW_BYTES + 1, null);
    expect(plan.shouldCompact).toBe(true);
    if (plan.shouldCompact) {
      expect(plan.reason).toBe("payload-size-limit");
      expect(plan.targetFps).toBe(2);
    }
  });

  it("normalizes non-MP4/WebM containers (e.g. QuickTime .mov) to H.264 MP4 even below 1 MiB", () => {
    const probe = makeProbe({ durationSeconds: 5 });
    const plan = planVideoCompaction(500 * 1024, probe, "video/quicktime");
    expect(plan.shouldCompact).toBe(true);
    if (plan.shouldCompact) {
      expect(plan.reason).toBe("container-compatibility");
    }
    const mp4Plan = planVideoCompaction(500 * 1024, probe, "video/mp4");
    expect(mp4Plan.shouldCompact).toBe(false);
  });
});

function ffmpegBytes(args: string[], name: string): Buffer {
  const dir = mkdtempSync(path.join(tmpdir(), "compact-video-test-"));
  try {
    const output = path.join(dir, name);
    const run = spawnSync("ffmpeg", ["-v", "error", "-y", ...args, output]);
    expect(run.status).toBe(0);
    return readFileSync(output);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("compactVideoForVision", () => {
  it("skips local video preparation when the calling turn has already stopped", async () => {
    const controller = new AbortController();
    controller.abort();
    const bytes = Buffer.from("unused");
    const probe = spyOn(ffmpeg, "probeMediaBytes");
    try {
      const result = await compactVideoForVision(
        bytes,
        "video/mp4",
        logger,
        controller.signal,
      );
      expect(probe).not.toHaveBeenCalled();
      expect(result.bytes).toBe(bytes);
      expect(result.unplayable).toBeUndefined();
    } finally {
      probe.mockRestore();
    }
  });

  it("returns a small playable clip untouched without re-encoding", async () => {
    const clip = ffmpegBytes(
      ["-f", "lavfi", "-i", "testsrc=size=64x64:rate=5", "-t", "1"],
      "clip.mp4",
    );
    const result = await compactVideoForVision(clip, "video/mp4", logger);
    expect(result.compacted).toBe(false);
    expect(result.bytes).toBe(clip);
    expect(result.mimeType).toBe("video/mp4");
    expect(result.transcodeMs).toBe(0);
    expect(result.unplayable).toBeUndefined();
    expect(result.durationSeconds).toBeCloseTo(1, 1);
  });

  it("identifies clips shorter than Qwen's 2s minimum for direct video calls (prod oOrAS5MAg8cAgKw2)", () => {
    const qwen = { providerModel: "qwen/qwen3.8-flash" };
    const gemini = { providerModel: "google/gemini-3.0-flash" };
    expect(isVideoTooShortForModel(qwen, 0.8)).toBe(true);
    expect(
      isVideoTooShortForModel(qwen, QWEN_VIDEO_MIN_DURATION_SECONDS - 0.01),
    ).toBe(true);
    expect(
      isVideoTooShortForModel(qwen, QWEN_VIDEO_MIN_DURATION_SECONDS),
    ).toBe(false);
    expect(isVideoTooShortForModel(gemini, 0.8)).toBe(false);
    expect(isVideoTooShortForModel(qwen, undefined)).toBe(false);
    expect(isVideoTooShortForModel(qwen, 0)).toBe(false);
  });

  it("does not reserve an encode slot for a larger clip within both inline budgets", async () => {
    const clip = ffmpegBytes(
      ["-f", "lavfi", "-i", "testsrc=size=64x64:rate=5", "-t", "1"],
      "clip.mp4",
    );
    const paddedClip = Buffer.concat([clip, Buffer.alloc(1024 * 1024)]);
    const workspace = spyOn(ffmpeg, "withFfmpegWorkspace");
    try {
      const result = await compactVideoForVision(paddedClip, "video/mp4", logger);
      expect(workspace).not.toHaveBeenCalled();
      expect(result.bytes).toBe(paddedClip);
      expect(result.compacted).toBe(false);
      expect(result.unplayable).toBeUndefined();
    } finally {
      workspace.mockRestore();
    }
  });

  it("compacts a highly compressed clip when its decoded size is too large", async () => {
    const clip = ffmpegBytes(
      ["-f", "lavfi", "-i", "color=black:size=1920x1080:rate=30", "-t", "4", "-preset", "ultrafast"],
      "compressible.mp4",
    );
    expect(clip.byteLength).toBeLessThan(1024 * 1024);
    const phases: string[] = [];
    const result = await compactVideoForVision(clip, "video/mp4", logger, undefined, (phase) => phases.push(phase));
    expect(result.compacted).toBe(true);
    expect(result.inlineLimitExceeded).toBeUndefined();
    expect(result.workspaceWaitMs).toBeGreaterThanOrEqual(0);
    expect(phases.slice(0, 3)).toEqual(["video-probe", "video-encode-queued", "video-encode"]);
    expect(phases.slice(3).filter((phase) => phase === "video-encode").length).toBeGreaterThan(0);
  });

  it("keeps every kept frame when frames nobody refers to are not decoded (prod jU6Xpkw7yUs0VrAX)", async () => {
    const encoded = async (rate: number) => {
      const clip = ffmpegBytes(
        [
          "-f", "lavfi", "-i", `testsrc=size=320x240:rate=${String(rate)}`, "-t", "6",
          "-c:v", "libx264", "-bf", "3", "-pix_fmt", "yuv420p",
        ],
        "b-frames.mov",
      );
      const originalWorkspace = ffmpeg.withFfmpegWorkspace;
      const commands: string[][] = [];
      const workspaceMock = spyOn(ffmpeg, "withFfmpegWorkspace").mockImplementation(
        (jobLogger, job, cancellation) =>
          originalWorkspace(jobLogger, (workspace) =>
            job({
              ...workspace,
              ffmpeg: (args, progress) => {
                commands.push([...args]);
                return workspace.ffmpeg(args, progress);
              },
            }), cancellation),
      );
      try {
        const result = await compactVideoForVision(clip, "video/quicktime", logger);
        const { probe } = await ffmpeg.probeMediaBytes(result.bytes, logger);
        return { skips: commands[0]?.includes("noref"), probe };
      } finally {
        workspaceMock.mockRestore();
      }
    };
    const fast = await encoded(30);
    expect(fast.skips).toBe(true);
    expect(fast.probe?.video?.avgFps).toBeCloseTo(2, 1);
    expect(fast.probe?.video?.durationSeconds).toBeCloseTo(6, 0);
    // A slow screen recording has no frames to spare.
    expect((await encoded(5)).skips).toBe(false);
  });

  it.each(["during-encode", "after-encode"])("flags an output that exceeded the inline budget %s", async (stage) => {
    // Its own clip per stage: a video that never fits is encoded only once.
    const rate = stage === "during-encode" ? 5 : 6;
    const clip = ffmpegBytes(
      ["-f", "lavfi", "-i", `testsrc=size=64x64:rate=${String(rate)}`, "-t", "1"],
      "clip.mov",
    );
    const oversizedOutput = Buffer.alloc(DESCRIBE_VIDEO_MAX_RAW_BYTES + 1);
    let readOutput = false;
    const originalWorkspace = ffmpeg.withFfmpegWorkspace;
    const workspaceMock = spyOn(ffmpeg, "withFfmpegWorkspace").mockImplementation(
      function <T>(
        jobLogger: EndpointLogger,
        job: (workspace: FfmpegWorkspace) => Promise<T>,
      ): Promise<T> {
        return originalWorkspace(jobLogger, (workspace) =>
          job({
            ...workspace,
            ffmpeg: async (args) => {
              expect(args[args.indexOf("-vf") + 1]).toMatch(/^fps=[^,]+,scale=/);
              return stage === "during-encode"
                ? { ok: false, reason: "output-limit", exitCode: 255, stderrTail: "", outputBytes: oversizedOutput.length }
                : { ok: true, stdout: "" };
            },
            readOutput: async () => {
              readOutput = true;
              return oversizedOutput;
            },
          }),
        );
      },
    );
    try {
      const result = await compactVideoForVision(clip, "video/quicktime", logger);
      expect(result.inlineLimitExceeded).toBe(true);
      expect(readOutput).toBe(stage === "after-encode");
    } finally {
      workspaceMock.mockRestore();
    }
  });

  it("flags bytes ffprobe cannot read as undecodable", async () => {
    const tiny = Buffer.from("not-even-a-real-mp4");
    const result = await compactVideoForVision(tiny, "video/mp4", logger);
    expect(result.compacted).toBe(false);
    expect(result.bytes).toBe(tiny);
    expect(result.unplayable).toBe("undecodable");
  });

  it("flags a still image sent as a video", async () => {
    const still = ffmpegBytes(
      ["-f", "lavfi", "-i", "testsrc=size=64x64:rate=1", "-frames:v", "1"],
      "still.webp",
    );
    const result = await compactVideoForVision(still, "video/mp4", logger);
    expect(result.unplayable).toBe("still-image");
  });

  it("flags an audio-only file as having no video stream", async () => {
    const audio = ffmpegBytes(
      ["-f", "lavfi", "-i", "sine=frequency=440:duration=1"],
      "tone.m4a",
    );
    const result = await compactVideoForVision(audio, "video/mp4", logger);
    expect(result.unplayable).toBe("no-video-stream");
  });
});

describe("Describe Video encoder cancellation", () => {
  it("stops the actual encoder when its written output crosses the inline budget", async () => {
    const result = await ffmpeg.withFfmpegWorkspace(logger, (workspace) =>
      workspace.ffmpeg([
        "-f", "lavfi", "-i", "testsrc=size=320x240:rate=30", "-t", "8",
        "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "ultrafast",
        workspace.file("capture.mp4"),
      ], { outputByteLimit: 4096 }),
    );
    expect(result).toMatchObject({ ok: false, reason: "output-limit" });
  });

  it("removes a stopped job from the queue while both encoders are still busy", async () => {
    const release = Promise.withResolvers<void>();
    const busy = Array.from({ length: ffmpeg.FFMPEG_MAX_PARALLEL }, () =>
      ffmpeg.withFfmpegWorkspace(logger, async () => release.promise),
    );
    const controller = new AbortController();
    const stopped = ffmpeg.withFfmpegWorkspace(
      logger,
      async () => "started",
      { signal: controller.signal, cancelled: () => "cancelled" },
    );
    const next = ffmpeg.withFfmpegWorkspace(logger, async () => "next");
    try {
      controller.abort();
      const disposition = await Promise.race([
        stopped,
        Bun.sleep(250).then(() => "still queued"),
      ]);
      expect(disposition).toBe("cancelled");
    } finally {
      release.resolve();
      await Promise.all([...busy, stopped, next]);
    }
    expect(await next).toBe("next");
  });

  it("holds the server limit for all users and lets a second user past six queued videos", async () => {
    let running = 0;
    let peak = 0;
    const started: string[] = [];
    const startedA = Promise.withResolvers<void>();
    const startedB = Promise.withResolvers<void>();
    const releaseFirst = Promise.withResolvers<void>();
    const releaseSecond = Promise.withResolvers<void>();
    const encode = (
      name: string,
      signal: AbortSignal,
      held?: Promise<void>,
    ): Promise<void> =>
      ffmpeg.withFfmpegWorkspace(
        logger,
        async () => {
          started.push(name);
          running++;
          peak = Math.max(peak, running);
          if (started.length === ffmpeg.FFMPEG_MAX_PARALLEL) {
            startedA.resolve();
          }
          if (name === "b") {
            startedB.resolve();
          }
          await held;
          running--;
        },
        { signal, cancelled: () => undefined },
      );
    const first = new AbortController().signal;
    const second = new AbortController().signal;
    const initial = [
      encode("a0", first, releaseFirst.promise),
      encode("a1", first, releaseSecond.promise),
    ];
    await startedA.promise;
    const queued = Array.from({ length: 4 }, (_, i) =>
      encode(`a${String(i + 2)}`, first),
    );
    const other = encode("b", second);
    try {
      releaseFirst.resolve();
      await startedB.promise;
      expect(started[2]).toBe("b");
    } finally {
      releaseSecond.resolve();
      await Promise.all([...initial, ...queued, other]);
    }
    expect(peak).toBe(ffmpeg.FFMPEG_MAX_PARALLEL);
  });

  it("stops a running ffmpeg child and cleans up its workspace", async () => {
    const controller = new AbortController();
    const started = Promise.withResolvers<string>();
    const finished = ffmpeg.withFfmpegWorkspace<ffmpeg.FfmpegRunResult>(
      logger,
      async (workspace) => {
        const run = workspace.ffmpeg([
          "-re", "-f", "lavfi", "-i", "testsrc=size=64x64:rate=5",
          "-t", "1", "-f", "null", "-",
        ]);
        started.resolve(workspace.dir);
        return run;
      },
      {
        signal: controller.signal,
        cancelled: () => ({
          ok: false,
          reason: "cancelled",
          exitCode: null,
          stderrTail: "",
        }),
      },
    );
    const directory = await started.promise;
    controller.abort();
    expect(await finished).toMatchObject({ ok: false, reason: "cancelled" });
    expect(existsSync(directory)).toBe(false);
  });
});
