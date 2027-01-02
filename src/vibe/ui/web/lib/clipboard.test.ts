import { afterEach, beforeEach, expect, it, mock } from "bun:test";

import type { EndpointLogger } from "../../../logger/types";
import { copyImageToClipboard, copyToClipboard } from "./clipboard";

const browserGlobals = [
  { target: globalThis, name: "document" },
  { target: globalThis, name: "isSecureContext" },
  { target: globalThis, name: "window" },
  { target: navigator, name: "clipboard" },
  { target: navigator, name: "userActivation" },
  { target: navigator, name: "userAgent" },
  { target: globalThis, name: "location" },
  { target: globalThis, name: "ClipboardItem" },
  { target: globalThis, name: "createImageBitmap" },
  { target: globalThis, name: "fetch" },
].map(({ target, name }) => ({
  target,
  name,
  descriptor: Object.getOwnPropertyDescriptor(target, name),
}));

const activation = { isActive: true };
const hasFocus = mock(() => true);
const writeText = mock<(text: string) => Promise<void>>();
const warn = mock<EndpointLogger["warn"]>();
const logger: EndpointLogger = {
  info: () => undefined,
  warn,
  error: () => undefined,
  vibe: () => undefined,
  debug: () => undefined,
  isDebugEnabled: false,
};

beforeEach(() => {
  activation.isActive = true;
  hasFocus.mockReset().mockReturnValue(true);
  writeText.mockReset().mockResolvedValue(undefined);
  warn.mockClear();
  Object.defineProperties(globalThis, {
    document: {
      configurable: true,
      value: { hasFocus, visibilityState: "visible" },
    },
    isSecureContext: { configurable: true, value: true },
  });
  Object.defineProperties(navigator, {
    clipboard: { configurable: true, value: { writeText } },
    userActivation: { configurable: true, value: activation },
  });
});

afterEach(() => {
  for (const { target, name, descriptor } of browserGlobals) {
    if (descriptor) {
      Object.defineProperty(target, name, descriptor);
    } else {
      Reflect.deleteProperty(target, name);
    }
  }
});

it("reports a missing clipboard write method without copying", async () => {
  Object.defineProperty(navigator, "clipboard", { value: undefined });

  expect(await copyToClipboard("fixture", logger)).toBe(false);
  expect(writeText).not.toHaveBeenCalled();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledWith(
    "Clipboard write failed",
    expect.objectContaining({
      operation: "copyToClipboard",
      isSecureContext: true,
      clipboardWriteTextAvailable: false,
      errorName: "NotSupportedError",
    }),
  );
});

it("reports a code write rejection using focus and activation at click time", async () => {
  const attempt = Promise.withResolvers<void>();
  writeText.mockReturnValueOnce(attempt.promise);
  const copying = copyToClipboard("fixture text", logger, "CodeBlock");
  hasFocus.mockReturnValue(false);
  activation.isActive = false;
  attempt.reject(new DOMException("fixture text", "NotAllowedError"));

  expect(await copying).toBe(false);
  expect(writeText).toHaveBeenCalledWith("fixture text");
  expect(warn.mock.calls).toEqual([
    [
      "Code block copy failed",
      {
        operation: "copyCode",
        component: "CodeBlock",
        isSecureContext: true,
        documentFocused: true,
        documentVisible: true,
        isEmbeddedDocument: null,
        userActivationActive: true,
        clipboardWriteTextAvailable: true,
        errorName: "NotAllowedError",
        refusalDetail: {
          focusedAtFailure: false,
          visibilityAtFailure: "visible",
          userActivationAtFailure: false,
          legacyCopyAvailable: false,
          focusRetry: "not-needed",
          permission: "unsupported",
          clipboardWriteAllowedByPolicy: null,
        },
      },
    ],
  ]);
});

it("reports success only when the browser completes the write", async () => {
  expect(await copyToClipboard("fixture", logger, "CodeSnippet")).toBe(true);
  expect(writeText).toHaveBeenCalledWith("fixture");
  expect(warn).not.toHaveBeenCalled();
});

function mockLegacyClipboard(): {
  execCommand: ReturnType<typeof mock<() => boolean>>;
  removed: ReturnType<typeof mock<() => void>>;
} {
  const removed = mock(() => undefined);
  const fakeTextarea = {
    value: "",
    style: { position: "", top: "", left: "", opacity: "" },
    setAttribute: mock(() => undefined),
    focus: mock(() => undefined),
    select: mock(() => undefined),
    setSelectionRange: mock(() => undefined),
    remove: removed,
  };
  const execCommand = mock(() => true);
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      hasFocus,
      visibilityState: "visible",
      activeElement: null,
      body: { appendChild: mock(() => undefined) },
      createElement: mock(() => fakeTextarea),
      execCommand,
    },
  });
  return { execCommand, removed };
}

