/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import { pageMediaEvidence } from "./browser-resource-failure";
import {
  describeExternalImageFallback,
  externalFallbackCopyDecoded,
  failedExternalFallbackCopy,
  hasVisibleExternalImageFallback,
  pendingExternalFallbackImage,
  recordExternalImageFallback,
} from "./client-context";
import {
  isHiddenDecodeFailedSameOriginMedia,
  isImageRetryAwaitingLoad,
  isRetryableAttachmentImageBody,
  isRetryableUnansweredSameOriginMedia,
  reloadFailedResource,
  pendingReplacementImage,
  replacementImageDecoded,
  sameSourceImages,
} from "./global-error-listeners";

it("retries an empty edge attachment response without retrying refusals or downloaded images", () => {
  const interrupted = {
    tag: "img",
    src: "/api/en-GLOBAL/vibe/agent/chat/threads/files/thread/preview.webp",
    resourceOrigin: "same-origin",
    responseSource: "edge",
    responseStatus: 200,
    responseMediaType: "image",
    responseReadMs: 120,
    encodedBodySize: 0,
    decodedBodySize: 0,
    resourceTimingCandidateCount: 1,
    imageUsesSrcset: false,
  };
  expect(isRetryableAttachmentImageBody(interrupted)).toBe(true);
  expect(
    isRetryableAttachmentImageBody({ ...interrupted, responseStatus: 404 }),
  ).toBe(false);
  expect(
    isRetryableAttachmentImageBody({ ...interrupted, encodedBodySize: 512 }),
  ).toBe(false);
  const short = {
    ...interrupted,
    encodedBodySize: 512,
    decodedBodySize: 1_024,
    expectedDecodedImageBytes: 2_000,
  };
  expect(isRetryableAttachmentImageBody(short)).toBe(true);
  expect(
    isRetryableAttachmentImageBody({ ...short, decodedBodySize: 2_000 }),
  ).toBe(false);
  expect(
    isRetryableAttachmentImageBody({
      ...interrupted,
      resourceTimingCandidateCount: 2,
    }),
  ).toBe(false);
});

describe("image retry completion", () => {
  it("waits while the same image is still loading", () => {
    const url = "https://example.com/image.png";
    const image = {
      isConnected: true,
      complete: false,
      currentSrc: "",
      src: url,
    };
    expect(isImageRetryAwaitingLoad(image, url)).toBe(true);
    expect(isImageRetryAwaitingLoad({ ...image, currentSrc: url }, url)).toBe(
      true,
    );
    expect(isImageRetryAwaitingLoad({ ...image, complete: true }, url)).toBe(
      false,
    );
    expect(
      isImageRetryAwaitingLoad({ ...image, isConnected: false }, url),
    ).toBe(false);
    expect(
      isImageRetryAwaitingLoad(
        { ...image, currentSrc: "https://example.com/other.png" },
        url,
      ),
    ).toBe(false);
  });
});

describe("isRetryableUnansweredSameOriginMedia", () => {
  const base = {
    tag: "img",
    applicationBundle: false,
    resourceOrigin: "same-origin",
    resourceSourceKind: "root-relative",
    responseSource: null,
    responseStatus: null,
  };

  it("retries our own images and players that got no HTTP answer", () => {
    // IgBex9hS: footer badge lost with an API call, no timing at all
    expect(isRetryableUnansweredSameOriginMedia(base)).toBe(true);
    // GiHDX-Pz: Studio audio, request never left the browser
    expect(
      isRetryableUnansweredSameOriginMedia({
        ...base,
        tag: "audio",
        responseSource: "never-sent",
        responseStatus: 0,
      }),
    ).toBe(true);
    expect(
      isRetryableUnansweredSameOriginMedia({ ...base, tag: "video" }),
    ).toBe(true);
  });

  it("never retries answers, foreign files, bundles or sourceless elements", () => {
    expect(
      isRetryableUnansweredSameOriginMedia({
        ...base,
        responseSource: "edge",
        responseStatus: 404,
      }),
    ).toBe(false);
    expect(
      isRetryableUnansweredSameOriginMedia({
        ...base,
        responseSource: "edge",
        responseStatus: 200,
      }),
    ).toBe(false);
    expect(
      isRetryableUnansweredSameOriginMedia({
        ...base,
        resourceOrigin: "cross-origin",
      }),
    ).toBe(false);
    expect(
      isRetryableUnansweredSameOriginMedia({ ...base, tag: "script" }),
    ).toBe(false);
    expect(
      isRetryableUnansweredSameOriginMedia({
        ...base,
        applicationBundle: true,
      }),
    ).toBe(false);
    expect(
      isRetryableUnansweredSameOriginMedia({
        ...base,
        resourceSourceKind: "empty",
      }),
    ).toBe(false);
  });
});

