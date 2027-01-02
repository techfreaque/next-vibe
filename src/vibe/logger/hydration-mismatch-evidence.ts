/**
 * Locates a React hydration text mismatch (#418/#423/#425) without keeping any
 * page text: the server-rendered document is read again and its text nodes are
 * compared with the live ones by structural path. The report holds the path,
 * both lengths and a coarse shape of each string (never the text), so a
 * logged-in user's names, prompts or balances never reach the error log.
 *
 * Prod 2026-12-09: untranslated #418 groups on /media-studio/image, /media-studio/sound
 * and /user/settings (Upc1ad00, CSssMuqt, _6hQmr577, ybPUQS0r, kQ3slqhd,
 * EsI1dcVL) could not be reproduced locally; the first located node names the
 * component to fix.
 *
 * Prod 2026-12-11: after #418 React throws the server DOM away and renders on
 * the client with the real viewport, so a phone (392 px) loses the desktop
 * sidebar that hydration rendered (useWindowSize hydrates with the server
 * size). Those layout nodes are "server-only" and filled all five report
 * slots, hiding the node that really differed. Same-path text changes are the
 * hydration suspects and are reported first; the browser's language and time
 * zone travel along because locale or zone dependent formatting is the usual
 * cause of a mismatch that only one visitor hits.
 */

import {
  readEdgeRequestTimingHeader,
  readEdgeTimingHeader,
} from "next-vibe/realtime/core/proxy-timing";
import {
  getDocumentBody,
  getReadyState,
  getVisibilityState,
  querySelector,
} from "next-vibe/ui/lib/dom";

import {
  chunkNavigationType,
  currentBuildId,
  readDocumentBuildId,
} from "./chunk-reload";
import { readPageBuildId } from "./page-build-header";

const SKIPPED_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
const MAX_PATH_DEPTH = 10;
const MAX_REPORTED = 5;

export type TextShape =
  | "empty"
  | "number"
  | "date-or-time"
  | "currency"
  | "short-word"
  | "text";

export interface HydrationTextDifference {
  path: string;
  kind: "changed" | "server-only" | "client-only";
  serverLength: number | null;
  clientLength: number | null;
  serverShape: TextShape | null;
  clientShape: TextShape | null;
  scriptChange?: "latin-to-han" | "latin-to-kana" | "latin-to-cyrillic";
}

export interface HydrationMismatchEvidence {
  serverTextNodes: number;
  clientTextNodes: number;
  differenceCount: number;
  /** Same path, different text: the likely hydration culprits. */
  changedCount: number;
  differences: HydrationTextDifference[];
}

/** Rank: changed text first, then nodes only one side has (layout). */
const KIND_RANK: Record<HydrationTextDifference["kind"], number> = {
  changed: 0,
  "server-only": 1,
  "client-only": 2,
};

export function textShape(text: string): TextShape {
  const value = text.trim();
  if (value === "") {
    return "empty";
  }
  if (/^[\d\s.,%+-]+$/.test(value)) {
    return "number";
  }
  if (/[$€£¥₹]\s?[\d.,]+|[\d.,]+\s?(?:[$€£¥₹]|credits?)/i.test(value)) {
    return "currency";
  }
  if (
    /\d{1,4}[:./-]\d{1,2}([:./-]\d{1,4})?/.test(value) ||
    /\b(?:ago|today|yesterday|am|pm|min|hours?|days?)\b/i.test(value)
  ) {
    return "date-or-time";
  }
  return value.length <= 12 ? "short-word" : "text";
}

// Short labels can be rewritten by a native translator without an extension
// marker or a new document lang. Report scripts without retaining the text.
const LATIN_LABEL =
  /^[\p{Script=Latin}\p{Mark}\p{Punctuation}\p{Separator}]+$/u;
const HAN_LABEL = /^[\p{Script=Han}\p{Mark}\p{Punctuation}\p{Separator}]+$/u;
const KANA_LABEL =
  /^[\p{Script=Han}\p{Script_Extensions=Hiragana}\p{Script_Extensions=Katakana}\p{Mark}\p{Punctuation}\p{Separator}]+$/u;
const CYRILLIC_LABEL =
  /^[\p{Script=Cyrillic}\p{Mark}\p{Punctuation}\p{Separator}]+$/u;