it("recovers via execCommand copy when navigator.clipboard.writeText rejects", async () => {
  writeText.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
  const { execCommand, removed } = mockLegacyClipboard();

  expect(
    await copyToClipboard("copied fallback", logger, {
      component: "CopyButton",
      operation: "copyMessageContent",
    }),
  ).toBe(true);
  expect(execCommand).toHaveBeenCalledWith("copy");
  expect(removed).toHaveBeenCalledTimes(1);
  expect(warn).not.toHaveBeenCalled();
});

it("copies synchronously when only the legacy clipboard is available", async () => {
  Object.defineProperty(navigator, "clipboard", { value: undefined });
  const { execCommand, removed } = mockLegacyClipboard();

  const result = copyToClipboard("fixture", logger);
  expect(execCommand).toHaveBeenCalledWith("copy");
  expect(await result).toBe(true);
  expect(removed).toHaveBeenCalledTimes(1);
  expect(warn).not.toHaveBeenCalled();
});

it("tries synchronous execCommand copy before awaiting writeText when document is unfocused (cDPS9eI3R32Ld-6s)", async () => {
  hasFocus.mockReturnValue(false);
  writeText.mockRejectedValue(
    new DOMException("Document is not focused.", "NotAllowedError"),
  );
  const removed = mock(() => undefined);
  const focus = mock(() => undefined);
  const fakeTextarea = {
    value: "",
    style: {
      position: "",
      top: "",
      left: "",
      width: "",
      height: "",
      opacity: "",
      pointerEvents: "",
    },
    setAttribute: mock(() => undefined),
    focus,
    select: mock(() => undefined),
    setSelectionRange: mock(() => undefined),
    remove: removed,
  };
  const execCommand = mock(() => true);
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      hasFocus,
      visibilityState: "visible",
      activeElement: null,
      body: { appendChild: mock(() => undefined) },
      createElement: mock(() => fakeTextarea),
      execCommand,
    },
  });

  expect(await copyToClipboard("const x = 1;", logger, "CodeBlock")).toBe(true);
  expect(execCommand).toHaveBeenCalledWith("copy");
  expect(writeText).not.toHaveBeenCalled();
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(removed).toHaveBeenCalledTimes(1);
  expect(warn).not.toHaveBeenCalled();
});

it("logs a single attributed warning when caller passes component context and copy fails", async () => {
  Object.defineProperty(document, "featurePolicy", {
    value: {
      features: () => ["clipboard-write"],
      allowsFeature: () => false,
    },
  });
  writeText.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));

  expect(
    await copyToClipboard("fixture", logger, {
      component: "CopyButton",
      operation: "copyMessageContent",
    }),
  ).toBe(false);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledWith(
    "Clipboard write failed",
    expect.objectContaining({
      component: "CopyButton",
      operation: "copyMessageContent",
      errorName: "NotAllowedError",
      refusalDetail: expect.objectContaining({
        clipboardWriteAllowedByPolicy: false,
      }),
    }),
  );
});

it("takes focus back from browser UI and writes once more (prod LYXA7wOHtGmAiLFL)", async () => {
  const focus = mock(() => {
    hasFocus.mockReturnValue(true);
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { focus },
  });
  hasFocus.mockReturnValue(false);
  writeText.mockRejectedValueOnce(
    new DOMException("Document is not focused.", "NotAllowedError"),
  );

  expect(await copyToClipboard("sk-fixture", logger)).toBe(true);
  expect(focus).toHaveBeenCalledTimes(1);
  expect(writeText).toHaveBeenCalledTimes(2);
  expect(warn).not.toHaveBeenCalled();
});

it("says the focus retry failed when the second write is refused too", async () => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { focus: mock(() => undefined) },
  });
  hasFocus.mockReturnValue(false);
  writeText.mockRejectedValue(
    new DOMException("Document is not focused.", "NotAllowedError"),
  );

  expect(await copyToClipboard("sk-fixture", logger)).toBe(false);
  expect(writeText).toHaveBeenCalledTimes(2);
  expect(warn).toHaveBeenCalledWith(
    "Clipboard write failed",
    expect.objectContaining({
      errorName: "NotAllowedError",
      refusalDetail: expect.objectContaining({ focusRetry: "failed" }),
    }),
  );
});

