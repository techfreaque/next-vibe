/**
 * Join planning: stream copy only when every clip matches; anything else
 * re-encodes to the first clip's frame with silence for silent clips.
 */

import { describe, expect, it } from "bun:test";

import type { MediaProbe } from "../shared/ffmpeg";
import {
  buildConcatList,
  buildReencodeArgs,
  type ConcatClipProbe,
  planVideoConcat,
} from "./plan";

function clip(
  file: string,
  overrides: {
    video?: Partial<NonNullable<MediaProbe["video"]>>;
    audio?: MediaProbe["audio"];
    formatName?: string;
    durationSeconds?: number;
  } = {},
): ConcatClipProbe {
  return {
    file,
    probe: {
      durationSeconds: overrides.durationSeconds ?? 4,
      formatName: overrides.formatName ?? "mov,mp4,m4a,3gp,3g2,mj2",
      video: {
        codec: "h264",
        width: 1280,
        height: 720,
        pixelFormat: "yuv420p",
        fps: 24,
        ...overrides.video,
      },
      audio:
        overrides.audio === undefined
          ? { codec: "aac", sampleRate: 48000, channels: 2 }
          : overrides.audio,
    },
  };
}

describe("planVideoConcat", () => {
  it("stream-copies clips with identical codecs, frame and audio", () => {
    expect(planVideoConcat([clip("a"), clip("b"), clip("c")])).toEqual({
      mode: "copy",
    });
  });

  it("re-encodes when the resolution differs, at the first clip's frame", () => {
    const plan = planVideoConcat([
      clip("a"),
      clip("b", { video: { width: 1920, height: 1080 } }),
    ]);
    expect(plan).toMatchObject({
      mode: "reencode",
      width: 1280,
      height: 720,
      fps: 24,
      withAudio: true,
      reason: "clip 2 resolution differs",
    });
  });

  it("re-encodes when the codec, frame rate or audio layout differs", () => {
    expect(
      planVideoConcat([clip("a"), clip("b", { video: { codec: "hevc" } })]).mode,
    ).toBe("reencode");
    expect(planVideoConcat([clip("a"), clip("b", { video: { fps: 30 } })]).mode).toBe(
      "reencode",
    );
    expect(planVideoConcat([clip("a"), clip("b", { audio: null })]).mode).toBe("reencode");
    expect(planVideoConcat([clip("a"), clip("b", { formatName: "matroska,webm" })]).mode).toBe(
      "reencode",
    );
  });

  it("scales an oversized first clip down to 1920 px with even sides", () => {
    const plan = planVideoConcat([
      clip("a", { video: { width: 3841, height: 2161 } }),
      clip("b"),
    ]);
    expect(plan).toMatchObject({ mode: "reencode", width: 1920, height: 1080 });
  });
});

describe("buildReencodeArgs", () => {
  it("fills a silent clip with silence of its own length", () => {
    const clips = [clip("/w/a.mp4"), clip("/w/b.mp4", { audio: null, durationSeconds: 2.5 })];
    const plan = planVideoConcat(clips);
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4");
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain("aevalsrc=0:c=stereo:s=48000:d=2.500");
    expect(graph).toContain("[v0][a0][v1][a1]concat=n=2:v=1:a=1[vout][aout]");
    expect(args).toContain("libx264");
    expect(args).toContain("aac");
    expect(args.at(-1)).toBe("/w/out.mp4");
  });

  it("joins picture only when no clip has sound", () => {
    const clips = [
      clip("/w/a.mp4", { audio: null }),
      clip("/w/b.mp4", { audio: null, video: { width: 640, height: 360 } }),
    ];
    const plan = planVideoConcat(clips);
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4");
    expect(args.join(" ")).toContain("concat=n=2:v=1:a=0[vout]");
    expect(args).not.toContain("aac");
  });
});

describe("buildConcatList", () => {
  it("quotes paths for the concat demuxer", () => {
    expect(buildConcatList(["/tmp/a.mp4", "/tmp/it's.mp4"])).toBe(
      "file '/tmp/a.mp4'\nfile '/tmp/it'\\''s.mp4'",
    );
  });
});