const LATIN_SCRIPT_LOCALE_PATH =
  /^\/(?:en|de|es|fr|it|pl|pt|sk|id)-[A-Za-z]+(?:\/|$)/;
const CHROME_LABEL_SELECTOR =
  "nav a, nav button, header a, header button, footer a, footer button, main > div > a, main > div > div > a, label";

function isNonLatinTranslatedLabel(text: string): boolean {
  if (text.length === 0 || text.length > 16) {
    return false;
  }
  if (HAN_LABEL.test(text) && /\p{Script=Han}/u.test(text)) {
    return true;
  }
  if (
    KANA_LABEL.test(text) &&
    /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
  ) {
    return true;
  }
  if (CYRILLIC_LABEL.test(text) && /\p{Script=Cyrillic}/u.test(text)) {
    return true;
  }
  return false;
}

/**
 * Mobile browsers like HuaweiBrowser/ArkWeb and MQQBrowser translate Latin
 * pages into Chinese/Japanese/Cyrillic in place without setting `translated-ltr`,
 * `<font>` wrappers, extension markers, or rewriting `<html lang>` (prod
 * `vwQuTVwTfb0VBGKG` / `hjFzF1eljsOc2kWP`, `wJ-6yOLJb0BF4Ncy` / `1AEJ_dTjmiP6mQsM`).
 * Inspect only short UI chrome labels (never user chat bodies) on Latin-script
 * locale routes.
 */