it("copies a WebP image as PNG, the only image type the clipboard accepts", async () => {
  // Prod XVbXmDFexyeaSnlo: writing the WebP blob as-is always failed with
  // "Type image/webp not supported on write" and the user got the URL.
  const written: Record<string, Blob>[] = [];
  const png = new Blob(["png"], { type: "image/png" });
  const drawImage = mock(() => undefined);
  const close = mock(() => undefined);
  Object.defineProperties(globalThis, {
    document: {
      configurable: true,
      value: {
        hasFocus,
        visibilityState: "visible",
        createElement: () => ({
          width: 0,
          height: 0,
          getContext: () => ({ drawImage }),
          toBlob: (done: (blob: Blob | null) => void, type: string) => {
            expect(type).toBe("image/png");
            done(png);
          },
        }),
      },
    },
    fetch: {
      configurable: true,
      value: () =>
        Promise.resolve(
          new Response(new Blob(["webp"], { type: "image/webp" })),
        ),
    },
    createImageBitmap: {
      configurable: true,
      value: () => Promise.resolve({ width: 4, height: 3, close }),
    },
    ClipboardItem: {
      configurable: true,
      value: class {
        constructor(readonly items: Record<string, Promise<Blob>>) {}
      },
    },
  });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText,
      write: async (
        items: { items: Record<string, Promise<Blob>> }[],
      ): Promise<void> => {
        for (const item of items) {
          const entry: Record<string, Blob> = {};
          for (const [type, blob] of Object.entries(item.items)) {
            entry[type] = await blob;
          }
          written.push(entry);
        }
      },
    },
  });

  expect(
    await copyImageToClipboard("https://example.com/image.webp", logger),
  ).toBe(true);
  expect(written).toEqual([{ "image/png": png }]);
  expect(drawImage).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
  expect(writeText).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});

it("names the picture's own failure behind Safari's refusal, and who asked for the copy (prod YlidOKDde4gziZtz)", async () => {
  Object.defineProperties(globalThis, {
    fetch: {
      configurable: true,
      value: () => Promise.reject(new TypeError("Load failed")),
    },
    ClipboardItem: {
      configurable: true,
      value: class {
        constructor(readonly items: Record<string, Promise<Blob>>) {}
      },
    },
  });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText,
      write: async (
        items: { items: Record<string, Promise<Blob>> }[],
      ): Promise<void> => {
        try {
          await items[0]?.items["image/png"];
        } catch {
          return Promise.reject(
            new DOMException("Clipboard denied", "NotAllowedError"),
          );
        }
        return undefined;
      },
    },
  });

  await copyImageToClipboard("https://example.com/image.webp", logger, {
    component: "MediaActions",
  });
  expect(warn).toHaveBeenCalledWith(
    "Clipboard image write failed, falling back to URL text",
    expect.objectContaining({
      component: "MediaActions",
      errorName: "NotAllowedError",
      imageStatus: null,
      imageFailure: "TypeError: Load failed",
    }),
  );
});

/** Safari: the next write cancels the pending one, and text needs the click itself. */
function mockSafariClipboard(): {
  pictures: Map<string, PromiseWithResolvers<Response>>;
  written: Blob[];
  click: <T>(run: () => T) => T;
} {
  const pictures = new Map<string, PromiseWithResolvers<Response>>();
  const written: Blob[] = [];
  let inClick = false;
  let cancelPending: (() => void) | undefined;
  const refusal = (): DOMException =>
    new DOMException("Clipboard denied", "NotAllowedError");
  Object.defineProperties(globalThis, {
    fetch: {
      configurable: true,
      value: (url: string) => {
        const picture = Promise.withResolvers<Response>();
        pictures.set(url, picture);
        return picture.promise;
      },
    },
    ClipboardItem: {
      configurable: true,
      value: class {
        constructor(readonly items: Record<string, Promise<Blob>>) {}
      },
    },
  });
  writeText.mockImplementation(() =>
    inClick ? Promise.resolve() : Promise.reject(refusal()),
  );
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText,
      write: (items: { items: Record<string, Promise<Blob>> }[]) => {
        if (!inClick) {
          return Promise.reject(refusal());
        }
        cancelPending?.();
        const write = Promise.withResolvers<void>();
        cancelPending = (): void => write.reject(refusal());
        void items[0]?.items["image/png"]?.then((png) => {
          written.push(png);
          write.resolve();
          return undefined;
        });
        return write.promise;
      },
    },
  });
  return {
    pictures,
    written,
    click: (run) => {
      inClick = true;
      try {
        return run();
      } finally {
        inClick = false;
      }
    },
  };
}

