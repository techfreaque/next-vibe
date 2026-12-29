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
  const durationSeconds = overrides.durationSeconds ?? 4;
  const fps = overrides.video?.fps ?? 24;
  return {
    file,
    probe: {
      durationSeconds,
      formatName: overrides.formatName ?? "mov,mp4,m4a,3gp,3g2,mj2",
      video: {
        codec: "h264",
        width: 1280,
        height: 720,
        pixelFormat: "yuv420p",
        fps,
        avgFps: overrides.video?.avgFps ?? fps,
        durationSeconds,
        ...overrides.video,
      },
      audio:
        overrides.audio === undefined
          ? { codec: "aac", sampleRate: 48000, channels: 2, durationSeconds }
          : overrides.audio,
    },
  };
}

describe("planVideoConcat", () => {
  it("stream-copies clips with identical codecs, frame and audio including 10 fps compact CFR clips", () => {
    expect(planVideoConcat([clip("a"), clip("b"), clip("c")])).toEqual({
      mode: "copy",
    });
    expect(
      planVideoConcat([
        clip("s1", { video: { fps: 10, avgFps: 10 } }),
        clip("s2", { video: { fps: 10, avgFps: 10 } }),
      ]),
    ).toEqual({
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
      planVideoConcat([clip("a"), clip("b", { video: { codec: "hevc" } })])
        .mode,
    ).toBe("reencode");
    expect(
      planVideoConcat([clip("a"), clip("b", { video: { fps: 30 } })]).mode,
    ).toBe("reencode");
    expect(planVideoConcat([clip("a"), clip("b", { audio: null })]).mode).toBe(
      "reencode",
    );
    expect(
      planVideoConcat([clip("a"), clip("b", { formatName: "matroska,webm" })])
        .mode,
    ).toBe("reencode");
    expect(
      planVideoConcat([
        clip("a", { video: { timeBase: "1/12288" } }),
        clip("b", { video: { timeBase: "1/24000" } }),
      ]),
    ).toMatchObject({ mode: "reencode", reason: "clip 2 timebase differs" });
    expect(
      planVideoConcat([
        clip("a", { video: { startTimeSeconds: 0.12 } }),
        clip("b"),
      ]),
    ).toMatchObject({ mode: "reencode", reason: "clip 1 has non-zero start time" });
  });

  it("scales an oversized first clip down to 1920 px with even sides", () => {
    const plan = planVideoConcat([
      clip("a", { video: { width: 3841, height: 2161 } }),
      clip("b"),
    ]);
    expect(plan).toMatchObject({ mode: "reencode", width: 1920, height: 1080 });
  });

  it("refuses stream copy and normalizes <5 fps and VFR clips to CFR", () => {
    const lowFps = planVideoConcat([
      clip("a", { video: { fps: 1, avgFps: 1 } }),
      clip("b", { video: { fps: 1, avgFps: 1 } }),
    ]);
    expect(lowFps).toMatchObject({ mode: "reencode", fps: 30 });

    const singleLowFps = planVideoConcat(
      [clip("a", { video: { fps: 1, avgFps: 1 } })],
      true,
    );
    expect(singleLowFps).toMatchObject({ mode: "reencode", fps: 30 });

    const vfr = planVideoConcat([
      clip("a", { video: { fps: 30, avgFps: 14 } }),
      clip("b", { video: { fps: 30, avgFps: 14 } }),
    ]);
    expect(vfr).toMatchObject({ mode: "reencode", fps: 30 });

    const inflatedRfps = planVideoConcat(
      [clip("a", { video: { fps: 1000, avgFps: 25 } })],
      true,
    );
    expect(inflatedRfps).toMatchObject({ mode: "reencode", fps: 25 });
  });

  it("caps fps at 10 for compact quality and respects explicit fps overrides", () => {
    const compactFrom25 = planVideoConcat(
      [clip("a", { video: { fps: 25, avgFps: 25 } })],
      { quality: "compact" },
    );
    expect(compactFrom25).toMatchObject({ mode: "reencode", fps: 10 });

    const explicitFps = planVideoConcat(
      [clip("a", { video: { fps: 25, avgFps: 25 } })],
      { quality: "compact", fps: 12 },
    );
    expect(explicitFps).toMatchObject({ mode: "reencode", fps: 12 });
  });

  it("forces re-encode for transitions on 2+ clips while keeping copy for none", () => {
    expect(
      planVideoConcat([clip("a"), clip("b")], {
        transition: "none",
        transitionDuration: 1,
      }),
    ).toEqual({ mode: "copy" });

    expect(
      planVideoConcat([clip("a"), clip("b")], {
        transition: "crossfade",
      }),
    ).toMatchObject({
      mode: "reencode",
      transition: "crossfade",
      transitionDuration: 0.5,
      reason: "transition requested (crossfade)",
    });

    expect(
      planVideoConcat([clip("a"), clip("b")], {
        transition: "fadeToBlack",
        transitionDuration: 1.25,
      }),
    ).toMatchObject({
      mode: "reencode",
      transition: "fadeToBlack",
      transitionDuration: 1.25,
      reason: "transition requested (fadeToBlack)",
    });

    expect(
      planVideoConcat([clip("a")], {
        reencode: true,
        transition: "crossfade",
      }),
    ).toMatchObject({
      mode: "reencode",
      transition: "none",
    });
  });
});

describe("buildReencodeArgs", () => {
  it("fills a silent clip with silence and enforces CFR, timebase, GOP, qpmin and 48k stereo", () => {
    const clips = [
      clip("/w/a.mp4"),
      clip("/w/b.mp4", { audio: null, durationSeconds: 2.5 }),
    ];
    const plan = planVideoConcat(clips);
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4");
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain("fps=24,settb=1/24000,format=yuv420p[v0]");
    expect(graph).toContain("aresample=48000:async=1:first_pts=0");
    expect(graph).toContain("aevalsrc=0:c=stereo:s=48000:d=2.500");
    expect(graph).toContain("[v0][a0][v1][a1]concat=n=2:v=1:a=1[vout][aout]");
    expect(args).toContain("libx264");
    expect(args[args.indexOf("-preset") + 1]).toBe("medium");
    expect(args[args.indexOf("-crf") + 1]).toBe("23");
    expect(args[args.indexOf("-fps_mode") + 1]).toBe("cfr");
    expect(args[args.indexOf("-r") + 1]).toBe("24");
    expect(args[args.indexOf("-video_track_timescale") + 1]).toBe("24000");
    expect(args[args.indexOf("-g") + 1]).toBe("96");
    expect(args[args.indexOf("-keyint_min") + 1]).toBe("24");
    expect(args[args.indexOf("-x264-params") + 1]).toBe("open-gop=0:qpmin=21");
    expect(args[args.indexOf("-c:a") + 1]).toBe("aac");
    expect(args[args.indexOf("-ar") + 1]).toBe("48000");
    expect(args[args.indexOf("-ac") + 1]).toBe("2");
    expect(args[args.indexOf("-b:a") + 1]).toBe("128k");
    expect(args[args.indexOf("-movflags") + 1]).toBe("+faststart");
    expect(args.at(-1)).toBe("/w/out.mp4");
  });

  it("applies stillimage tune, no B-frames, VBV cap and 5s closed GOP for compact quality", () => {
    const clips = [clip("/w/still.mp4", { video: { fps: 25, avgFps: 25 } })];
    const plan = planVideoConcat(clips, { quality: "compact" });
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4", {
      quality: "compact",
    });
    expect(args[args.indexOf("-tune") + 1]).toBe("stillimage");
    expect(args[args.indexOf("-crf") + 1]).toBe("30");
    expect(args[args.indexOf("-maxrate") + 1]).toBe("80k");
    expect(args[args.indexOf("-bufsize") + 1]).toBe("400k");
    expect(args[args.indexOf("-r") + 1]).toBe("10");
    expect(args[args.indexOf("-g") + 1]).toBe("50");
    expect(args[args.indexOf("-keyint_min") + 1]).toBe("50");
    expect(args[args.indexOf("-sc_threshold") + 1]).toBe("0");
    expect(args[args.indexOf("-bf") + 1]).toBe("0");
    expect(args[args.indexOf("-x264-params") + 1]).toBe("open-gop=0:qpmin=28");
    expect(args[args.indexOf("-b:a") + 1]).toBe("128k");
  });

  it("pads a short video track when audio is longer", () => {
    const clips = [
      clip("/w/a.mp4", {
        video: { fps: 1, avgFps: 1, durationSeconds: 5 },
        audio: {
          codec: "aac",
          sampleRate: 44100,
          channels: 1,
          durationSeconds: 5.4,
        },
        durationSeconds: 5.4,
      }),
    ];
    const plan = planVideoConcat(clips, true);
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4");
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain("fps=30,tpad=stop_mode=clone:stop_duration=0.400");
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

  it("builds xfade + acrossfade filtergraph for crossfade and fadeToBlack transitions", () => {
    const clips = [
      clip("/w/a.mp4", { durationSeconds: 2 }),
      clip("/w/b.mp4", {
        audio: null,
        durationSeconds: 1.5,
        video: { width: 640, height: 360, fps: 30, avgFps: 30 },
      }),
      clip("/w/c.mp4", { durationSeconds: 2 }),
    ];
    const plan = planVideoConcat(clips, {
      transition: "fadeToBlack",
      transitionDuration: 0.5,
    });
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4");
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain(
      "[v0][v1]xfade=transition=fadeblack:duration=0.500:offset=1.500[vx0]",
    );
    expect(graph).toContain(
      "[vx0][v2]xfade=transition=fadeblack:duration=0.500:offset=2.500[vout]",
    );
    expect(graph).toContain(
      "[a0][a1]acrossfade=d=0.500:c1=tri:c2=tri[ax0]",
    );
    expect(graph).toContain(
      "[ax0][a2]acrossfade=d=0.500:c1=tri:c2=tri[aout]",
    );
    expect(graph).toContain("aevalsrc=0:c=stereo:s=48000:d=1.500");
    expect(graph).not.toContain("concat=n=");
  });

  it("omits acrossfade when transitioning video-only clips and clamps duration for short middle clips", () => {
    const clips = [
      clip("/w/a.mp4", { audio: null, durationSeconds: 2 }),
      clip("/w/b.mp4", { audio: null, durationSeconds: 1 }),
      clip("/w/c.mp4", { audio: null, durationSeconds: 2 }),
    ];
    const plan = planVideoConcat(clips, {
      transition: "crossfade",
      transitionDuration: 0.8,
    });
    if (plan.mode !== "reencode") {
      expect.unreachable("expected a re-encode");
    }
    const args = buildReencodeArgs(clips, plan, "/w/out.mp4");
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain(
      "[v0][v1]xfade=transition=fade:duration=0.475:offset=1.525[vx0]",
    );
    expect(graph).toContain(
      "[vx0][v2]xfade=transition=fade:duration=0.475:offset=2.050[vout]",
    );
    expect(graph).not.toContain("acrossfade");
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