export function hasInPlaceChromeScriptTranslation(
  doc: Document | null | undefined,
  pathname: string | null,
): boolean {
  if (
    !doc ||
    !pathname ||
    !LATIN_SCRIPT_LOCALE_PATH.test(pathname) ||
    typeof doc.querySelectorAll !== "function"
  ) {
    return false;
  }
  let matched = 0;
  for (const element of doc.querySelectorAll(CHROME_LABEL_SELECTOR)) {
    const text = element.textContent?.trim() ?? "";
    if (isNonLatinTranslatedLabel(text)) {
      matched += 1;
      if (matched >= 3) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Whether a post-hydration DOM comparison proves an in-place translator
 * rewrote multiple short Latin labels into another script.
 */
export function hasTranslatedScriptChanges(
  evidence: HydrationMismatchEvidence,
): boolean {
  let scriptChanges = 0;
  for (const difference of evidence.differences) {
    if (
      difference.kind === "changed" &&
      difference.scriptChange !== undefined
    ) {
      scriptChanges += 1;
      if (scriptChanges >= 2) {
        return true;
      }
    }
  }
  return false;
}

function labelScriptChange(
  server: string,
  client: string,
): HydrationTextDifference["scriptChange"] {
  if (
    server.length > 48 ||
    client.length > 48 ||
    !/\p{Script=Latin}/u.test(server) ||
    !LATIN_LABEL.test(server)
  ) {
    return undefined;
  }
  if (HAN_LABEL.test(client) && /\p{Script=Han}/u.test(client)) {
    return "latin-to-han";
  }
  if (
    KANA_LABEL.test(client) &&
    /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(client)
  ) {
    return "latin-to-kana";
  }
  if (CYRILLIC_LABEL.test(client) && /\p{Script=Cyrillic}/u.test(client)) {
    return "latin-to-cyrillic";
  }
  return undefined;
}

function elementPath(element: Element | null, root: Element): string {
  const parts: string[] = [];
  let current = element;
  while (current && current !== root && parts.length < MAX_PATH_DEPTH) {
    const { tagName } = current;
    const siblings = current.parentElement
      ? [...current.parentElement.children].filter(
          (child) => child.tagName === tagName,
        )
      : [];
    const index = siblings.indexOf(current);
    parts.push(`${tagName.toLowerCase()}${index > 0 ? `[${index}]` : ""}`);
    current = current.parentElement;
  }
  return parts.toReversed().join(">");
}

const TEXTAREA_SIBLING_TAGS = new Set([
  "button",
  "div",
  "grammarly-desktop-integration",
  "grammarly-extension",
  "span",
  "textarea",
]);

/** Report composer structure without field attributes, contents, or class names. */
export function hydrationTextareaStructure(doc: Document): {
  count: number;
  fields: { path: string; siblings: string[]; grammarlyMarked: boolean }[];
} {
  const fields = [...doc.body.querySelectorAll("textarea")].filter(
    (field) => !isNextStreamingFlightTemplate(field),
  );
  return {
    count: fields.length,
    fields: fields.slice(0, MAX_REPORTED).map((field) => ({
      path: elementPath(field, doc.body),
      siblings: [...(field.parentElement?.children ?? [])]
        .slice(0, 8)
        .map(({ localName }) =>
          TEXTAREA_SIBLING_TAGS.has(localName) ? localName : "other",
        ),
      grammarlyMarked:
        (field.hasAttribute("data-gramm") &&
          field.getAttribute("data-gramm") !== "false") ||
        field.hasAttribute("data-gramm_editor"),
    })),
  };
}

function isNextStreamingFlightTemplate(element: Element): boolean {
  let current: Element | null = element;
  while (current) {
    if (
      current.tagName === "DIV" &&
      current.hasAttribute("hidden") &&
      /^S:\d+$/.test(current.id)
    ) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

/**
 * A server document parsed with DOMParser never runs Next's inline `$RC`
 * swaps, so streamed Suspense content stays in a hidden `S:n` container while
 * the fallback sits at its place. The hydrated page has the swap applied.
 * Apply it to the parsed copy so both sides compare the same tree (prod
 * incognito/new: every streamed text node showed up as client-only).
 */
function applyStreamedBoundarySwaps(doc: Document): {
  matched: number;
  applied: number;
} {
  const swaps: Array<[string, string]> = [];
  for (const script of doc.querySelectorAll("script")) {
    for (const match of (script.textContent ?? "").matchAll(
      /\$RC\("(B:\d+)","(S:\d+)"\)/g,
    )) {
      if (match[1] && match[2]) {
        swaps.push([match[1], match[2]]);
      }
    }
  }
  let applied = 0;
  for (const [boundaryId, segmentId] of swaps) {
    const marker = doc.getElementById(boundaryId);
    const segment = doc.getElementById(segmentId);
    const parent = marker?.parentNode;
    if (!marker || !segment || !parent) {
      continue;
    }
    // Remove the fallback between the opening comment and `/$`.
    let node = marker.previousSibling;
    while (node && !(node.nodeType === 8 && node.nodeValue?.startsWith("$"))) {
      node = node.previousSibling;
    }
    const closing = ((): ChildNode | null => {
      let next = marker.nextSibling;
      while (next && !(next.nodeType === 8 && next.nodeValue === "/$")) {
        next = next.nextSibling;
      }
      return next;
    })();
    if (!node || !closing) {
      continue;
    }
    while (node.nextSibling && node.nextSibling !== closing) {
      node.nextSibling.remove();
    }
    while (segment.firstChild) {
      closing.before(segment.firstChild);
    }
    segment.remove();
    applied++;
  }
  return { matched: swaps.length, applied };
}

/** Non-empty text nodes keyed by structural path plus ordinal in that parent. */
function collectText(root: Element, doc: Document): Map<string, string> {
  const result = new Map<string, string>();
  const ordinals = new Map<string, number>();
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  let node = walker.nextNode();
  while (node) {
    const text = node.textContent?.trim() ?? "";
    const parent = node.parentElement;
    if (
      text !== "" &&
      parent &&
      !SKIPPED_TAGS.has(parent.tagName) &&
      !isNextStreamingFlightTemplate(parent)
    ) {
      const path = elementPath(node.parentElement, root);
      const ordinal = ordinals.get(path) ?? 0;
      ordinals.set(path, ordinal + 1);
      result.set(`${path}#${ordinal}`, text);
    }
    node = walker.nextNode();
  }
  return result;
}

/** Compare the body text of the server-rendered document with the live one. */
export function compareHydratedText(
  server: Document,
  client: Document,
): HydrationMismatchEvidence {
  applyStreamedBoundarySwaps(server);
  return compareTextSnapshots(
    collectText(server.body, server),
    collectText(client.body, client),
  );
}

function compareTextSnapshots(
  serverText: ReadonlyMap<string, string>,
  clientText: ReadonlyMap<string, string>,
): HydrationMismatchEvidence {
  const differences: HydrationTextDifference[] = [];
  for (const [path, text] of serverText) {
    const live = clientText.get(path);
    if (live === text) {
      continue;
    }
    const scriptChange =
      live === undefined ? undefined : labelScriptChange(text, live);
    differences.push({
      path,
      kind: live === undefined ? "server-only" : "changed",
      serverLength: text.length,
      clientLength: live === undefined ? null : live.length,
      serverShape: textShape(text),
      clientShape: live === undefined ? null : textShape(live),
      ...(scriptChange ? { scriptChange } : {}),
    });
  }
  for (const [path, text] of clientText) {
    if (!serverText.has(path)) {
      differences.push({
        path,
        kind: "client-only",
        serverLength: null,
        clientLength: text.length,
        serverShape: null,
        clientShape: textShape(text),
      });
    }
  }
  // Stable sort: document order within each kind.
  const ranked = differences.toSorted(
    (a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind],
  );
  return {
    serverTextNodes: serverText.size,
    clientTextNodes: clientText.size,
    differenceCount: differences.length,
    changedCount: differences.filter((d) => d.kind === "changed").length,
    differences: ranked.slice(0, MAX_REPORTED),
  };
}

export interface HydrationClientEnvironment {
  /** Locale Intl resolves with no argument. */
  intlLocale: string | null;
  /** Time zone dates format in without an explicit timeZone. */
  timeZone: string | null;
  /** Minutes east of UTC right now. */
  utcOffsetMinutes: number;
  /** What the browser takes for now; off from the report's receive time = a wrong clock. */
  browserTime: string;
}

/** The client settings that make the same render differ from the server's. */
export function readHydrationClientEnvironment(): HydrationClientEnvironment {
  const resolved = Intl.DateTimeFormat().resolvedOptions();
  return {
    intlLocale: resolved.locale ?? null,
    timeZone: resolved.timeZone ?? null,
    utcOffsetMinutes: -new Date().getTimezoneOffset(),
    browserTime: new Date().toISOString(),
  };
}

const HYDRATION_ERROR_PATTERN = /^Minified React error #(?:418|423|425)\b/;

export function isHydrationTextMismatch(message: string): boolean {
  return HYDRATION_ERROR_PATTERN.test(message);
}

/** React #418 supplies the mismatched node kind before URL redaction. */
export function hydrationMismatchKind(
  message: string,
): "text" | "html" | "unavailable" | undefined {
  if (!/^Minified React error #418\b/.test(message)) {
    return undefined;
  }
  const query = /https:\/\/react\.dev\/errors\/418\?([^\s]+)/.exec(
    message,
  )?.[1];
  const kind = query ? new URLSearchParams(query).get("args[]") : null;
  if (kind === "text") {
    return "text";
  }
  if (kind === "HTML") {
    return "html";
  }
  return "unavailable";
}

/** Hydration is over by then; the page changes its DOM for other reasons. */
const REJECTED_DOM_WATCH_MS = 30_000;
const MAX_CHAIN_HOSTS = 4;
let rejectedDom: MutationObserver | null = null;

/**
 * React removes the server's DOM in the same task that reports #418. The
 * pending records of this observer are therefore exactly what React rejected,
 * including what an extension had changed in it. The page after the recovery,
 * which compareHydratedText reads, no longer shows that change.
 */
export function watchRejectedServerDom(): void {
  if (rejectedDom !== null || typeof MutationObserver === "undefined") {
    return;
  }
  const body = getDocumentBody();
  if (!body) {
    return;
  }
  const observer = new MutationObserver(() => undefined);
  observer.observe(body, { childList: true, subtree: true });
  rejectedDom = observer;
  setTimeout(() => observer.disconnect(), REJECTED_DOM_WATCH_MS);
}

/** Call it synchronously in the error event: the records are gone after. */
export function takeRejectedServerDom(): Element[] {
  return (rejectedDom?.takeRecords() ?? []).flatMap((record) =>
    [...record.removedNodes].filter(
      (node): node is Element => node instanceof Element,
    ),
  );
}

const XHTML = "http://www.w3.org/1999/xhtml";

/**
 * The first custom element in the DOM React rejected. Our server sends none,
 * so an extension put it there before React ran, which alone is enough for the
 * mismatch (prod jVLNRZ_OSZjqIpw2: `shark-icon-container` beside an input).
 * Next adds its own `next…` elements to the body.
 */
export function foreignCustomElement(rejected: Element[]): string | null {
  const found = rejected
    .flatMap((root) => [root, ...root.querySelectorAll("*")])
    .find(
      ({ localName, namespaceURI }) =>
        namespaceURI === XHTML &&
        localName.includes("-") &&
        !localName.startsWith("next"),
    );
  return found?.localName.slice(0, 60) ?? null;
}

/** `div>a>span` for the innermost host elements of a component stack. */
export function hostChain(componentStack: string): string | null {
  const hosts = componentStack.split("\n").flatMap((line) => {
    const host =
      /^\s*(?:at )?([a-z][a-z0-9-]*)(?:@unknown:0:0| \(<anonymous>\)|@?)\s*$/.exec(
        line,
      )?.[1];
    return host ? [host] : [];
  });
  return hosts.length === 0
    ? null
    : hosts.slice(0, MAX_CHAIN_HOSTS).toReversed().join(">");
}

/** A type, not an interface: it is logged as metadata. */
export type RejectedServerText = {
  /** Innermost elements of the component React named. */
  chain: string;
  /**
   * Elements whose place in the chain cannot be read any more: React removed
   * them without their parents (prod I-pSnSYrFyhVSfdG: 4 of 19, so the report
   * found no difference). They are compared with every such element we sent.
   */
  cutCount: number;
  /** Elements of that chain in the DOM React removed, and in a fresh one. */
  rejectedCount: number;
  serverCount: number;
  /** Those whose text the server never sent there. */
  changed: {
    path: string;
    length: number;
    shape: TextShape;
    /** Nodes inside it: a highlighter, translator, link or mask add-on. */
    inside: string[];
    serverLengths: number[];
  }[];
  /**
   * Those with the server's text between or around other nodes: an icon an
   * extension put into or beside a link has no text (prod K1ZmtfRGk9TtjWbk).
   */
  restructured: { path: string; inside: string[]; beside: string[] }[];
  /**
   * The nodes somebody else put into our markup, when they are the whole
   * difference (prod aJOWq8DA8tBEPZxv: a button in the e-mail field).
   */
  added: string[] | null;
};

const MAX_REPORTED_NODES = 12;

/** Without comments: React rewrites its own markers while the page streams. */
function nodesIn(parent: Element | null): ChildNode[] {
  return [...(parent?.childNodes ?? [])].filter(
    ({ nodeName }) => nodeName !== "#comment",
  );
}

/** Match structure within the same label so another link cannot mask a change. */
function markupSignature(element: Element): string {
  return JSON.stringify([
    element.textContent ?? "",
    ...[element.parentElement, element, ...element.querySelectorAll("*")].map(
      (parent) => nodesIn(parent).map(({ nodeName }) => nodeName),
    ),
  ]);
}

/**
 * Descendants of a removed subtree that can stand at the end of the chain,
 * as far as the subtree still shows their parents, but not the whole chain.
 */
function cutFromChain(root: Element, chain: string): Element[] {
  const hosts = chain.split(">").toReversed();
  const whole = new Set(root.querySelectorAll(chain));
  return [...root.querySelectorAll(hosts[0] ?? "")].filter((element) => {
    if (whole.has(element)) {
      return false;
    }
    let current: Element | null = element;
    for (const host of hosts) {
      if (current.localName !== host) {
        return false;
      }
      if (current === root) {
        return true;
      }
      current = current.parentElement;
      if (current === null) {
        return true;
      }
    }
    return false;
  });
}

/** `img[data-x,style]`: the names tell who added a node, values can be private. */
function describeNode(element: Element): string {
  return `${element.localName}[${element.getAttributeNames().join(",")}]`;
}

function describeNodes(parent: Element | null): string[] {
  const elements = [...(parent?.children ?? [])];
  return nodesIn(parent)
    .slice(0, MAX_REPORTED_NODES)
    .map((node) => {
      const element = elements.find((candidate) => candidate === node);
      return element ? describeNode(element) : node.nodeName;
    });
}

function classTokens(root: ParentNode): string[] {
  return [...root.querySelectorAll("[class]")].flatMap((element) => [
    ...element.classList,
  ]);
}

/**
 * What `live` holds beyond `sent`, or null as soon as anything we sent is
 * missing, moved or worded differently: that is a mismatch of our own.
 */
function nodesBeyond(sent: Element, live: Element): Element[] | null {
  const extra: Element[] = [];
  const elements = [...live.children];
  const awaited = nodesIn(sent);
  const sentElements = [...sent.children];
  for (const node of nodesIn(live)) {
    const expected = awaited[0];
    const element = elements.find((candidate) => candidate === node);
    if (expected && expected.nodeName === node.nodeName) {
      const sentElement = sentElements.find(
        (candidate) => candidate === expected,
      );
      const inside =
        element && sentElement
          ? nodesBeyond(sentElement, element)
          : expected.textContent === node.textContent
            ? []
            : null;
      if (inside !== null) {
        extra.push(...inside);
        awaited.shift();
        continue;
      }
    }
    if (!element) {
      return null;
    }
    extra.push(element);
  }
  return awaited.length === 0 ? extra : null;
}

function dataNames(root: ParentNode): string[] {
  return [...root.querySelectorAll("*")].flatMap((element) =>
    element.getAttributeNames().filter((name) => name.startsWith("data-")),
  );
}

/**
 * The page can differ between two requests, so a node counts as added by
 * somebody else only when it has classes, or without any class `data-`
 * attributes, and none of them is in our page.
 */
function nodesAddedByOthers(
  live: readonly Element[],
  sent: readonly Element[],
  server: Document,
): Element[] | null {
  const ours = new Set([...classTokens(server), ...dataNames(server)]);
  const foreign = (element: Element): boolean => {
    const classes = [...element.classList, ...classTokens(element)];
    // A password manager's icon has no class, only its own data attributes.
    const tokens =
      classes.length > 0
        ? classes
        : [
            ...element.getAttributeNames().filter((n) => n.startsWith("data-")),
            ...dataNames(element),
          ];
    return tokens.length > 0 && !tokens.some((token) => ours.has(token));
  };
  const explain = (
    element: Element | null,
    counterparts: readonly (Element | null)[],
  ): Element[] | null => {
    for (const counterpart of element ? counterparts : []) {
      const extra =
        element && counterpart ? nodesBeyond(counterpart, element) : null;
      if (extra && extra.length > 0 && extra.every(foreign)) {
        return extra;
      }
    }
    return null;
  };
  const added = new Set<Element>();
  for (const element of live) {
    const extra =
      explain(element, sent) ??
      explain(
        element.parentElement,
        sent.map(({ parentElement }) => parentElement),
      );
    if (extra === null) {
      return null;
    }
    extra.forEach((node) => added.add(node));
  }
  return added.size > 0 ? [...added] : null;
}

/** What stood in the element React rejected, without its text. */
export function compareRejectedText(
  rejected: readonly Element[],
  server: Document,
  componentStack: string,
): RejectedServerText | null {
  const chain = hostChain(componentStack);
  if (chain === null) {
    return null;
  }
  const servedElements = [...server.querySelectorAll(chain)];
  const cut = rejected.flatMap((root) =>
    cutFromChain(root, chain).map((element) => ({ element, root })),
  );
  const comparable =
    cut.length === 0
      ? servedElements
      : [...server.querySelectorAll(chain.split(">").at(-1) ?? chain)];
  const served = comparable.map((element) => element.textContent ?? "");
  const servedMarkup = new Set(comparable.map(markupSignature));
  const whole = rejected.flatMap((root) =>
    [...root.querySelectorAll(chain)].map((element) => ({ element, root })),
  );
  const found = [...whole, ...cut];
  const added = nodesAddedByOthers(
    found
      .map(({ element }) => element)
      .filter((element) => !servedMarkup.has(markupSignature(element))),
    comparable,
    server,
  );
  return {
    chain,
    cutCount: cut.length,
    added:
      added?.slice(0, MAX_REPORTED_NODES).map((node) => describeNode(node)) ??
      null,
    rejectedCount: whole.length,
    serverCount: servedElements.length,
    changed: found
      .filter(({ element }) => !served.includes(element.textContent ?? ""))
      .slice(0, MAX_REPORTED)
      .map(({ element, root }) => ({
        path: elementPath(element, root),
        length: (element.textContent ?? "").length,
        shape: textShape(element.textContent ?? ""),
        inside: describeNodes(element),
        serverLengths: served
          .slice(0, MAX_REPORTED)
          .map(({ length }) => length),
      })),
    restructured: found
      .filter(
        ({ element }) =>
          served.includes(element.textContent ?? "") &&
          !servedMarkup.has(markupSignature(element)),
      )
      .slice(0, MAX_REPORTED)
      .map(({ element, root }) => ({
        path: elementPath(element, root),
        inside: describeNodes(element),
        beside: describeNodes(element.parentElement),
      })),
  };
}

let located = false;

/**
 * Once per page load: snapshot the browser text at the failure and compare it
 * with a fresh render of that URL. The HTML reply can arrive after the next
 * navigation, when reading the live DOM would compare two different pages.
 */
export async function locateHydrationMismatch(
  url: string,
  report: (
    evidence: HydrationMismatchEvidence,
    language: { server: string | null; client: string | null },
    receipt: {
      clientReadyState: DocumentReadyState;
      clientVisibility: DocumentVisibilityState;
      clientBuildId: string | null;
      comparisonBuildId: string | null;
      comparisonEdgeNode: ReturnType<typeof readEdgeTimingHeader>;
      comparisonEdgeRequestId: ReturnType<typeof readEdgeRequestTimingHeader>;
      /** Why the compared server document has the text nodes it has. */
      serverDocument: {
        htmlLength: number;
        bodyChildren: number;
        textNodesBeforeSwaps: number;
        swapsMatched: number;
        swapsApplied: number;
        hiddenSegmentsLeft: number;
        bailoutTemplates: number;
        textareaStructure: ReturnType<typeof hydrationTextareaStructure>;
      };
      /** Translator evidence on the live document. */
      clientDocument: {
        htmlClass: string;
        translateAttr: string | null;
        fontWrapperPresent: boolean;
        htmlLang: string | null;
        textareaStructure: ReturnType<typeof hydrationTextareaStructure>;
      };
      rejectedText: RejectedServerText | null;
    },
  ) => void,
  rejection: { dom: readonly Element[]; componentStack: string } | null = null,
): Promise<void> {
  if (located || typeof document === "undefined") {
    return;
  }
  located = true;
  try {
    const body = getDocumentBody();
    if (!body) {
      return;
    }
    const clientText = collectText(body, document);
    const clientLang =
      querySelector("html")?.getAttribute("lang")?.slice(0, 35) || null;
    const clientReadyState = getReadyState();
    const clientVisibility = getVisibilityState();
    const clientBuildId = readPageBuildId(currentBuildId());
    // Translator evidence is read with the client text, before navigation.
    const root = querySelector("html");
    const clientDocument = {
      htmlClass: root?.className.slice(0, 80) ?? "",
      translateAttr: root?.getAttribute("translate") ?? null,
      fontWrapperPresent: querySelector("font") !== null,
      htmlLang: clientLang,
      textareaStructure: hydrationTextareaStructure(document),
    };
    // oxlint-disable-next-line restricted/no-raw-fetch -- own HTML document, not an endpoint
    const response = await fetch(url, {
      credentials: "same-origin",
      // After back or forward the browser hydrated its stored copy, not
      // what the server would answer now.
      cache:
        chunkNavigationType() === "back_forward" ? "force-cache" : "no-store",
      headers: { accept: "text/html" },
    });
    if (!response.ok || response.redirected) {
      return;
    }
    const html = await response.text();
    const server = new DOMParser().parseFromString(html, "text/html");
    const timing = response.headers.get("server-timing");
    const textNodesBeforeSwaps = collectText(server.body, server).size;
    const swaps = applyStreamedBoundarySwaps(server);
    const rejectedText =
      rejection === null
        ? null
        : compareRejectedText(rejection.dom, server, rejection.componentStack);
    report(
      compareTextSnapshots(collectText(server.body, server), clientText),
      {
        server: server.documentElement.lang.slice(0, 35) || null,
        client: clientLang,
      },
      {
        clientReadyState,
        clientVisibility,
        clientBuildId,
        comparisonBuildId: readPageBuildId(readDocumentBuildId(server)),
        comparisonEdgeNode: readEdgeTimingHeader(timing),
        comparisonEdgeRequestId: readEdgeRequestTimingHeader(timing),
        serverDocument: {
          htmlLength: html.length,
          textareaStructure: hydrationTextareaStructure(server),
          bodyChildren: server.body.childElementCount,
          textNodesBeforeSwaps,
          swapsMatched: swaps.matched,
          swapsApplied: swaps.applied,
          hiddenSegmentsLeft: server.querySelectorAll('div[hidden][id^="S:"]')
            .length,
          bailoutTemplates: server.querySelectorAll(
            'template[data-dgst^="BAILOUT"]',
          ).length,
        },
        clientDocument,
        rejectedText,
      },
    );
  } catch {
    // No evidence is better than a second error on the error path.
  }
}
