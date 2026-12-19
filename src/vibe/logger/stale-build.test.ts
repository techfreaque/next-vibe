/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import * as dom from "next-vibe/ui/lib/dom";
import * as location from "next-vibe/ui/lib/location";
import * as media from "next-vibe/ui/lib/media";
import * as storage from "next-vibe/ui/lib/storage";

import { hasUnsavedTextInput } from "../ui/web/lib/dom";
import * as chunkReload from "./chunk-reload";
import { OperationalOutcome } from "./operational-outcomes";
import {
  evaluateStaleBuild,
  IDLE_MS,
  noteServerBuild,
  resetStaleBuildForTests,
  STALE_CONFIRM_MS,
  staleBuildAction,
} from "./stale-build";
import type { EndpointLogger } from "./types";

const PAGE = "5b53896bdf1e1d58183684069fc0d7de63dcbb5e";
const SERVER = "e3a38d404f2031a1b309c3d137c6367dda9e7b4a";

describe("staleBuildAction", () => {
  const base = {
    staleForMs: STALE_CONFIRM_MS,
    idleForMs: IDLE_MS,
    visible: true,
    online: true,
    unsavedText: false,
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
    for (const spy of spies.splice(0)) {
      spy.mockRestore();
    }
  });

  function setup(unsavedText: boolean): {
    infos: string[];
    reloads: () => number;
    prompts: () => number;
    clock: { now: number };
    setUnsaved: (value: boolean) => void;
    logger: EndpointLogger;
  } {
    resetStaleBuildForTests();
    const session = new Map<string, string>();
    const infos: string[] = [];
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
      info: (message) => {
        infos.push(message);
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
