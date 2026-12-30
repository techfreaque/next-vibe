/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import * as dom from "next-vibe/ui/lib/dom";
import * as location from "next-vibe/ui/lib/location";
import * as media from "next-vibe/ui/lib/media";
import * as storage from "next-vibe/ui/lib/storage";

import { getMediaActivity, getReloadLosses } from "../ui/web/lib/dom";
import * as chunkReload from "./chunk-reload";
import { OperationalOutcome } from "./operational-outcomes";
import {
  markPageBusy,
  registerPageBusyProbe,
  resetPageBusyForTests,
} from "./page-busy";
import {
  evaluateStaleBuild,
  IDLE_MS,
  noteServerBuild,
  resetStaleBuildForTests,
  STALE_CONFIRM_MS,
  switchOnPageChange,
} from "./stale-build";
import type { EndpointLogger } from "./types";

const PAGE = "5b53896bdf1e1d58183684069fc0d7de63dcbb5e";
const SERVER = "e3a38d404f2031a1b309c3d137c6367dda9e7b4a";
const NEWER = "0b2f5a1c9d8e7f60123456789abcdef012345678";
const HERE = "https://example.com/en-US/threads/private/a?message=1";
const THERE = "/en-US/story/blog?tag=ai&tag=news#latest";

describe("stale tab (prod 76VcMk1v9iafeBT3: r1218i tab through 8 deploys)", () => {
  const spies: { mockRestore: () => void }[] = [];
  afterEach(() => {
    resetStaleBuildForTests();
    resetPageBusyForTests();
    for (const spy of spies.splice(0)) {
      spy.mockRestore();
    }
  });

  function setup(): {
    infos: string[];
    reloads: () => number;
    opened: string[];
    replaced: string[];
    clock: { now: number };
    page: {
      build: string;
      visible: boolean;
      online: boolean;
      storageLasts: boolean;
      fieldFocused: boolean;
      losses: ReturnType<typeof dom.getReloadLosses>;
    };
    logger: EndpointLogger;
    /** The next document of this tab: same session, nothing else. */
    nextDocument: (build: string) => void;
  } {
    const session = new Map<string, string>();
    const infos: string[] = [];
    const opened: string[] = [];
    const replaced: string[] = [];
    let reloads = 0;
    const clock = { now: Date.now() };
    const nothing = {
      typedText: false,
      openDialog: false,
      scrolledPanel: false,
    };
    const page = {
      build: PAGE,
      visible: false,
      online: true,
      storageLasts: true,
      fieldFocused: false,
      losses: nothing as ReturnType<typeof dom.getReloadLosses>,
    };
    spies.push(
      spyOn(Date, "now").mockImplementation(() => clock.now),
      spyOn(chunkReload, "currentBuildId").mockImplementation(() => page.build),
      spyOn(dom, "getVisibilityState").mockImplementation(() =>
        page.visible ? "visible" : "hidden",
      ),
      spyOn(dom, "isTextEntryFocused").mockImplementation(
        () => page.fieldFocused,
      ),
      spyOn(dom, "getReloadLosses").mockImplementation(() => page.losses),
      spyOn(media, "isOnline").mockImplementation(() => page.online),
      spyOn(location, "getCurrentUrl").mockReturnValue(HERE),
      spyOn(location, "reloadPage").mockImplementation(() => {
        reloads += 1;
      }),
      spyOn(location, "assignUrl").mockImplementation((url) => {
        opened.push(url);
      }),
      spyOn(location, "replaceUrl").mockImplementation((url) => {
        replaced.push(url);
      }),
      spyOn(storage, "survivesReload").mockImplementation(
        () => page.storageLasts,
      ),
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
    noteServerBuild(SERVER, logger);
    return {
      infos,
      reloads: () => reloads,
      opened,
      replaced,
      clock,
      page,
      logger,
      nextDocument: (build) => {
        resetStaleBuildForTests();
        page.build = build;
      },
    };
  }

  function confirmed(): ReturnType<typeof setup> {
    const t = setup();
    t.clock.now += STALE_CONFIRM_MS;
    return t;
  }

  it("reloads a hidden tab once the server stayed on the other build", () => {
    const t = setup();
    t.clock.now += STALE_CONFIRM_MS - 1;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    t.clock.now += 1;
    evaluateStaleBuild(t.clock.now);
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
    expect(t.infos).toEqual([OperationalOutcome.STALE_TAB_RELOADED]);
  });

  it("leaves a visible tab alone while it is in use", () => {
    const t = setup();
    t.page.visible = true;
    t.clock.now += STALE_CONFIRM_MS;
    resetIdle(t);
    evaluateStaleBuild(t.clock.now + IDLE_MS - 1);
    t.page.fieldFocused = true;
    evaluateStaleBuild(t.clock.now + IDLE_MS);
    expect(t.reloads()).toBe(0);
    t.page.fieldFocused = false;
    evaluateStaleBuild(t.clock.now + IDLE_MS);
    expect(t.reloads()).toBe(1);
  });

  /** The state starts over with the tab last used right now. */
  function resetIdle(t: ReturnType<typeof setup>): void {
    const { now } = t.clock;
    resetStaleBuildForTests();
    t.clock.now = now - STALE_CONFIRM_MS;
    noteServerBuild(SERVER, t.logger);
    t.clock.now = now;
  }

  it.each(["typedText", "openDialog", "scrolledPanel"] as const)(
    "keeps the page while a reload would lose: %s",
    (loss) => {
      const t = confirmed();
      const nothing = t.page.losses;
      t.page.losses = {
        typedText: false,
        openDialog: false,
        scrolledPanel: false,
        [loss]: true,
      };
      evaluateStaleBuild(t.clock.now);
      expect(t.reloads()).toBe(0);
      t.page.losses = nothing;
      evaluateStaleBuild(t.clock.now);
      expect(t.reloads()).toBe(1);
    },
  );

  it.each([
    "request",
    "ai-stream",
    "media-playing",
    "recording",
    "draft",
    "incognito",
  ] as const)("neither reloads nor switches during: %s", (reason) => {
    const t = confirmed();
    let active = true;
    registerPageBusyProbe(reason, () => active);
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    expect(switchOnPageChange(THERE)).toBe(false);
    active = false;
    expect(switchOnPageChange(THERE)).toBe(true);
  });

  it("waits for every running write", () => {
    const t = confirmed();
    const first = markPageBusy("request");
    const second = markPageBusy("request");
    first();
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    second();
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
  });

  it("opens the next page in full, with its query and hash", () => {
    const t = confirmed();
    expect(switchOnPageChange(THERE)).toBe(true);
    expect(t.opened).toEqual([`https://example.com${THERE}`]);
    expect(t.replaced).toEqual([]);
    expect(t.infos).toEqual([OperationalOutcome.STALE_TAB_PAGE_CHANGED]);
  });

  it("replaces the history entry when the change does", () => {
    const t = confirmed();
    expect(switchOnPageChange(THERE, "replace")).toBe(true);
    expect(t.opened).toEqual([]);
    expect(t.replaced).toEqual([`https://example.com${THERE}`]);
  });

  it("leaves tabs, filters, anchors and other sites to the caller", () => {
    const t = confirmed();
    expect(switchOnPageChange("?message=2")).toBe(false);
    expect(switchOnPageChange("#end")).toBe(false);
    expect(switchOnPageChange("https://other.example/x")).toBe(false);
    expect(t.opened).toEqual([]);
  });

  it("changes the page inside the app on a current, fresh or offline tab", () => {
    const t = setup();
    expect(switchOnPageChange(THERE)).toBe(false);
    t.clock.now += STALE_CONFIRM_MS;
    t.page.online = false;
    expect(switchOnPageChange(THERE)).toBe(false);
    t.page.online = true;
    noteServerBuild(PAGE, t.logger);
    expect(switchOnPageChange(THERE)).toBe(false);
  });

  it("an answer from the page's own build ends the stale state (rolling deploy)", () => {
    const t = setup();
    t.clock.now += 60_000;
    noteServerBuild(PAGE, t.logger);
    t.clock.now += STALE_CONFIRM_MS;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
  });

  it("switches once per server build, also between two servers and after a rollback", () => {
    const t = confirmed();
    const seeFor5Minutes = (build: string): void => {
      noteServerBuild(build, t.logger);
      t.clock.now += STALE_CONFIRM_MS;
      evaluateStaleBuild(t.clock.now);
    };
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(1);
    // The other server answered the reload with the old page.
    t.nextDocument(PAGE);
    seeFor5Minutes(SERVER);
    expect(t.reloads()).toBe(1);
    expect(switchOnPageChange(THERE)).toBe(false);
    // Rolled back while the tab was on the new build: once back.
    t.nextDocument(SERVER);
    seeFor5Minutes(PAGE);
    expect(t.reloads()).toBe(2);
    // From here the two could send the tab back and forth. They do not.
    t.nextDocument(PAGE);
    seeFor5Minutes(SERVER);
    t.nextDocument(SERVER);
    seeFor5Minutes(PAGE);
    expect(t.reloads()).toBe(2);
    seeFor5Minutes(NEWER);
    expect(t.reloads()).toBe(3);
  });

  it("does nothing by itself when the browser blocks storage", () => {
    const t = confirmed();
    t.page.storageLasts = false;
    evaluateStaleBuild(t.clock.now);
    expect(t.reloads()).toBe(0);
    expect(switchOnPageChange(THERE)).toBe(false);
    expect(t.infos).toEqual([]);
  });
});

describe("getReloadLosses (web)", () => {
  it("finds typed text, a filled editable region and an open form dialog", () => {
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
      const typed = (kept = false): boolean | undefined =>
        getReloadLosses({ text: () => kept, scroll: () => false })?.typedText;
      expect(typed()).toBe(false);
      const area = doc.querySelector("textarea");
      if (area) {
        area.value = "draft for the speech page";
      }
      expect(typed()).toBe(true);
      // The chat input stores its text itself.
      expect(typed(true)).toBe(false);
      if (area) {
        area.value = " ";
      }
      const region = doc.querySelector("div");
      if (region) {
        region.textContent = "notes";
      }
      expect(typed()).toBe(true);
      if (region) {
        region.textContent = "";
      }
      expect(typed()).toBe(false);
      const losses = (atEndKept: boolean): ReturnType<typeof getReloadLosses> =>
        getReloadLosses({
          text: () => false,
          scroll: ({ id, atEnd }) => atEndKept && atEnd && id === "chat",
        });
      const panel = doc.createElement("section");
      panel.id = "chat";
      doc.body.append(panel);
      expect(losses(false)?.scrolledPanel).toBe(false);
      panel.scrollTop = 40;
      expect(losses(false)?.scrolledPanel).toBe(true);
      expect(losses(true)?.scrolledPanel).toBe(false);
      const dialog = doc.createElement("div");
      dialog.setAttribute("role", "dialog");
      doc.body.append(dialog);
      expect(losses(false)?.openDialog).toBe(false);
      dialog.innerHTML = "<button role='switch'></button>";
      expect(losses(false)?.openDialog).toBe(true);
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