describe("isHiddenDecodeFailedSameOriginMedia", () => {
  // MWsF3uukeArgXUgJ: iPhone chat video, bytes from our edge, decode error
  // while the tab was in the background
  const base = {
    tag: "video",
    applicationBundle: false,
    visibilityAtFailure: "hidden" as const,
    resourceOrigin: "same-origin",
    mediaErrorCode: 3,
  };

  it("reloads our own player that failed to decode in a hidden tab", () => {
    expect(isHiddenDecodeFailedSameOriginMedia(base)).toBe(true);
    expect(
      isHiddenDecodeFailedSameOriginMedia({ ...base, tag: "audio" }),
    ).toBe(true);
  });

  it("keeps visible, foreign, unsupported and non-media failures", () => {
    expect(
      isHiddenDecodeFailedSameOriginMedia({
        ...base,
        visibilityAtFailure: "visible",
      }),
    ).toBe(false);
    expect(
      isHiddenDecodeFailedSameOriginMedia({
        ...base,
        resourceOrigin: "cross-origin",
      }),
    ).toBe(false);
    expect(
      isHiddenDecodeFailedSameOriginMedia({ ...base, mediaErrorCode: 4 }),
    ).toBe(false);
    expect(
      isHiddenDecodeFailedSameOriginMedia({ ...base, tag: "img" }),
    ).toBe(false);
    expect(
      isHiddenDecodeFailedSameOriginMedia({
        ...base,
        applicationBundle: true,
      }),
    ).toBe(false);
  });
});

