export function scrollToTop(behavior: ScrollBehavior = "smooth"): void {
  window.scrollTo({ top: 0, behavior });
}

export function getScrollX(): number {
  return window.scrollX;
}

export function getScrollY(): number {
  return window.scrollY;
}

export function scrollToPosition(
  x: number,
  y: number,
  behavior: ScrollBehavior = "auto",
): void {
  window.scrollTo({ left: x, top: y, behavior });
}

export function triggerPrint(): void {
  window.print();
}

export const supportsPrint = true;

const PRINT_FRAME_ID = "vibe-print-frame";

/**
 * Prints one element on its own sheet, hidden or not, on white. It is copied
 * into a frame, because the page around it would be printed too.
 */
export async function printElement(id: string, title: string): Promise<void> {
  const source = document.getElementById(id);
  // The last frame stays until now: some browsers print after the call.
  document.getElementById(PRINT_FRAME_ID)?.remove();
  const frame = document.createElement("iframe");
  frame.id = PRINT_FRAME_ID;
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;width:0;height:0;border:0;visibility:hidden";
  document.body.append(frame);
  const sheet = frame.contentDocument;
  if (!source || !sheet) {
    return;
  }
  const { documentElement } = document;
  sheet.documentElement.lang = documentElement.lang;
  sheet.documentElement.className = documentElement.className;
  sheet.documentElement.classList.remove("dark");
  // The name of the file where somebody prints into a PDF.
  sheet.title = title;
  const loaded: Promise<void>[] = [];
  for (const style of document.querySelectorAll(
    'link[rel="stylesheet"], style',
  )) {
    const copy = sheet.importNode(style, true);
    if (style instanceof HTMLLinkElement) {
      loaded.push(
        new Promise((resolve) => {
          copy.addEventListener("load", () => resolve(), { once: true });
          copy.addEventListener("error", () => resolve(), { once: true });
        }),
      );
    }
    sheet.head.append(copy);
  }
  const copy = sheet.importNode(source, true);
  copy.classList.remove("hidden");
  sheet.body.append(copy);
  await Promise.all(loaded);
  frame.contentWindow?.print();
}

export function getReferrer(): string {
  return document.referrer;
}

/**
 * Where this document sits in the tab's session history: `history.length`
 * plus the Navigation API's entry index and opaque per-entry key where the
 * browser has it. A reload keeps the entry key; a back/forward move changes
 * it and the index.
 */
export function getHistoryPosition(): {
  length: number | null;
  index: number | null;
  entryKey: string | null;
} {
  const entry =
    typeof window.navigation === "undefined"
      ? null
      : window.navigation.currentEntry;
  return {
    length: typeof history === "undefined" ? null : history.length,
    index: entry ? entry.index : null,
    entryKey: entry ? entry.key : null,
  };
}

/**
 * Paths this tab showed before the current page, newest first, as far as the
 * browser tells: the Navigation API's entries, else the referrer.
 */
export function getPreviousPaths(): string[] {
  const { navigation } = window;
  if (typeof navigation !== "undefined") {
    const index = navigation.currentEntry?.index ?? 0;
    const paths = navigation
      .entries()
      .slice(0, index)
      .toReversed()
      .flatMap((entry) => (entry.url ? [new URL(entry.url).pathname] : []));
    if (paths.length > 0) {
      return paths;
    }
  }
  const { referrer } = document;
  return referrer && new URL(referrer).origin === window.location.origin
    ? [new URL(referrer).pathname]
    : [];
}

export function getDocumentScrollHeight(): number {
  return document.documentElement.scrollHeight;
}

export function getDocumentBody(): HTMLElement {
  return document.body;
}

export function getCurrentScript(): HTMLScriptElement | null {
  const script = globalThis.document?.currentScript;
  return script && "src" in script ? script : null;
}

/** The page as markup; null where there is no document. */
export function getDocumentHtml(): string | null {
  return globalThis.document?.documentElement?.outerHTML ?? null;
}

/** The text of every inline script in the page; null where there is no document. */
export function getInlineScripts(): string[] | null {
  const scripts = globalThis.document?.querySelectorAll("script:not([src])");
  return scripts
    ? Array.from(scripts, (script) => script.textContent ?? "")
    : null;
}

export function getElementById(id: string): HTMLElement | null {
  return globalThis.document?.getElementById(id) ?? null;
}

export function querySelector<T extends Element = Element>(
  selector: string,
  guard?: (el: Element) => el is T,
): T | null {
  const el = document.querySelector<T>(selector);
  if (!el) {
    return null;
  }
  return guard ? (guard(el) ? el : null) : el;
}

export function addDocumentListener<K extends keyof DocumentEventMap>(
  event: K,
  handler: (e: DocumentEventMap[K]) => void,
): () => void {
  document.addEventListener(event, handler);
  return (): void => document.removeEventListener(event, handler);
}