function pngAnswer(): Response {
  return new Response(new Blob(["png"], { type: "image/png" }));
}

it("joins the running copy when a slow picture is clicked twice (prod YlidOKDde4gziZtz)", async () => {
  const { pictures, written, click } = mockSafariClipboard();
  const url = "https://example.com/slow.png";

  const first = click(() => copyImageToClipboard(url, logger));
  const second = click(() => copyImageToClipboard(url, logger));
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  pictures.get(url)?.resolve(pngAnswer());

  expect(await Promise.all([first, second])).toEqual([true, true]);
  expect(written).toHaveLength(1);
  expect(warn).not.toHaveBeenCalled();

  // A later click copies again.
  const third = click(() => copyImageToClipboard(url, logger));
  pictures.get(url)?.resolve(pngAnswer());
  expect(await third).toBe(true);
  expect(written).toHaveLength(2);
});

it("leaves the clipboard to the picture that was copied last", async () => {
  const { pictures, written, click } = mockSafariClipboard();
  const older = click(() =>
    copyImageToClipboard("https://example.com/older.png", logger),
  );
  const newer = click(() =>
    copyImageToClipboard("https://example.com/newer.png", logger),
  );

  expect(await older).toBe(false);
  expect(writeText).not.toHaveBeenCalled();
  pictures.get("https://example.com/newer.png")?.resolve(pngAnswer());
  expect(await newer).toBe(true);
  expect(written).toHaveLength(1);
  expect(warn).not.toHaveBeenCalled();
});

it("copies the address in a browser that takes no pictures", async () => {
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    value: () => Promise.resolve(pngAnswer()),
  });
  Reflect.deleteProperty(globalThis, "ClipboardItem");
  const url = "https://example.com/image.png";

  expect(await copyImageToClipboard(url, logger)).toBe(true);
  expect(writeText).toHaveBeenCalledWith(url);
});

it("keeps a failed image fetch handled when the clipboard rejects before reading it", async () => {
  const image = Promise.withResolvers<Response>();
  const write = mock(() =>
    Promise.reject(new DOMException("Clipboard denied", "NotAllowedError")),
  );
  Object.defineProperties(globalThis, {
    fetch: { configurable: true, value: () => image.promise },
    ClipboardItem: { configurable: true, value: class {} },
  });
  Object.defineProperty(navigator, "clipboard", {
    value: { write, writeText },
  });

  const url = "https://example.com/image.webp";
  expect(await copyImageToClipboard(url, logger)).toBe(true);
  expect(writeText).toHaveBeenCalledWith(url);
  image.reject(new TypeError("Image fetch failed"));
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  expect(warn).toHaveBeenCalledTimes(1);
});

it("copies synchronously while the click still counts when the write hangs (prod QvH8DDD6GsZmItmk)", async () => {
  const { execCommand } = mockLegacyClipboard();
  const attempt = Promise.withResolvers<void>();
  writeText.mockReturnValueOnce(attempt.promise);

  expect(await copyToClipboard("fixture", logger)).toBe(true);
  expect(execCommand).toHaveBeenCalledTimes(1);

  attempt.reject(new DOMException("denied", "NotAllowedError"));
  await Promise.resolve();
  expect(warn).not.toHaveBeenCalled();
});

it("waits for a hanging write when the click no longer counts", async () => {
  const { execCommand } = mockLegacyClipboard();
  activation.isActive = false;
  const attempt = Promise.withResolvers<void>();
  writeText.mockReturnValueOnce(attempt.promise);
  setTimeout(() => attempt.resolve(), 1100);

  expect(await copyToClipboard("fixture", logger)).toBe(true);
  expect(execCommand).not.toHaveBeenCalled();
});

it("copies the address inside the click where pictures cannot be copied (prod 8yUt-2knqmzFk8nV)", async () => {
  Object.defineProperty(navigator, "userAgent", {
    configurable: true,
    value:
      "Mozilla/5.0 (Android 17; Mobile; rv:162.0) Gecko/162.0 Firefox/162.0",
  });
  const write = mock(() => Promise.resolve());
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText, write },
  });

  Object.defineProperty(globalThis, "location", {
    configurable: true,
    value: { href: "https://example.com/threads/1" },
  });

  const copying = copyImageToClipboard("/files/image.webp", logger);
  expect(writeText).toHaveBeenCalledWith(
    "https://example.com/files/image.webp",
  );
  expect(await copying).toBe(true);
  expect(write).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});
