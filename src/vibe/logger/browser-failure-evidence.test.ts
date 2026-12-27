/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { afterEach, beforeEach, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";

import {
  abortFacts,
  applicationScriptsIn,
  compareScriptCopies,
  nameOwnPromise,
  observeMediaPlays,
  ownPromiseName,
  recentMediaPlayEvidence,
  reportWithScriptCopies,
  scriptCopyFacts,
  stackOverflowEvidence,
} from "./browser-failure-evidence";

const ORIGIN = "https://example.com";
const CHUNK = "/_next/static/chunks/645163-3556fe2570fd2928.js";
const GLOBALS = ["window", "document", "HTMLMediaElement", "fetch"] as const;

let dom: JSDOM;
let previous: [string, PropertyDescriptor | undefined][];

function setGlobal<T>(name: string, value: T): void {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value,
  });
}

/** The browser's copy for `force-cache`, ours for `no-store`. */
function serve(cached: string, served: string): void {
  setGlobal(
    "fetch",
    mock((_path: string, init?: RequestInit) =>
      Promise.resolve(
        new Response(init?.cache === "force-cache" ? cached : served),
      ),
    ),
  );
}

beforeEach(() => {
  previous = GLOBALS.map((name) => [
    name,
    Object.getOwnPropertyDescriptor(globalThis, name),
  ]);
  dom = new JSDOM("<!doctype html><body></body>", { url: `${ORIGIN}/en-US` });
  setGlobal("window", dom.window);
  setGlobal("document", dom.window.document);
  setGlobal("HTMLMediaElement", dom.window.HTMLMediaElement);
});

afterEach(() => {
  for (const [name, descriptor] of previous) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  dom.window.close();
});

it("names only the promises our code registered", () => {
  const own = Promise.resolve();
  nameOwnPromise(own, "event-stream-fetch");
  expect(ownPromiseName(own)).toBe("event-stream-fetch");
  expect(ownPromiseName(own.then(() => undefined))).toBeNull();
  expect(ownPromiseName(undefined)).toBeNull();
});

it("remembers a player that left the page after it started", () => {
  const stop = observeMediaPlays();
  const video = dom.window.document.createElement("video");
  dom.window.document.body.append(video);
  video.dispatchEvent(new dom.window.Event("play"));
  video.remove();
  expect(recentMediaPlayEvidence()).toMatchObject([
    { tag: "video", connected: false, paused: true, nativeControls: false },
  ]);
  expect(abortFacts(null, ["transport-race"])).toMatch(
    /^promise=unnamed abort=transport-race media=video:\d+ms:detached:paused$/,
  );
  stop();
});

it("measures nesting and the remaining stack", () => {
  dom.window.document.body.innerHTML = "<div><p><b></b></p></div><i></i>";
  const evidence = stackOverflowEvidence();
  expect(evidence.maxElementDepth).toBe(4);
  expect(evidence.elementCount).toBe(7);
  expect(evidence.freeStackCalls).toBeGreaterThan(100);
});

it("reads only our bundle files from a component stack", () => {
  expect(
    applicationScriptsIn(
      `at Presence (${ORIGIN}${CHUNK}:1:11639)\n at x (${ORIGIN}${CHUNK}:1:2)\n at y (https://other.example${CHUNK}:1:2)\n at z (${ORIGIN}/en-US/story:1:2)`,
    ),
  ).toEqual([CHUNK]);
});

it("says where the browser's copy of a script differs from ours", async () => {
  serve('t("a You b")', 't("a\\" You b")');
  expect(await compareScriptCopies([CHUNK])).toEqual([
    {
      asset: CHUNK,
      result: "different",
      cachedLength: 12,
      servedLength: 14,
      differsAt: 4,
    },
  ]);
  expect(scriptCopyFacts(await compareScriptCopies([CHUNK]))).toBe(
    "645163-3556fe2570fd2928.js:different:12/14@4",
  );
  serve("same", "same");
  expect(await compareScriptCopies([CHUNK])).toMatchObject([
    { result: "same", differsAt: null },
  ]);
});

it("reports once, without the comparison when the page leaves first", () => {
  setGlobal(
    "fetch",
    mock(() => new Promise<Response>(() => undefined)),
  );
  const report = mock(() => undefined);
  reportWithScriptCopies([CHUNK], report);
  dom.window.dispatchEvent(new dom.window.Event("pagehide"));
  dom.window.dispatchEvent(new dom.window.Event("pagehide"));
  expect(report).toHaveBeenCalledTimes(1);
  expect(report).toHaveBeenCalledWith(null);
});