describe("replacementImageDecoded (prod W02o2NYy06N3aZDj)", () => {
  it("counts a decoded replacement for a failed image React removed", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const doc = dom.window.document;
    const saved = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    try {
      const src = "https://unbottled.ai/api/en-GLOBAL/files/t/a.png";
      const decodedAs = (image: HTMLImageElement, width: number): void => {
        Object.defineProperty(image, "complete", { value: true });
        Object.defineProperty(image, "naturalWidth", { value: width });
      };
      const failed = doc.createElement("img");
      failed.src = src;
      doc.body.append(failed);
      // Still mounted: only its own retry can recover it.
      expect(replacementImageDecoded(failed, src)).toBe(false);
      failed.remove();
      // Removed, and nothing shows the file: no recovery.
      expect(replacementImageDecoded(failed, src)).toBe(false);
      const replacement = doc.createElement("img");
      replacement.src = src;
      doc.body.append(replacement);
      decodedAs(replacement, 0);
      // The replacement is broken too.
      expect(replacementImageDecoded(failed, src)).toBe(false);
      const other = doc.createElement("img");
      other.src = "https://unbottled.ai/api/en-GLOBAL/files/t/b.png";
      decodedAs(other, 64);
      doc.body.append(other);
      expect(replacementImageDecoded(failed, src)).toBe(false);
      const shown = doc.createElement("img");
      shown.src = src;
      decodedAs(shown, 64);
      doc.body.append(shown);
      expect(replacementImageDecoded(failed, src)).toBe(true);
    } finally {
      if (saved) {
        Object.defineProperty(globalThis, "document", saved);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });
});

describe("pendingReplacementImage and sameSourceImages (prod W02o2NYy06N3aZDj)", () => {
  it("finds a still-loading replacement of a removed image and counts same-file images", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const doc = dom.window.document;
    const saved = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    try {
      const src = "https://unbottled.ai/api/en-GLOBAL/files/t/a.png";
      const state = (
        image: HTMLImageElement,
        complete: boolean,
        width: number,
      ): HTMLImageElement => {
        Object.defineProperty(image, "complete", { value: complete });
        Object.defineProperty(image, "naturalWidth", { value: width });
        return image;
      };
      const failed = state(doc.createElement("img"), true, 0);
      failed.src = src;
      doc.body.append(failed);
      const loading = state(doc.createElement("img"), false, 0);
      loading.src = src;
      doc.body.append(loading);
      // Still mounted: the failed element itself is what the user sees.
      expect(pendingReplacementImage(failed, src)).toBeNull();
      failed.remove();
      expect(pendingReplacementImage(failed, src)).toBe(loading);
      const other = state(doc.createElement("img"), false, 0);
      other.src = "https://unbottled.ai/api/en-GLOBAL/files/t/b.png";
      doc.body.append(other);
      const shown = state(doc.createElement("img"), true, 64);
      shown.src = src;
      doc.body.append(shown);
      const broken = state(doc.createElement("img"), true, 0);
      broken.src = src;
      doc.body.append(broken);
      expect(sameSourceImages(failed, src)).toEqual({
        decoded: 1,
        loading: 1,
        broken: 1,
      });
      loading.remove();
      // Only settled copies left: nothing to wait for.
      expect(pendingReplacementImage(failed, src)).toBeNull();
    } finally {
      if (saved) {
        Object.defineProperty(globalThis, "document", saved);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });
});

describe("external image fallback keyed by the failed element", () => {
  it("links the pre-hydration failure to the fallback next/image's replayed error recorded", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const win = dom.window;
    const globals = {
      getComputedStyle: win.getComputedStyle.bind(win),
      HTMLImageElement: win.HTMLImageElement,
    };
    const saved = Object.fromEntries(
      Object.keys(globals).map((key) => [
        key,
        Object.getOwnPropertyDescriptor(globalThis, key),
      ]),
    );
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        writable: true,
        value,
      });
    }
    try {
      const badgeUrl = "https://badges.example.net/badge.svg?variant=featured";
      const copyUrl = "https://app.example.com/images/badges/copy.svg";
      const wrapper = win.document.createElement("span");
      wrapper.getClientRects = (): DOMRectList => {
        const rect = {
          x: 0,
          y: 0,
          width: 110,
          height: 28,
          top: 0,
          right: 110,
          bottom: 28,
          left: 0,
          toJSON: (): Record<string, number> => ({}),
        };
        return {
          length: 1,
          item: (index: number) => (index === 0 ? rect : null),
          [Symbol.iterator]: function* (): ArrayIterator<DOMRect> {
            yield rect;
          },
        };
      };
      const img = win.document.createElement("img");
      img.getClientRects = wrapper.getClientRects;
      let decoded = false;
      let complete = false;
      let selectedUrl: string | null = null;
      Object.defineProperties(img, {
        complete: { get: () => complete },
        currentSrc: { get: () => selectedUrl ?? img.src },
        naturalWidth: { get: () => (decoded ? 110 : 0) },
      });
      img.setAttribute("src", badgeUrl);
      wrapper.append(img);
      win.document.body.append(wrapper);

      // The window listener saw this event before React hydrated.
      const firstFailure = new win.Event("error");
      img.dispatchEvent(firstFailure);
      // next/image re-set src; its handler got a second event and the
      // component swapped to the copy before recording the fallback.
      const replayedFailure = new win.Event("error");
      img.dispatchEvent(replayedFailure);
      img.setAttribute("src", copyUrl);
      recordExternalImageFallback(replayedFailure, wrapper, badgeUrl);

      expect(hasVisibleExternalImageFallback(replayedFailure)).toBe(false);
      expect(hasVisibleExternalImageFallback(firstFailure, badgeUrl)).toBe(
        false,
      );
      expect(describeExternalImageFallback(firstFailure, badgeUrl)).toBe(
        "fallback-image-loading",
      );
      expect(pendingExternalFallbackImage(firstFailure, badgeUrl)).toBe(img);
      expect(pendingExternalFallbackImage(firstFailure, copyUrl)).toBeNull();
      complete = true;
      expect(pendingExternalFallbackImage(firstFailure, badgeUrl)).toBeNull();
      selectedUrl = badgeUrl;
      expect(describeExternalImageFallback(firstFailure, badgeUrl)).toBe(
        "fallback-image-selection-pending",
      );
      selectedUrl = null;
      expect(describeExternalImageFallback(firstFailure, badgeUrl)).toBe(
        "fallback-image-load-failed",
      );
      img.src = "/other-badge.svg";
      expect(describeExternalImageFallback(firstFailure, badgeUrl)).toBe(
        "fallback-image-source-replaced",
      );
      img.src = copyUrl;
      decoded = true;
      img.dispatchEvent(new win.Event("load"));
      expect(hasVisibleExternalImageFallback(replayedFailure)).toBe(true);
      expect(hasVisibleExternalImageFallback(firstFailure, badgeUrl)).toBe(
        true,
      );
      // Without the failed URL only the recorded event itself matches.
      expect(hasVisibleExternalImageFallback(firstFailure)).toBe(false);
      // The self-hosted copy failing on the same element stays a warning.
      const copyFailure = new win.Event("error");
      img.dispatchEvent(copyFailure);
      expect(hasVisibleExternalImageFallback(copyFailure, copyUrl)).toBe(false);
      // A hidden fallback never counts.
      img.style.visibility = "hidden";
      expect(hasVisibleExternalImageFallback(firstFailure, badgeUrl)).toBe(
        false,
      );
      const anotherFallback = win.document.createElement("span");
      anotherFallback.style.visibility = "visible";
      anotherFallback.getClientRects = wrapper.getClientRects;
      win.document.body.append(anotherFallback);
      recordExternalImageFallback(copyFailure, anotherFallback, copyUrl);
      expect(hasVisibleExternalImageFallback(copyFailure, copyUrl)).toBe(true);
      expect(hasVisibleExternalImageFallback(firstFailure, badgeUrl)).toBe(
        false,
      );
      wrapper.remove();
      expect(hasVisibleExternalImageFallback(firstFailure, badgeUrl)).toBe(
        true,
      );
    } finally {
      for (const [key, descriptor] of Object.entries(saved)) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      }
    }
  });
});

