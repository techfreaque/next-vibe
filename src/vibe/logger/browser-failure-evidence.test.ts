/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { afterEach, beforeEach, expect, it, mock } from "bun:test";
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";

import {
  abortFacts,
  applicationScriptRequest,
  applicationScriptsIn,
  cancelledNativeStart,
  compareScriptCopies,
  nameOwnPromise,
  observeMediaPlays,
  ownPromiseName,
  recentMediaPlayEvidence,
  reportWithScriptCopies,
  scriptCopyFacts,
  scriptElementRequestEvidence,
  stackOverflowEvidence,
} from "./browser-failure-evidence";
import { parseReceivedScripts, receivedScripts } from "./received-scripts";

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

/** A cache miss is not allowed to fetch another network copy. */
function serve(cached: string | null, served: string): void {
  setGlobal(
    "fetch",
    mock((_path: string, init?: RequestInit) => {
      if (init?.cache === "only-if-cached" && init.mode === "same-origin") {
        return Promise.resolve(
          new Response(cached, { status: cached === null ? 504 : 200 }),
        );
      }
      if (init?.cache === "no-store") {
        return Promise.resolve(new Response(served));
      }
      return Promise.reject(new Error("Unexpected request cache mode"));
    }),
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

it("keeps playback and interruption events for the correct player", () => {
  const stop = observeMediaPlays();
  const video = dom.window.document.createElement("video");
  const otherVideo = dom.window.document.createElement("video");
  dom.window.document.body.append(video, otherVideo);
  video.dispatchEvent(new dom.window.Event("play"));
  otherVideo.dispatchEvent(new dom.window.Event("playing"));
  video.dispatchEvent(new dom.window.Event("pause"));
  expect(recentMediaPlayEvidence()).toMatchObject([
    {
      playingAgeMs: null,
      interruptionEvent: "pause",
      interruptionAgeMs: expect.any(Number),
    },
  ]);
  video.dispatchEvent(new dom.window.Event("play"));
  video.dispatchEvent(new dom.window.Event("playing"));
  video.dispatchEvent(new dom.window.Event("abort"));
  stop();
  video.dispatchEvent(new dom.window.Event("emptied"));
  video.remove();
  expect(recentMediaPlayEvidence()).toMatchObject([
    {
      tag: "video",
      connected: false,
      paused: true,
      nativeControls: false,
      playingAgeMs: expect.any(Number),
      interruptionEvent: "abort",
    },
  ]);
  expect(abortFacts(null, ["transport-race"])).toMatch(
    /^promise=unnamed abort=transport-race media=video:\d+ms:detached:paused:playing@\d+ms:abort@\d+ms$/,
  );
});

it("measures nesting and the remaining stack", () => {
  dom.window.document.body.innerHTML = "<div><p><b></b></p></div><i></i>";
  const evidence = stackOverflowEvidence();
  expect(evidence.maxElementDepth).toBe(4);
  expect(evidence.elementCount).toBe(7);
  expect(evidence.freeStackCalls).toBeGreaterThan(100);
  expect(evidence.deepestAncestorTags).toEqual([
    "b",
    "p",
    "div",
    "body",
    "html",
  ]);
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
  expect(await compareScriptCopies([CHUNK])).toMatchObject([
    {
      asset: CHUNK,
      result: "different",
      cachedBytes: 12,
      servedBytes: 14,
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

it("counts bytes, not characters, and names the hash of what arrived", async () => {
  serve("t(ä)", "t(ä)");
  const copies = await compareScriptCopies([`${CHUNK}?dpl=build-a`]);
  expect(copies).toMatchObject([{ cachedBytes: 5, servedBytes: 5 }]);
  const flat = receivedScripts(copies);
  expect(parseReceivedScripts(flat ?? "")).toEqual([
    {
      asset: CHUNK,
      copies: [
        {
          bytes: 5,
          sha256: createHash("sha256").update("t(ä)").digest("hex"),
        },
      ],
    },
  ]);
  expect(receivedScripts(null)).toBeUndefined();
  expect(parseReceivedScripts("a b c|/x 12:zz")).toEqual([]);
});

it("reports the exact parser location even when both acquired copies agree", async () => {
  const position = { line: 3, column: 8 };
  const request = `${CHUNK}?dpl=build-a&vibe-retry=retry-a`;
  expect(applicationScriptRequest(`${ORIGIN}${request}`)).toBe(request);
  expect(applicationScriptRequest(`https://outside.test${request}`)).toBeNull();
  dom.window.document.body.innerHTML = `<script src="${CHUNK}"></script><script type="module" src="${request}" crossorigin="use-credentials" integrity="fixture"></script>`;
  expect(scriptElementRequestEvidence(request)).toEqual({
    matchedScripts: 1,
    classic: 0,
    module: 1,
    withIntegrity: 1,
    crossOriginAnonymous: 0,
    crossOriginCredentials: 1,
  });
  serve("first\r\nsecond\u2028last", "first\r\nsecond\u2028last");
  expect(
    scriptCopyFacts(await compareScriptCopies([request], position), position),
  ).toBe(
    "645163-3556fe2570fd2928.js:same:20/20 line=3 column=8 line-lengths=4/4",
  );
  serve(null, "first\nsecond\nlast");
  expect(await compareScriptCopies([CHUNK], position)).toMatchObject([
    {
      result: "unread",
      cachedBytes: null,
      cachedLineLength: null,
      servedLineLength: 4,
    },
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

it("knows a start the browser's own controls cancelled from a player that failed or played (prod qxYw4tOHpLz7uNsZ)", () => {
  const stop = observeMediaPlays();
  const video = dom.window.document.createElement("video");
  video.controls = true;
  dom.window.document.body.append(video);
  const fire = (...events: string[]): void => {
    for (const event of events) {
      video.dispatchEvent(new dom.window.Event(event));
    }
  };
  fire("play");
  expect(cancelledNativeStart()).toBeNull();
  fire("pause");
  const [stopped] = recentMediaPlayEvidence();
  expect(cancelledNativeStart()).toMatchObject({ interruptionEvent: "pause" });
  expect(
    cancelledNativeStart(stopped ? [{ ...stopped, interruptionAgeMs: 2400 }] : []),
  ).toBeNull();
  fire("play", "error");
  expect(cancelledNativeStart()).toBeNull();
  fire("play", "playing", "pause");
  expect(cancelledNativeStart()).toBeNull();
  video.controls = false;
  fire("play", "pause");
  expect(cancelledNativeStart()).toBeNull();
  stop();
});

it("hears a player that was taken off the page before it began (prod qxYw4tOHpLz7uNsZ)", () => {
  const stop = observeMediaPlays();
  const video = dom.window.document.createElement("video");
  video.controls = true;
  dom.window.document.body.append(video);
  video.dispatchEvent(new dom.window.Event("play"));
  video.remove();
  video.dispatchEvent(new dom.window.Event("pause"));
  expect(cancelledNativeStart()).toMatchObject({
    connected: false,
    interruptionEvent: "pause",
  });
  stop();
});
