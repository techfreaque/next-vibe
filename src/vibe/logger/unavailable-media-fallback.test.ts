/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import {
  hasVisibleExternalImageFallback,
  isUnavailableMediaFallback,
  recordExternalImageFallback,
  recordUnavailableMediaFallback,
} from "./client-context";
import {
  isHandledExternalImagePreviewFallback,
  isHandledStoredMediaRefusal,
} from "./global-error-listeners";

const visibleRects = (): DOMRectList => {
  const rect = {
    x: 0,
    y: 0,
    width: 300,
    height: 40,
    top: 0,
    right: 300,
    bottom: 40,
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

describe("unavailable media placeholder (prod oal6Kub_D8BflfOX)", () => {
  it("counts a deleted thread file's 404 answered by the visible placeholder", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const win = dom.window;
    const saved = Object.getOwnPropertyDescriptor(
      globalThis,
      "getComputedStyle",
    );
    Object.defineProperty(globalThis, "getComputedStyle", {
      configurable: true,
      writable: true,
      value: win.getComputedStyle.bind(win),
    });
    try {
      const img = win.document.createElement("img");
      img.setAttribute(
        "src",
        "https://app.example.com/api/en-GLOBAL/vibe/agent/chat/threads/files/t/f.png",
      );
      win.document.body.append(img);
      const failure = new win.Event("error");
      img.dispatchEvent(failure);
      // The widget swaps the image for the placeholder.
      img.remove();
      const placeholder = win.document.createElement("div");
      placeholder.getClientRects = visibleRects;
      win.document.body.append(placeholder);
      recordUnavailableMediaFallback(failure, placeholder);

      expect(isUnavailableMediaFallback(failure)).toBe(true);
      const hasVisibleFallback = hasVisibleExternalImageFallback(failure);
      expect(hasVisibleFallback).toBe(true);
      const resource = "/api/en-GLOBAL/vibe/agent/chat/threads/files/:token/:id";
      expect(
        isHandledExternalImagePreviewFallback({
          resource,
          resourceSourceKind: "absolute",
          responseStatus: 404,
          hasVisibleFallback,
        }),
      ).toBe(true);
      // A server or edge failure behind the same placeholder stays a warning.
      expect(
        isHandledExternalImagePreviewFallback({
          resource,
          resourceSourceKind: "absolute",
          responseStatus: 502,
          hasVisibleFallback,
        }),
      ).toBe(false);

      const other = new win.Event("error");
      recordExternalImageFallback(other, placeholder);
      expect(isUnavailableMediaFallback(other)).toBe(false);
    } finally {
      if (saved) {
        Object.defineProperty(globalThis, "getComputedStyle", saved);
      }
    }
  });
});

it("counts a dead player only with the signer's placeholder (prod _B6uzZKUMnx4-UiU)", () => {
  const refused = {
    storedFile: true,
    responseStatus: 0,
    placeholderShown: true,
  };
  expect(isHandledStoredMediaRefusal(refused)).toBe(true);
  expect(isHandledStoredMediaRefusal({ ...refused, responseStatus: 404 })).toBe(true);
  expect(isHandledStoredMediaRefusal({ ...refused, placeholderShown: false })).toBe(false);
  expect(isHandledStoredMediaRefusal({ ...refused, responseStatus: 502 })).toBe(false);
  expect(isHandledStoredMediaRefusal({ ...refused, storedFile: false })).toBe(false);
});
