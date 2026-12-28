/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import * as dom from "next-vibe/ui/lib/dom";
import * as location from "next-vibe/ui/lib/location";
import * as media from "next-vibe/ui/lib/media";
import * as storage from "next-vibe/ui/lib/storage";

import { getMediaActivity, hasUnsavedTextInput } from "../ui/web/lib/dom";
import * as chunkReload from "./chunk-reload";
import { OperationalOutcome } from "./operational-outcomes";
import { markPageBusy, resetPageBusyForTests } from "./page-busy";
import {
  evaluateStaleBuild,
  IDLE_MS,
  noteServerBuild,
  resetStaleBuildForTests,
  STALE_CONFIRM_MS,
  staleBuildAction,
} from "./stale-build";
import type { EndpointLogger, LoggerMetadata } from "./types";

const PAGE = "5b53896bdf1e1d58183684069fc0d7de63dcbb5e";
const SERVER = "e3a38d404f2031a1b309c3d137c6367dda9e7b4a";

describe("staleBuildAction", () => {
  const base = {
    staleForMs: STALE_CONFIRM_MS,
    idleForMs: IDLE_MS,
    visible: true,
    online: true,
    unsavedText: false,
    busy: false,
    reloadAlreadyTried: false,
    prompted: false,
  };

  it("reloads an idle visible tab with nothing typed", () => {
    expect(staleBuildAction(base)).toBe("reload");
  });

  it("waits out a rolling deploy and a hidden tab", () => {
    expect(
      staleBuildAction({ ...base, staleForMs: STALE_CONFIRM_MS - 1 }),
    ).toBe("none");
    expect(staleBuildAction({ ...base, visible: false })).toBe("none");
  });

  it("asks instead when the user is busy, typed text, or a reload already ran", () => {
    expect(staleBuildAction({ ...base, idleForMs: IDLE_MS - 1 })).toBe(
      "prompt",
    );
    expect(staleBuildAction({ ...base, unsavedText: true })).toBe("prompt");
    expect(staleBuildAction({ ...base, unsavedText: null })).toBe("prompt");
    // Listening to TTS, a streaming reply, a pending upload, a recording.
    expect(staleBuildAction({ ...base, busy: true })).toBe("prompt");
    expect(staleBuildAction({ ...base, reloadAlreadyTried: true })).toBe(
      "prompt",
    );
    expect(
      staleBuildAction({ ...base, unsavedText: true, prompted: true }),
    ).toBe("none");
  });
});

describe("stale tab (prod 76VcMk1v9iafeBT3: r1218i tab through 8 deploys)", () => {
  const spies: { mockRestore: () => void }[] = [];
  afterEach(() => {
    resetStaleBuildForTests();
    resetPageBusyForTests();
    for (const spy of spies.splice(0)) {
      spy.mockRestore();
    }
  });

  function setup(unsavedText: boolean): {
    infos: string[];
    contexts: LoggerMetadata[];
    reloads: () => number;
    prompts: () => number;
    clock: { now: number };
    setUnsaved: (value: boolean) => void;
    logger: EndpointLogger;
  } {
    resetStaleBuildForTests();
    const session = new Map<string, string>();
    const infos: string[] = [];
    const contexts: LoggerMetadata[] = [];
    let reloads = 0;
    let prompts = 0;
    let unsaved = unsavedText;
    const clock = { now: Date.now() };
    spies.push(
      spyOn(Date, "now").mockImplementation(() => clock.now),
      spyOn(chunkReload, "currentBuildId").mockReturnValue(PAGE),
      spyOn(dom, "getVisibilityState").mockReturnValue("visible"),
      spyOn(dom, "hasUnsavedTextInput").mockImplementation(() => unsaved),
      spyOn(media, "isOnline").mockReturnValue(true),
      spyOn(location, "reloadPage").mockImplementation(() => {
        reloads += 1;
      }),
      spyOn(storage, "getSessionItem").mockImplementation(
        (key) => session.get(key) ?? null,
      ),
      spyOn(storage, "setSessionItem").mockImplementation((key, value) => {
        session.set(key, value);
      }),
    );
    resetStaleBuildForTests();
    const logger: EndpointLogger = {
      isDebugEnabled: false,
      debug: () => undefined,
      info: (message, context) => {
        infos.push(message);
        contexts.push(context);
      },
      warn: () => undefined,
      error: () => undefined,
      vibe: () => undefined,
    };
    noteServerBuild(SERVER, logger, () => {
      prompts += 1;
    });
    return {
      infos,
      contexts,
      reloads: () => reloads,
      prompts: () => prompts,
      clock,
      setUnsaved: (value) => {
        unsaved = value;
      },
      logger,
    };
  }

  it("reloads once when idle with nothing typed, then only asks", () => {
    const t = setup(false);
    t.clock.now += STALE_CONFIRM_MS - 1;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    t.clock.now += 1;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
    expect(t.infos).toEqual([OperationalOutcome.STALE_TAB_RELOADED]);
    // The reloaded page still runs the old build (the guard survived).
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
    expect(t.prompts()).toBe(1);
  });

  it("asks while text is typed, reloads once it is gone and the tab is idle", () => {
    const t = setup(true);
    t.clock.now += STALE_CONFIRM_MS;
    evaluateStaleBuild(t.clock.now);
    evaluateStaleBuild(t.clock.now);
    expect(t.prompts()).toBe(1);
    expect(t.reloads()).toBe(0);
    t.setUnsaved(false);
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
  });

  it("never reloads while the user listens, watches or waits (prod /media-studio/speech)", () => {
    const t = setup(false);
    const playing = markPageBusy("media-playing");
    t.clock.now += STALE_CONFIRM_MS;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    expect(t.prompts()).toBe(1);
    // Counted on prod under its busy-reason combination (outcome-dimension.ts).
    expect(t.contexts.at(-1)).toMatchObject({
      busyReasons: ["media-playing"],
      outcomeDimension: "busy: media-playing",
    });
    const upload = markPageBusy("request");
    playing();
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    upload();
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
  });

  it("an answer from the page's own build ends the stale state (rolling deploy)", () => {
    const t = setup(false);
    t.clock.now += 60_000;
    noteServerBuild(PAGE, t.logger);
    t.clock.now += STALE_CONFIRM_MS;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    expect(t.prompts()).toBe(0);
  });
});

