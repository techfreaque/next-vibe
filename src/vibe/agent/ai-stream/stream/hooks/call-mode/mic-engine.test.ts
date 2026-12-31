import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CallMicEngine, END_OF_SPEECH_HANGOVER_MS } from "./mic-engine";
import {
  installGlobal,
  playFrames,
  TestContext,
  TestRecorder,
  TestTrack,
} from "./test-microphone";

describe("call microphone lifecycle", () => {
  const restore: Array<() => void> = [];
  const logger = createEndpointLogger(false, "en-US");
  let track: TestTrack;
  let engine: CallMicEngine;
  let at = 0;
  const starts: number[] = [];
  const files: File[] = [];
  const ended: string[] = [];
  const discarded: string[] = [];

  function install(...args: Parameters<typeof installGlobal>): void {
    restore.push(installGlobal(...args));
  }

  function stream() {
    return { getTracks: () => [track], getAudioTracks: () => [track] };
  }

  function frames(rms: number, count: number): void {
    playFrames(rms, count, () => {
      at += 20;
    });
  }

  beforeEach(() => {
    TestContext.instances = [];
    TestRecorder.instances = [];
    starts.length = files.length = ended.length = discarded.length = 0;
    at = 0;
    track = new TestTrack();
    install(globalThis, "AudioContext", { value: TestContext });
    install(globalThis, "MediaRecorder", { value: TestRecorder });
    install(navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve(stream()) },
    });
    install(performance, "now", { value: () => at });
    engine = new CallMicEngine(logger, {
      onSpeechStart: (offset) => {
        starts.push(offset);
      },
      onUtterance: (turn) => {
        files.push(turn.file);
      },
      onDiscard: (reason) => {
        discarded.push(reason);
      },
      onEnded: (reason) => {
        ended.push(reason);
      },
    });
  });

  afterEach(() => {
    engine.stop();
    restore.reverse().forEach((fn) => fn());
    restore.length = 0;
  });

  it("releases a permission grant arriving after cancellation", async () => {
    const pending = Promise.withResolvers<ReturnType<typeof stream>>();
    install(navigator, "mediaDevices", {
      value: { getUserMedia: () => pending.promise },
    });
    const opening = engine.start("vad");
    engine.stop();
    pending.resolve(stream());
    expect(await opening).toMatchObject({ ok: false, errorName: "AbortError" });
    expect(track.readyState).toBe("ended");
    expect(TestContext.instances[0]?.state).toBe("closed");
    expect(TestRecorder.instances).toHaveLength(0);
  });

  it("handles denied permission and unsupported capture without leaving a graph open", async () => {
    install(navigator, "mediaDevices", {
      value: {
        getUserMedia: () =>
          Promise.reject(new DOMException("Denied", "NotAllowedError")),
      },
    });
    expect(await engine.start("vad")).toMatchObject({
      ok: false,
      errorName: "NotAllowedError",
    });
    expect(TestContext.instances[0]?.state).toBe("closed");
    expect(engine.isOpen).toBe(false);
    install(globalThis, "MediaRecorder", { value: undefined });
    expect(await engine.start("ptt")).toMatchObject({
      ok: false,
      errorName: "NotSupportedError",
    });
    expect(TestContext.instances).toHaveLength(1);
  });

  it("tears down an interrupted browser audio context", async () => {
    await engine.start("vad");
    const context = TestContext.instances[0];
    if (context) {
      context.state = "interrupted";
      context.dispatchEvent(new Event("statechange"));
    }
    expect(ended).toEqual(["BackgroundPause"]);
    expect(track.readyState).toBe("ended");
    expect(context?.state).toBe("closed");
  });

  it("seals one speech turn after a pause and rejects residual speaker echo", async () => {
    expect(await engine.start("vad")).toEqual({ ok: true });
    engine.setAiSpeaking(true);
    frames(0.02, 14);
    expect(starts).toHaveLength(0);
    frames(0.2, 10);
    expect(starts).toHaveLength(0);
    frames(0.2, 9);
    expect(starts).toHaveLength(1);
    // A busy UI delayed the callback; the mic has only one quiet frame.
    at += 1500;
    frames(0, 1);
    expect(TestRecorder.instances[0]?.state).toBe("recording");
    frames(0, END_OF_SPEECH_HANGOVER_MS / 20 - 2);
    expect(TestRecorder.instances[0]?.state).toBe("recording");
    frames(0, 1);
    const first = TestRecorder.instances[0];
    expect(first?.state).toBe("inactive");
    first?.finish(1500);
    expect(files.map((file) => file.size)).toEqual([1500]);
  });

  it("hears a short \"wait, stop\" over the reply, but no single click", async () => {
    await engine.start("vad");
    engine.setAiSpeaking(true);
    frames(0.2, 5);
    frames(0, 40);
    expect(starts).toHaveLength(0);
    frames(0.08, 6);
    frames(0.01, 6);
    frames(0.08, 8);
    expect(starts).toHaveLength(1);
  });

  it("does not take a steady fan for a voice", async () => {
    await engine.start("vad");
    frames(0.04, 400);
    expect(files).toHaveLength(0);
    expect(discarded).toEqual(["too-short"]);
    frames(0.3, 40);
    frames(0.04, END_OF_SPEECH_HANGOVER_MS / 20 + 1);
    TestRecorder.instances.findLast((item) => item.onstop)?.finish(1500);
    expect(files).toHaveLength(1);
  });

  it("keeps a sentence open until the call can send it", async () => {
    let ready = false;
    engine = new CallMicEngine(logger, {
      onSpeechStart: () => undefined,
      onUtterance: () => undefined,
      onDiscard: () => undefined,
      onEnded: () => undefined,
      isReadyToSend: () => ready,
    });
    await engine.start("vad");
    const recorder = TestRecorder.instances.at(-1);
    frames(0.2, 30);
    frames(0, 60);
    expect(recorder?.state).toBe("recording");
    frames(0.2, 30);
    ready = true;
    frames(0, END_OF_SPEECH_HANGOVER_MS / 20);
    expect(recorder?.state).toBe("inactive");
  });

  it("drops an already-sealed file when muted, and keeps mute across a mode change", async () => {
    await engine.start("vad");
    frames(0.2, 20);
    frames(0, END_OF_SPEECH_HANGOVER_MS / 20);
    engine.setMuted(true);
    engine.setMode("ptt");
    TestRecorder.instances[0]?.finish(1500);
    expect(files).toHaveLength(0);
    expect(track.enabled).toBe(false);
    engine.pressStart();
    expect(engine.isPressed).toBe(false);
    engine.setMuted(false);
    expect(track.enabled).toBe(true);
    expect(
      TestRecorder.instances.filter((item) => item.state === "recording"),
    ).toHaveLength(0);
  });

  it("PTT never uploads a canceled press, silence, or a sub-1024-byte blob", async () => {
    await engine.start("ptt");
    expect(TestRecorder.instances).toHaveLength(0);
    engine.pressStart();
    frames(0.2, 22);
    engine.cancelUtterance();
    TestRecorder.instances[0]?.finish(1500);
    engine.pressStart();
    frames(0, 22);
    engine.pressEnd();
    engine.pressStart();
    frames(0.2, 22);
    engine.pressEnd();
    TestRecorder.instances.at(-1)?.finish(1023);
    expect(discarded).toEqual(["too-short", "empty"]);
    expect(files).toHaveLength(0);
    engine.pressStart();
    frames(0.2, 22);
    engine.pressEnd();
    TestRecorder.instances.at(-1)?.finish(1024);
    expect(files.map((file) => file.size)).toEqual([1024]);
  });

  it("releases the graph after a device ends or the encoder fails", async () => {
    await engine.start("vad");
    track.dispatchEvent(new Event("ended"));
    expect(track.readyState).toBe("ended");
    expect(engine.isOpen).toBe(false);
    track = new TestTrack();
    await engine.start("vad");
    TestRecorder.instances.at(-1)?.dispatchEvent(new Event("error"));
    expect(track.readyState).toBe("ended");
    expect(engine.isOpen).toBe(false);
    expect(ended).toEqual(["TrackEnded", "NotReadableError"]);
    expect(
      TestContext.instances.every((context) => context.state === "closed"),
    ).toBe(true);
  });
});
