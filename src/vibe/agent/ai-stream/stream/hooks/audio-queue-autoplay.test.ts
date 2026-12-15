import { beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";

import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

type Listener = () => void;

/** Just enough of HTMLAudioElement for the queue: play() outcomes are scripted. */
class FakeAudio {
  static plays: FakeAudio[] = [];
  static playResults: Array<Error | null> = [];
  readyState = 4;
  paused = true;
  src = "";
  currentSrc = "";
  duration = Number.NaN;
  currentTime = 0;
  error: null = null;
  networkState = 1;
  canPlayType(): string {
    return "maybe";
  }
  private listeners = new Map<string, Set<Listener>>();
  constructor(src = "") {
    this.src = src;
  }
  addEventListener(type: string, fn: Listener): void {
    const set = this.listeners.get(type) ?? new Set<Listener>();
    set.add(fn);
    this.listeners.set(type, set);
  }
  removeEventListener(type: string, fn: Listener): void {
    this.listeners.get(type)?.delete(fn);
  }
  emit(type: string): void {
    for (const fn of [...(this.listeners.get(type) ?? [])]) {
      fn();
    }
  }
  play(): Promise<void> {
    FakeAudio.plays.push(this);
    const result = FakeAudio.playResults.shift() ?? null;
    if (result) {
      return Promise.reject(result);
    }
    this.paused = false;
    return Promise.resolve();
  }
  pause(): void {
    this.paused = true;
  }
  load(): void {}
  removeAttribute(): void {}
}

mock.module("next-vibe/ui/lib/media", () => ({
  getUserActivation: (): { isActive: boolean; hasBeenActive: boolean } => ({
    isActive: false,
    hasBeenActive: true,
  }),
}));
mock.module("./voice-mode/store", () => ({
  useVoiceModeStore: { getState: (): { setSpeaking: () => void } => ({ setSpeaking: () => undefined }) },
}));

const infos: Array<{ message: string; meta: Record<string, unknown> | undefined }> = [];
const errors: string[] = [];
const logger: EndpointLogger = {
  error: (message: string) => {
    errors.push(message);
  },
  warn: () => undefined,
  info: (message: string, ...metadata: LoggerMetadata[]) => {
    infos.push({ message, meta: Object.assign({}, ...metadata) });
  },
  debug: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};

let queueModule: typeof import("./audio-queue");
let storeModule: typeof import("./audio-autoplay-block");
let outcomes: typeof import("next-vibe/logger/operational-outcomes");

beforeAll(async () => {
  Object.defineProperty(globalThis, "Audio", { value: FakeAudio, configurable: true });
  Object.defineProperty(globalThis, "HTMLMediaElement", {
    value: { HAVE_NOTHING: 0, HAVE_ENOUGH_DATA: 4 },
    configurable: true,
  });
  queueModule = await import("./audio-queue");
  storeModule = await import("./audio-autoplay-block");
  outcomes = await import("next-vibe/logger/operational-outcomes");
});

beforeEach(() => {
  FakeAudio.plays = [];
  FakeAudio.playResults = [];
  infos.length = 0;
  errors.length = 0;
  storeModule.useAutoplayBlockStore.getState().clear();
});

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 5));
const DATA = "data:audio/mpeg;base64,AAAA";

describe("streamed TTS autoplay block", () => {
  it("keeps the refused chunk, offers a tap, and plays on from that chunk after the tap", async () => {
    const queue = new queueModule.AudioQueueManager(logger);
    const notAllowed = Object.assign(new Error("not allowed"), { name: "NotAllowedError" });
    FakeAudio.playResults = [notAllowed];
    queue.enqueue(DATA, 0, logger);
    queue.enqueue(DATA, 1, logger);
    await tick();

    expect(storeModule.useAutoplayBlockStore.getState().blockedChunkIndex).toBe(0);
    expect(errors).toEqual([]);
    const outcome = infos.find((row) => row.message === outcomes.OperationalOutcome.TTS_AUTOPLAY_BLOCKED);
    expect(outcome?.meta).toMatchObject({
      chunkIndex: 0,
      afterTap: false,
      errorName: "NotAllowedError",
      userActivationActive: false,
      userActivationHasBeenActive: true,
    });
    // Nothing moved on to chunk 1 while chunk 0 waits.
    expect(FakeAudio.plays).toHaveLength(1);

    expect(queue.resumeBlockedPlayback()).toBe(true);
    await tick();
    expect(storeModule.useAutoplayBlockStore.getState().blockedChunkIndex).toBeNull();
    expect(FakeAudio.plays).toHaveLength(2);
    expect(FakeAudio.plays[1]).toBe(FakeAudio.plays[0]);

    // Chunk 0 ends: the queue continues with chunk 1.
    FakeAudio.plays[0]?.emit("ended");
    await tick();
    expect(FakeAudio.plays).toHaveLength(3);
    expect(errors).toEqual([]);
  });

  it("stays blocked when the tap is refused too, and reports it as the same outcome", async () => {
    const queue = new queueModule.AudioQueueManager(logger);
    const notAllowed = Object.assign(new Error("not allowed"), { name: "NotAllowedError" });
    FakeAudio.playResults = [notAllowed, notAllowed];
    queue.enqueue(DATA, 0, logger);
    await tick();
    queue.resumeBlockedPlayback();
    await tick();
    expect(storeModule.useAutoplayBlockStore.getState().blockedChunkIndex).toBe(0);
    expect(
      infos.filter((row) => row.message === outcomes.OperationalOutcome.TTS_AUTOPLAY_BLOCKED).map((row) => row.meta?.["afterTap"]),
    ).toEqual([false, true]);
    expect(errors).toEqual([]);
  });

  it("a play() failure that is not an autoplay block stays an error and offers no tap", async () => {
    const queue = new queueModule.AudioQueueManager(logger);
    FakeAudio.playResults = [Object.assign(new Error("no source"), { name: "NotSupportedError" })];
    queue.enqueue(DATA, 0, logger);
    await tick();
    expect(errors).toContain("[TTS-PLAY] play() failed");
    expect(storeModule.useAutoplayBlockStore.getState().blockedChunkIndex).toBeNull();
    expect(queue.resumeBlockedPlayback()).toBe(false);
  });

  it("stop() clears the tap offer", async () => {
    const queue = new queueModule.AudioQueueManager(logger);
    FakeAudio.playResults = [Object.assign(new Error("not allowed"), { name: "NotAllowedError" })];
    queue.enqueue(DATA, 0, logger);
    await tick();
    expect(storeModule.useAutoplayBlockStore.getState().blockedChunkIndex).toBe(0);
    queue.stop();
    expect(storeModule.useAutoplayBlockStore.getState().blockedChunkIndex).toBeNull();
    expect(queue.resumeBlockedPlayback()).toBe(false);
  });
});
