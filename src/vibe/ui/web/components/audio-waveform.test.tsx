/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import type { WaveformAnalyser } from "./audio-waveform";

const dom = new JSDOM("<!doctype html><html><body></body></html>");
const frames = new Map<number, FrameRequestCallback>();
let nextFrame = 1;
let audioContextsCreated = 0;

function runFrames(count: number): void {
  for (let i = 0; i < count; i++) {
    const pending = [...frames.entries()];
    frames.clear();
    for (const [, callback] of pending) {
      callback(Date.now());
    }
  }
}

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
    requestAnimationFrame: (callback: FrameRequestCallback): number => {
      const id = nextFrame++;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame: (id: number): void => {
      frames.delete(id);
    },
    // A context created by the waveform would stay suspended on iOS (no tap).
    AudioContext: class {
      constructor() {
        audioContextsCreated++;
      }
    },
  });
});

afterAll(() => {
  dom.window.close();
});

describe("AudioWaveform", () => {
  it("draws from the recorder's tap-started analyser and never opens its own AudioContext", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { AudioWaveform } = await import("./audio-waveform");

    let reads = 0;
    const analyser: WaveformAnalyser = {
      fftSize: 256,
      getByteTimeDomainData: (array: Uint8Array<ArrayBuffer>): void => {
        reads++;
        array.fill(200); // loud input: far from the 128 silence midpoint
      },
    };

    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(<AudioWaveform analyser={analyser} barCount={10} />);
    });
    await act(async () => {
      runFrames(6);
    });

    expect(audioContextsCreated).toBe(0);
    expect(reads).toBeGreaterThan(0);
    expect(container.querySelectorAll(".bg-destructive").length).toBeGreaterThan(
      0,
    );

    // Unmount stops reading; the analyser stays the recorder's.
    await act(async () => {
      root.unmount();
    });
    const readsAtUnmount = reads;
    runFrames(3);
    expect(reads).toBe(readsAtUnmount);
    expect(frames.size).toBe(0);
  });
});