export function addWindowListener<K extends keyof WindowEventMap>(
  event: K,
  handler: (e: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): () => void {
  window.addEventListener(event, handler, options);
  return (): void => window.removeEventListener(event, handler, options);
}

export function getVisibilityState(): DocumentVisibilityState {
  return document.visibilityState;
}

/**
 * The current page's global window and document, for state that belongs to
 * one page (page-lifecycle.ts). Null where there is no window (SSR).
 */
export function getPageScope(): {
  window: Window;
  document: Document | null;
} | null {
  if (typeof window === "undefined") {
    return null;
  }
  return {
    window,
    document: typeof document === "undefined" ? null : document,
  };
}

/** Whether the page has keyboard focus; null where there is no document. */
export function getDocumentHasFocus(): boolean | null {
  return document.hasFocus();
}

/** Whether the keys go into a field right now. */
export function isTextEntryFocused(): boolean {
  const active = document.activeElement;
  return (
    active instanceof HTMLElement &&
    (active.isContentEditable || active.matches("input, textarea, select"))
  );
}

/** What a reload would take from the person who has this page open. */
export interface ReloadLosses {
  typedText: boolean;
  /** An open dialog with something to fill in or choose. */
  openDialog: boolean;
  /** A panel is scrolled. The browser restores only the page's own scroll. */
  scrolledPanel: boolean;
}

/** What the page's own code brings back after a reload. */
export interface ReloadKeeps {
  text: (field: { name: string; value: string }) => boolean;
  scroll: (panel: { id: string; atEnd: boolean }) => boolean;
}

const DIALOG_CONTROL = ["dialog", "alertdialog"]
  .map(
    (role) =>
      `[role='${role}'] :is(input, textarea, select, [contenteditable='true'], [role='combobox'], [role='checkbox'], [role='switch'], [role='radio'], [role='slider'])`,
  )
  .join(", ");

/** Null where there is no document. */
export function getReloadLosses(keeps: ReloadKeeps): ReloadLosses | null {
  return {
    typedText: hasTypedText(keeps.text),
    openDialog: document.querySelector(DIALOG_CONTROL) !== null,
    scrolledPanel: hasScrolledPanel(keeps.scroll),
  };
}

function hasTypedText(isKept: ReloadKeeps["text"]): boolean {
  for (const field of document.querySelectorAll<
    HTMLInputElement | HTMLTextAreaElement
  >("textarea, input")) {
    if (
      (field instanceof HTMLTextAreaElement || isTextField(field)) &&
      !field.disabled &&
      !field.readOnly &&
      field.value.trim() !== "" &&
      !isKept({ name: field.name, value: field.value })
    ) {
      return true;
    }
  }
  for (const region of document.querySelectorAll<HTMLElement>(
    "[contenteditable]:not([contenteditable='false'])",
  )) {
    if ((region.textContent ?? "").trim() !== "") {
      return true;
    }
  }
  return false;
}

function hasScrolledPanel(isKept: ReloadKeeps["scroll"]): boolean {
  for (const panel of document.body.querySelectorAll<HTMLElement>("*")) {
    if (
      panel.scrollTop > 0 &&
      panel !== document.scrollingElement &&
      !(panel instanceof HTMLTextAreaElement)
    ) {
      const left = panel.scrollHeight - panel.clientHeight - panel.scrollTop;
      if (!isKept({ id: panel.id, atEnd: left <= 1 })) {
        return true;
      }
    }
  }
  return false;
}

const TEXT_INPUT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "number",
  "password",
]);

function isTextField(input: HTMLInputElement): boolean {
  return TEXT_INPUT_TYPES.has(input.type);
}

/**
 * Media the page plays or records right now, including players that are not
 * in the document (`new Audio()` in the TTS and chat audio queues). The first
 * call starts observing `HTMLMediaElement.play()` and `getUserMedia()`: both
 * still run unchanged, the element or stream is only remembered.
 */
export interface MediaActivity {
  playing: boolean;
  recording: boolean;
}

const playedMedia = new Set<HTMLMediaElement>();
const capturedStreams = new Set<MediaStream>();
let mediaObserved = false;

export function startMediaObservation(): void {
  if (mediaObserved || typeof HTMLMediaElement === "undefined") {
    return;
  }
  mediaObserved = true;
  const prototype = HTMLMediaElement.prototype;
  const play = Reflect.get(prototype, "play");
  if (typeof play !== "function") {
    return;
  }
  prototype.play = function observedPlay(
    this: HTMLMediaElement,
  ): Promise<void> {
    playedMedia.add(this);
    return Reflect.apply(play, this, []);
  };
  const devices = navigator.mediaDevices;
  if (devices && typeof devices.getUserMedia === "function") {
    const getUserMedia = devices.getUserMedia.bind(devices);
    devices.getUserMedia = async (
      constraints?: MediaStreamConstraints,
    ): Promise<MediaStream> => {
      const stream = await getUserMedia(constraints);
      capturedStreams.add(stream);
      return stream;
    };
  }
}