describe("hasUnsavedTextInput (web)", () => {
  it("finds typed text, a focused field, or a filled editable region", () => {
    const page = new JSDOM(
      "<!doctype html><html><body><input type='checkbox' checked><input type='text' value=''><textarea></textarea><div contenteditable='true'></div><input type='text' disabled value='x'></body></html>",
    );
    const keys = [
      "document",
      "HTMLElement",
      "HTMLInputElement",
      "HTMLTextAreaElement",
    ] as const;
    const saved = keys.map((key) =>
      Object.getOwnPropertyDescriptor(globalThis, key),
    );
    const values = {
      document: page.window.document,
      HTMLElement: page.window.HTMLElement,
      HTMLInputElement: page.window.HTMLInputElement,
      HTMLTextAreaElement: page.window.HTMLTextAreaElement,
    };
    for (const key of keys) {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        value: values[key],
      });
    }
    try {
      const doc = page.window.document;
      expect(hasUnsavedTextInput()).toBe(false);
      const area = doc.querySelector("textarea");
      if (area) {
        area.value = "draft for the speech page";
      }
      expect(hasUnsavedTextInput()).toBe(true);
      if (area) {
        area.value = " ";
      }
      const region = doc.querySelector("div");
      if (region) {
        region.textContent = "notes";
      }
      expect(hasUnsavedTextInput()).toBe(true);
      if (region) {
        region.textContent = "";
      }
      doc.querySelector<HTMLInputElement>("input[type='text']")?.focus();
      expect(hasUnsavedTextInput()).toBe(true);
    } finally {
      keys.forEach((key, index) => {
        const descriptor = saved[index];
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      });
    }
  });
});

describe("getMediaActivity (web)", () => {
  it("sees a detached TTS player and a live microphone", async () => {
    const page = new JSDOM("<!doctype html><html><body></body></html>");
    const live = { readyState: "live" };
    const stream = { getTracks: () => [live] };
    const fakeDevices = {
      getUserMedia: async (): Promise<typeof stream> => stream,
    };
    const keys = ["document", "HTMLMediaElement"] as const;
    const saved = keys.map((key) =>
      Object.getOwnPropertyDescriptor(globalThis, key),
    );
    const savedDevices = Object.getOwnPropertyDescriptor(
      navigator,
      "mediaDevices",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: page.window.document,
    });
    Object.defineProperty(globalThis, "HTMLMediaElement", {
      configurable: true,
      value: page.window.HTMLMediaElement,
    });
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: fakeDevices,
    });
    page.window.HTMLMediaElement.prototype.play = async (): Promise<void> =>
      undefined;
    try {
      expect(getMediaActivity()).toEqual({ playing: false, recording: false });
      // new Audio() in the TTS hook: never attached to the document.
      const audio = page.window.document.createElement("audio");
      await audio.play();
      Object.defineProperty(audio, "paused", {
        configurable: true,
        value: false,
      });
      expect(getMediaActivity().playing).toBe(true);
      Object.defineProperty(audio, "paused", {
        configurable: true,
        value: true,
      });
      expect(getMediaActivity().playing).toBe(false);
      await navigator.mediaDevices.getUserMedia({ audio: true });
      expect(getMediaActivity().recording).toBe(true);
      live.readyState = "ended";
      expect(getMediaActivity().recording).toBe(false);
    } finally {
      keys.forEach((key, index) => {
        const descriptor = saved[index];
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      });
      if (savedDevices) {
        Object.defineProperty(navigator, "mediaDevices", savedDevices);
      } else {
        Reflect.deleteProperty(navigator, "mediaDevices");
      }
    }
  });
});
