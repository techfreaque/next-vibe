import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { type CallSendResult, callPhase, LiveCall } from "./call-session";
import { END_OF_SPEECH_HANGOVER_MS } from "./mic-engine";
import {
  installGlobal,
  playFrames,
  TestContext,
  TestRecorder,
  TestTrack,
} from "./test-microphone";

const locale = "en-US";

describe("live call", () => {
  const restore: (() => void)[] = [];
  const logger = createEndpointLogger(false, locale);
  let call: LiveCall;
  let detach: () => void;
  let at = 0;
  let online = true;
  let page: EventTarget & { visibilityState: string };
  let screen: EventTarget;
  let tracks: TestTrack[];
  let sent: File[];
  let answers: Promise<CallSendResult>[];
  let stopped = 0;

  const phase = (): string => callPhase(call.getState());
  const settle = (ms = 0): Promise<void> => Bun.sleep(ms);
  const frames = (rms: number, count: number): void =>
    playFrames(rms, count, () => {
      at += 20;
    });
  function say(): void {
    frames(0.2, 40);
    frames(0, END_OF_SPEECH_HANGOVER_MS / 20 + 1);
    TestRecorder.instances.findLast((item) => item.onstop)?.finish(1500);
  }

  beforeEach(async () => {
    TestContext.instances = [];
    TestRecorder.instances = [];
    at = 10_000;
    online = true;
    stopped = 0;
    tracks = [];
    sent = [];
    answers = [];
    screen = new EventTarget();
    page = Object.assign(new EventTarget(), { visibilityState: "visible" });
    restore.push(
      installGlobal(globalThis, "AudioContext", { value: TestContext }),
      installGlobal(globalThis, "MediaRecorder", { value: TestRecorder }),
      installGlobal(globalThis, "window", { value: screen }),
      installGlobal(globalThis, "document", { value: page }),
      installGlobal(navigator, "onLine", { get: () => online }),
      installGlobal(navigator, "mediaDevices", {
        value: {
          getUserMedia: () => {
            const track = new TestTrack();
            tracks.push(track);
            return Promise.resolve({
              getTracks: () => [track],
              getAudioTracks: () => [track],
            });
          },
        },
      }),
      installGlobal(performance, "now", { value: () => at }),
    );
    call = new LiveCall();
    detach = attach();
    expect(await call.start("vad")).toBe(true);
  });

  function attach(): () => void {
    return call.attach({
      locale,
      logger,
      submitAudio: (file) => {
        sent.push(file);
        return answers.shift() ?? Promise.resolve({ outcome: "sent" });
      },
      stopReply: () => {
        stopped++;
      },
      isReadyToSend: () => true,
    });
  }

  afterEach(() => {
    call.end();
    restore.reverse().forEach((undo) => undo());
    restore.length = 0;
  });

  it("goes through a whole turn and back to the user", async () => {
    expect(phase()).toBe("listening");
    frames(0.2, 20);
    expect(phase()).toBe("hearing");
    say();
    expect(phase()).toBe("sending");
    await settle();
    expect(phase()).toBe("thinking");
    call.setActivity(true, false);
    call.setActivity(true, true);
    expect(phase()).toBe("speaking");
    // One sentence ends, the next one arrives a moment later.
    call.setActivity(true, false);
    expect(phase()).toBe("speaking");
    call.setActivity(false, true);
    call.setActivity(false, false);
    expect(phase()).toBe("speaking");
    await settle(450);
    expect(phase()).toBe("listening");
  });

  it("waits for the first sound when the text is done before it", async () => {
    say();
    await settle();
    call.setActivity(true, false);
    call.setActivity(false, false);
    await settle(500);
    expect(phase()).toBe("thinking");
    call.setActivity(false, true);
    expect(phase()).toBe("speaking");
  });

  it("survives a reloaded composer and ends when none comes back", async () => {
    detach();
    detach = attach();
    await settle(3100);
    expect(phase()).toBe("listening");
    detach();
    await settle(3100);
    expect(phase()).toBe("off");
    expect(tracks[0]?.readyState).toBe("ended");
    // Waits twice for the grace time of a reload.
  }, 10_000);

  it("says why the server refused and stays on the screen", async () => {
    answers.push(
      Promise.resolve({ outcome: "refused", message: "Not in incognito." }),
    );
    say();
    await settle();
    expect(phase()).toBe("error");
    expect(call.getState().errorMessage).toBe("Not in incognito.");
    expect(tracks[0]?.readyState).toBe("ended");
  });

  it("asks again after one failed send and gives up after the second", async () => {
    answers.push(
      Promise.resolve({ outcome: "retry" }),
      Promise.resolve({ outcome: "retry" }),
    );
    say();
    await settle();
    expect(phase()).toBe("listening");
    expect(call.getState().notice).toBe("send");
    say();
    await settle();
    expect(phase()).toBe("error");
  });

  it("keeps words spoken without internet and sends them afterwards", async () => {
    online = false;
    screen.dispatchEvent(new Event("offline"));
    expect(phase()).toBe("reconnecting");
    say();
    await settle();
    expect(sent).toHaveLength(0);
    online = true;
    screen.dispatchEvent(new Event("online"));
    await settle();
    expect(sent).toHaveLength(1);
  });

  it("stays open in a background tab and comes back after a phone lock", async () => {
    at += 5000;
    page.visibilityState = "hidden";
    page.dispatchEvent(new Event("visibilitychange"));
    expect(phase()).toBe("listening");
    call.toggleMute();
    const context = TestContext.instances[0];
    if (context) {
      context.state = "interrupted";
      context.dispatchEvent(new Event("statechange"));
    }
    expect(phase()).toBe("reconnecting");
    page.visibilityState = "visible";
    page.dispatchEvent(new Event("visibilitychange"));
    await settle(450);
    expect(phase()).toBe("listening");
    expect(call.getState().muted).toBe(true);
    expect(tracks[1]?.enabled).toBe(false);
  });

  it("stops the reply when the user talks over it", async () => {
    say();
    await settle();
    call.setActivity(true, true);
    frames(0.2, 20);
    expect(phase()).toBe("hearing");
    expect(call.getState().interrupted).toBe(true);
    expect(stopped).toBe(1);
    await settle(950);
    expect(call.getState().interrupted).toBe(false);
  });

  it("only silences a reply that is written to its end", async () => {
    say();
    await settle();
    call.setActivity(true, true);
    call.setActivity(false, true);
    frames(0.2, 20);
    expect(phase()).toBe("hearing");
    expect(call.getState().interrupted).toBe(true);
    expect(stopped).toBe(0);
  });
});