describe("externalFallbackCopyDecoded (prod 3A6zoOu_8NZ8t4sE)", () => {
  it("accepts a decoded sibling copy even when the footer is not displayed", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const win = dom.window;
    const saved = Object.getOwnPropertyDescriptor(
      globalThis,
      "HTMLImageElement",
    );
    Object.defineProperty(globalThis, "HTMLImageElement", {
      configurable: true,
      writable: true,
      value: win.HTMLImageElement,
    });
    try {
      const badgeUrl = "https://badges.example.net/badge.png";
      const footer = win.document.createElement("div");
      footer.style.display = "none";
      const hotlink = win.document.createElement("img");
      hotlink.src = badgeUrl;
      const copy = win.document.createElement("img");
      copy.src = "https://app.example.com/images/badges/copy.png";
      footer.append(hotlink, copy);
      win.document.body.append(footer);
      const failure = new win.Event("error");
      hotlink.dispatchEvent(failure);
      recordExternalImageFallback(failure, copy, badgeUrl);
      // Copy still loading
      expect(externalFallbackCopyDecoded(failure, badgeUrl)).toBe(false);
      Object.defineProperty(copy, "complete", { value: true });
      Object.defineProperty(copy, "currentSrc", { value: copy.src });
      Object.defineProperty(copy, "naturalWidth", { value: 175 });
      expect(externalFallbackCopyDecoded(failure, badgeUrl)).toBe(true);
      expect(describeExternalImageFallback(failure, badgeUrl)).toBe(
        "fallback-without-layout-box",
      );
      copy.remove();
      expect(externalFallbackCopyDecoded(failure, badgeUrl)).toBe(false);
    } finally {
      if (saved) {
        Object.defineProperty(globalThis, "HTMLImageElement", saved);
      } else {
        Reflect.deleteProperty(globalThis, "HTMLImageElement");
      }
    }
  });
});