export function getMediaActivity(): MediaActivity {
  startMediaObservation();
  for (const element of document.querySelectorAll<HTMLMediaElement>(
    "audio, video",
  )) {
    playedMedia.add(element);
  }
  let playing = false;
  for (const element of playedMedia) {
    if (element.paused || element.ended) {
      playedMedia.delete(element);
    } else {
      playing = true;
    }
  }
  let recording = false;
  for (const stream of capturedStreams) {
    if (stream.getTracks().some((track) => track.readyState === "live")) {
      recording = true;
    } else {
      capturedStreams.delete(stream);
    }
  }
  return { playing, recording };
}

export function getReadyState(): DocumentReadyState {
  return document.readyState;
}

export function onDOMReady(fn: () => void): void {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
): HTMLElementTagNameMap[K] {
  return document.createElement(tag);
}

export function appendToBody(el: HTMLElement): void {
  document.body.append(el);
}

export function observeRootMutations(
  callback: MutationCallback,
  options: MutationObserverInit,
): () => void {
  const mo = new MutationObserver(callback);
  mo.observe(document.documentElement, options);
  return (): void => mo.disconnect();
}

/**
 * Fetch one same-origin asset into the HTTP cache without running it
 * (`<link rel="prefetch">`, no "preloaded but not used" console notice).
 * Resolves on the link's load/error or after `limitMs`; the asset's
 * ResourceTiming entry (initiator "link") carries the evidence.
 */
export function prefetchAsset(
  href: string,
  as: string,
  limitMs: number,
): Promise<"load" | "error" | "limit" | "unsupported"> {
  return new Promise((resolve) => {
    const head = typeof document === "undefined" ? null : document.head;
    if (!head) {
      resolve("unsupported");
      return;
    }
    const link = document.createElement("link");
    const finish = (outcome: "load" | "error" | "limit"): void => {
      clearTimeout(limit);
      link.remove();
      resolve(outcome);
    };
    const limit = setTimeout(() => finish("limit"), limitMs);
    link.rel = "prefetch";
    link.as = as;
    link.href = href;
    link.addEventListener("load", () => finish("load"), { once: true });
    link.addEventListener("error", () => finish("error"), { once: true });
    head.append(link);
  });
}

/**
 * Load one stylesheet into the cache without applying it to the screen.
 * `onLink` gets the element before the load starts, so that its error event
 * can be told from a failure of the page.
 */
export function loadStylesheetUnapplied(
  href: string,
  onLink: (link: EventTarget) => void,
): Promise<"load" | "error" | "unsupported"> {
  return new Promise((resolve) => {
    const head = typeof document === "undefined" ? null : document.head;
    if (!head) {
      resolve("unsupported");
      return;
    }
    const link = document.createElement("link");
    onLink(link);
    const finish = (outcome: "load" | "error"): void => {
      link.remove();
      resolve(outcome);
    };
    link.rel = "stylesheet";
    link.media = "print";
    // The full address: React adopts a stylesheet whose written address is the
    // one it is about to add, and this one is removed again.
    link.href = new URL(href, document.baseURI).href;
    link.addEventListener("load", () => finish("load"), { once: true });
    link.addEventListener("error", () => finish("error"), { once: true });
    head.append(link);
  });
}

/**
 * Replace the browser's HTTP cache entry for one same-origin static asset
 * (`cache: "reload"`). A truncated immutable chunk the browser cached as
 * complete is otherwise served from cache on every reload for a year.
 * Resolves "load" when a full 2xx body arrived, else "error"/"limit".
 */
export function refreshCachedAsset(
  href: string,
  limitMs: number,
): Promise<"load" | "error" | "limit" | "unsupported"> {
  if (typeof fetch !== "function" || typeof AbortController !== "function") {
    return Promise.resolve("unsupported");
  }
  const controller = new AbortController();
  const limit = setTimeout(() => controller.abort(), limitMs);
  // oxlint-disable-next-line restricted/no-raw-fetch -- static asset cache refresh, not an endpoint
  return fetch(href, {
    cache: "reload",
    credentials: "same-origin",
    signal: controller.signal,
  })
    .then(async (response): Promise<"load" | "error"> => {
      if (!response.ok) {
        return "error";
      }
      // Read the body so the cache entry is written completely.
      await response.arrayBuffer();
      return "load";
    })
    .catch((): "error" | "limit" =>
      controller.signal.aborted ? "limit" : "error",
    )
    .finally(() => clearTimeout(limit));
}