describe("failedExternalFallbackCopy (prod 3A6zoOu_8NZ8t4sE 12-19)", () => {
  it("returns the copy only once it finished without decoding", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const win = dom.window;
    const saved = Object.getOwnPropertyDescriptor(
      globalThis,
      "HTMLImageElement",
    );
    Object.defineProperty(globalThis, "HTMLImageElement", {
      configurable: true,
      writable: true,
      value: win.HTMLImageElement,
    });
    try {
      const badgeUrl = "https://badges.example.net/badge.svg";
      const wrapper = win.document.createElement("span");
      const image = win.document.createElement("img");
      image.src = badgeUrl;
      wrapper.append(image);
      win.document.body.append(wrapper);
      const failure = new win.Event("error");
      image.dispatchEvent(failure);
      // The component swaps the same <img> to the self-hosted copy.
      image.src = "https://app.example.com/images/badges/copy.svg";
      recordExternalImageFallback(failure, wrapper, badgeUrl);
      Object.defineProperty(image, "complete", {
        configurable: true,
        value: false,
      });
      expect(failedExternalFallbackCopy(failure, badgeUrl)).toBeNull();
      Object.defineProperty(image, "complete", {
        configurable: true,
        value: true,
      });
      Object.defineProperty(image, "naturalWidth", {
        configurable: true,
        value: 0,
      });
      expect(failedExternalFallbackCopy(failure, badgeUrl)).toBe(image);
      Object.defineProperty(image, "naturalWidth", {
        configurable: true,
        value: 120,
      });
      expect(failedExternalFallbackCopy(failure, badgeUrl)).toBeNull();
    } finally {
      if (saved) {
        Object.defineProperty(globalThis, "HTMLImageElement", saved);
      } else {
        Reflect.deleteProperty(globalThis, "HTMLImageElement");
      }
    }
  });
});

describe("reloadFailedResource (prod IgBex9hSYKNbZGQB)", () => {
  it("removes and restores src on img so Blink does not no-op the retry", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const win = dom.window;
    const originalMedia = Object.getOwnPropertyDescriptor(
      globalThis,
      "HTMLMediaElement",
    );
    Object.defineProperty(globalThis, "HTMLMediaElement", {
      configurable: true,
      writable: true,
      value: win.HTMLMediaElement,
    });
    try {
      const img = win.document.createElement("img");
      img.setAttribute("src", "/images/unbottled-icon-white.png");
      const ops: string[] = [];
      const realRemove = img.removeAttribute.bind(img);
      const realSet = img.setAttribute.bind(img);
      img.removeAttribute = (name: string): void => {
        ops.push(`remove:${name}`);
        realRemove(name);
      };
      img.setAttribute = (name: string, value: string): void => {
        ops.push(`set:${name}=${value}`);
        realSet(name, value);
      };

      reloadFailedResource(img);
      expect(ops).toEqual([
        "remove:src",
        "set:src=/images/unbottled-icon-white.png",
      ]);
      expect(img.getAttribute("src")).toBe("/images/unbottled-icon-white.png");
    } finally {
      if (originalMedia) {
        Object.defineProperty(globalThis, "HTMLMediaElement", originalMedia);
      } else {
        Reflect.deleteProperty(globalThis, "HTMLMediaElement");
      }
      dom.window.close();
    }
  });
});

it("counts the failed players of the page beside the failed one (prod _iaqIGhAZC2NMCZl)", () => {
  const dom = new JSDOM(
    "<!doctype html><html><body><video></video><audio></audio><video></video></body></html>",
  );
  const players = [
    ...dom.window.document.querySelectorAll<HTMLMediaElement>("video, audio"),
  ];
  const ranges = { length: 1, start: () => 0, end: () => 4.5 };
  for (const [index, player] of players.entries()) {
    Object.defineProperty(player, "error", {
      value: index < 2 ? { code: 3 } : null,
    });
    Object.defineProperty(player, "duration", { value: Number.NaN });
    Object.defineProperty(player, "buffered", { value: ranges });
  }
  expect(players.map((player) => pageMediaEvidence(player))[0]).toEqual({
    players: 3,
    playersFailed: 2,
    durationSeconds: null,
    bufferedSeconds: 4.5,
  });
  dom.window.close();
});
