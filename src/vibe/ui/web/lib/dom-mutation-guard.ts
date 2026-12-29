/**
 * DOM mutation guard for page translators and DOM-rewriting extensions.
 *
 * Google Translate (Chrome's built-in translator), Edge's translator,
 * Immersive Translate, Grammarly & co. wrap or replace text nodes that React
 * owns (Google wraps every text node in `<font style="vertical-align:
 * inherit">`). React still holds the ORIGINAL node, so its next commit calls
 * `parent.insertBefore(x, staleRef)` / `parent.removeChild(staleChild)` with a
 * node whose parent is no longer `parent` -> NotFoundError -> the whole route
 * falls into the error boundary (prod: /user/signup, /user/login,
 * /subscription/overview on Chrome 156).
 *
 * `translate="no"` is not an option - users WANT to translate the page. So we
 * make the two mutation primitives tolerant instead (the well-known patch from
 * facebook/react#11538), resolving to the closest correct DOM operation:
 *  - insertBefore: if the reference node was wrapped by a foreign element that
 *    is itself a child of `this`, insert before that wrapper (same visual
 *    position); otherwise append (node stays visible, order may drift).
 *  - removeChild: remove a verified translator replacement, or remove a
 *    re-parented child from its real parent.
 *
 * The guard counts verified repairs and reports uncertain repairs with
 * bounded node and translator evidence.
 *
 * Installed once, before hydration (src/instrumentation-client.ts for Next,
 * src/generated/app-tanstack/client.tsx for TanStack). The reporter is wired
 * by LoggerProvider; events before that are buffered.
 */

import { sanitizeTelemetryUrl } from "../../../core/utils/telemetry-url";

export interface DomEnvironmentHints {
  [key: string]: string | number | boolean | null;
  /** `<html lang>` right now - translators rewrite it to the target language */
  htmlLang: string | null;
  /** Google Translate / Chrome built-in translator marks <html> with these */
  translatedClass: boolean;
  /** Count of Google Translate `<font style="vertical-align: inherit">` wrappers */
  fontWrapperCount: number;
  /** Comma-separated list of detected translator / extension DOM markers */
  extensionMarkers: string;
  /** document.referrer without query/hash */
  referrer: string | null;
}

/** DOM markers left by translators and DOM-rewriting extensions. */
const EXTENSION_MARKERS: readonly (readonly [string, string])[] = [
  ["googleTranslateFrame", "iframe.goog-te-banner-frame, .skiptranslate"],
  ["msTranslator", "[_msttexthash], [_msthash]"],
  [
    "immersiveTranslate",
    "[data-immersive-translate-walked], immersive-translate, .immersive-translate-target-wrapper",
  ],
  ["deepl", "deepl-input-controller, [data-deepl-translated]"],
  ["yandexTranslate", "[data-yandex-translate], .yt-wrapper"],
  ["quarkTranslate", ".quark-translated-font, .quark-translated-inline-font"],
  ["grammarly", "grammarly-desktop-integration, [data-gr-ext-installed]"],
  ["languageTool", "lt-toolbar, [data-lt-installed]"],
  ["darkReader", "[data-darkreader-mode], [data-darkreader-scheme]"],
  ["lastPass", "[data-lastpass-icon-root], [data-lastpass-root]"],
  ["bitwarden", "[data-bwautofill], bit-notification-bar"],
  ["nordpass", "nordpass-portal"],
];

/**
 * A `<font>` React did not create. We never render one, so its style does not
 * matter: Google and Quark mark theirs, Microsoft Translator marks the parent
 * and leaves the `<font>` plain (prod u3ixuWBsVRaPP5ts, eBml_7qBlsnK8MgL).
 */
function isTranslatorFont(node: Node | undefined): node is Element {
  return (
    node instanceof HTMLElement &&
    node.localName === "font" &&
    !isReactOwned(node)
  );
}

function isTextReplacementNode(node: Node | undefined): node is Node {
  return (
    isTranslatorFont(node) ||
    (node !== undefined && node.nodeType === Node.TEXT_NODE)
  );
}

/**
 * Firefox lists nodes a page may not touch (its own and an extension's
 * controls) in mutation records, and reading anything of them throws (prod
 * w0K8CzvN-JOjMVch). React cannot own such a node, so its record says nothing
 * about our text, but the records behind it do.
 */
function isReadable(node: Node): boolean {
  try {
    return node.nodeType > 0;
  } catch {
    return false;
  }
}

const MAX_TEXT_REPLACEMENT_HOPS = 8;

interface TextReplacementObserver {
  findReplacement: (parent: Node, text: Node) => Node | null;
  findRemovalSuccessor: (parent: Node, text: Node) => Node | null;
  /** Nodes that took this text's place in one step and are still shown. */
  findPieces: (parent: Node, text: Node) => Node[];
  describeRemoval: (parent: Node, text: Node) => string | null;
  observeShadowRoot: (root: ShadowRoot) => void;
}

/**
 * Translators can substitute a `<font>` wrapper (Chrome/Google Translate) or a
 * new `#text` node (Safari built-in translation) for a text node React still
 * owns. Keep the exact replacement and its original parent, including inside
 * open shadow roots (e.g. Next.js `<next-route-announcer>` hosting
 * `div#__next-route-announcer__`, prod `RjaFmP1lp2iRyfQV`). A node elsewhere
 * under the same parent does not establish a match.
 */
function observeTextReplacements(): TextReplacementObserver {
  const replacements = new WeakMap<Node, { parent: Node; replacement: Node }>();
  const removals = new WeakMap<Node, { parent: Node; shape: string }>();
  const pendingInsertions = new WeakMap<Node, MutationRecord>();
  const pendingRemovals = new WeakMap<
    Node,
    { record: MutationRecord; interveningMutation: boolean }
  >();
  const removalSlots = new WeakMap<Node, MutationRecord>();
  // One record that removes a text and adds nodes is replaceWith on it, which
  // React never calls: all of them stand for the text.
  const pieces = new WeakMap<Node, readonly Node[]>();
  // Google Translate first inserts one wrapper before each text of an element
  // and only then removes the texts (recorded 2026-12-26 on its own script).
  // Every wrapper keeps the text it was put next to, not only the last one
  // (prod W9zVYFmDgKw5E0fF, t4xBY81PD7iEYH6I, T1rdaFs0J-Pm48WZ).
  const wrapperInsertions = new WeakMap<Node, MutationRecord>();

  /** The wrapper that was inserted beside this text and still touches it. */
  function wrapperOf(text: Node, removed: MutationRecord): Node | null {
    const before = removed.previousSibling;
    if (before && wrapperInsertions.get(before)?.nextSibling === text) {
      return before;
    }
    const after = removed.nextSibling;
    return after && wrapperInsertions.get(after)?.previousSibling === text
      ? after
      : null;
  }

  /**
   * The element another script moved this text into before taking it out
   * again. It sits where React left the text and shows the changed wording, so
   * it stands for the text (prod RjaFmP1lp2iRyfQV: the last removal was not
   * from the button React knows, and the button held one foreign child).
   */
  function foreignHolderOf(parent: Node, text: Node): Node | null {
    let holder = removals.get(text)?.parent ?? null;
    while (holder && holder !== parent) {
      if (isReactOwned(holder)) {
        return null;
      }
      if (holder.parentNode === parent) {
        // It may still hold other texts of ours: then it stands for them too.
        return holdsReactNode(holder) ? null : holder;
      }
      holder = holder.parentNode;
    }
    return null;
  }
  const observedRoots = new WeakSet<Node>();

  function observeSubtreeShadowRoots(root: ParentNode): void {
    if (root instanceof Element && root.shadowRoot) {
      observeShadowRoot(root.shadowRoot);
    }
    for (const element of root.querySelectorAll("*")) {
      if (element.shadowRoot) {
        observeShadowRoot(element.shadowRoot);
      }
    }
  }

  function observeShadowRoot(root: ShadowRoot): void {
    if (observedRoots.has(root)) {
      return;
    }
    observedRoots.add(root);
    observer.observe(root, { childList: true, subtree: true });
    observeSubtreeShadowRoots(root);
  }

  function recordReplacements(records: MutationRecord[]): void {
    for (const mutation of records) {
      const { target } = mutation;
      if (
        ![target, ...mutation.addedNodes, ...mutation.removedNodes].every(
          isReadable,
        )
      ) {
        continue;
      }
      for (const added of mutation.addedNodes) {
        removals.delete(added);
        removalSlots.delete(added);
        wrapperInsertions.delete(added);
        if (added instanceof Element) {
          observeSubtreeShadowRoots(added);
        }
      }
      const insertion = pendingInsertions.get(target);
      const removal = pendingRemovals.get(target);
      pendingInsertions.delete(target);
      pendingRemovals.delete(target);
      if (
        removal &&
        !(
          removal.record.previousSibling === mutation.previousSibling &&
          removal.record.nextSibling === mutation.nextSibling
        ) &&
        ![...mutation.removedNodes].some(
          (node) =>
            node === removal.record.previousSibling ||
            node === removal.record.nextSibling,
        )
      ) {
        // A mutation elsewhere under this parent leaves the original slot
        // open. An update at the slot or removal of a boundary closes it.
        pendingRemovals.set(target, {
          record: removal.record,
          interveningMutation: true,
        });
      }
      let removalShape: string | undefined;
      for (const removed of mutation.removedNodes) {
        replacements.delete(removed);
        pieces.delete(removed);
        // Account for a missing React element as well as replaced text.
        // Recording the removal does not identify a safe replacement.
        if (removed.nodeType === Node.TEXT_NODE || isReactOwned(removed)) {
          removalShape ??= `observer-${mutation.removedNodes.length}removed-${mutation.addedNodes.length}added-${[...mutation.addedNodes].filter(isTranslatorFont).length}fonts`;
          removals.set(removed, { parent: target, shape: removalShape });
        }
      }
      const text = mutation.removedNodes[0];
      const inserted = mutation.addedNodes[0];
      // Some translator updates replace a whole run of text with one wrapper
      // per text node in a single mutation. The ordered slots are preserved
      // only when the old and new lists match one for one.
      if (
        mutation.removedNodes.length > 1 &&
        mutation.removedNodes.length === mutation.addedNodes.length &&
        [...mutation.removedNodes].every(
          (node) => node.nodeType === Node.TEXT_NODE,
        ) &&
        [...mutation.addedNodes].every(isTranslatorFont)
      ) {
        mutation.removedNodes.forEach((node, index) => {
          replacements.set(node, {
            parent: target,
            replacement: mutation.addedNodes[index],
          });
        });
        continue;
      }
      if (isTextReplacementNode(text) && mutation.removedNodes.length === 1) {
        const earlier = insertion?.addedNodes[0];
        if (inserted) {
          // Whatever took its place stands for it, a wrapper element or
          // several nodes included (E20V887VR70HTec-).
          replacements.set(text, { parent: target, replacement: inserted });
          pieces.set(text, [...mutation.addedNodes]);
        } else {
          const wrapper = wrapperOf(text, mutation);
          if (wrapper) {
            replacements.set(text, { parent: target, replacement: wrapper });
            // One wrapper stands for one text.
            wrapperInsertions.delete(wrapper);
          } else if (
            insertion &&
            isTextReplacementNode(earlier) &&
            ((insertion.nextSibling === text &&
              mutation.previousSibling === earlier) ||
              (insertion.previousSibling === text &&
                mutation.nextSibling === earlier))
          ) {
            replacements.set(text, { parent: target, replacement: earlier });
          } else {
            pendingRemovals.set(target, {
              record: mutation,
              interveningMutation: false,
            });
            if (text.nodeType === Node.TEXT_NODE) {
              removalSlots.set(text, mutation);
            }
          }
        }
      } else if (
        mutation.removedNodes.length === 0 &&
        mutation.addedNodes.length === 1 &&
        isTextReplacementNode(inserted)
      ) {
        const earlierText = removal?.record.removedNodes[0];
        if (
          removal &&
          earlierText &&
          (!removal.interveningMutation || isTranslatorFont(inserted)) &&
          removal.record.previousSibling === mutation.previousSibling &&
          removal.record.nextSibling === mutation.nextSibling
        ) {
          replacements.set(earlierText, {
            parent: target,
            replacement: inserted,
          });
        } else if (
          isTextReplacementNode(mutation.previousSibling ?? undefined) ||
          isTextReplacementNode(mutation.nextSibling ?? undefined)
        ) {
          if (isTranslatorFont(inserted)) {
            wrapperInsertions.set(inserted, mutation);
          }
          // A translator can yield between inserting the replacement and
          // removing its text sibling. Keep the insertion's exact neighbors
          // until this parent changes, even if the observer has already run.
          pendingInsertions.set(target, mutation);
        }
      }
    }
  }

  const observer = new MutationObserver(recordReplacements);
  observedRoots.add(document);
  observer.observe(document, { childList: true, subtree: true });
  observeSubtreeShadowRoots(document);

  return {
    observeShadowRoot,
    describeRemoval: (parent, node) => {
      if (
        node.isConnected ||
        (node.nodeType !== Node.TEXT_NODE && !isReactOwned(node))
      ) {
        return null;
      }
      recordReplacements(observer.takeRecords());
      const removal = removals.get(node);
      if (!removal) {
        return "observer-no-removal";
      }
      return removal.parent === parent
        ? removal.shape
        : `${removal.shape}-from-other-parent`;
    },
    findRemovalSuccessor: (parent, text) => {
      // An unrelated child update can follow the removal before React uses
      // the old reference. Preserve its slot only if the original neighbors
      // still touch, or its original successor is still the first child.
      const removal = removalSlots.get(text);
      const successor = removal?.nextSibling;
      return removal?.target === parent &&
        successor?.parentNode === parent &&
        successor.previousSibling === removal.previousSibling
        ? successor
        : null;
    },
    findPieces: (parent, text) => {
      if (text.nodeType !== Node.TEXT_NODE || text.isConnected) {
        return [];
      }
      recordReplacements(observer.takeRecords());
      // The swap can happen inside another script's wrapper that also holds
      // nodes of ours, so the wrapper itself has to stay.
      const holder = removals.get(text)?.parent;
      if (!holder || !parent.contains(holder)) {
        return [];
      }
      if (holder !== parent && isReactOwned(holder)) {
        return [];
      }
      return (pieces.get(text) ?? []).filter(
        (piece) => piece.parentNode === holder && !isReactOwned(piece),
      );
    },
    findReplacement: (parent, text) => {
      if (text.nodeType !== Node.TEXT_NODE || text.isConnected) {
        return null;
      }
      recordReplacements(observer.takeRecords());
      const holder = foreignHolderOf(parent, text);
      if (holder) {
        return holder;
      }
      let current: Node = text;
      for (let hop = 0; hop < MAX_TEXT_REPLACEMENT_HOPS; hop += 1) {
        const entry = replacements.get(current);
        if (!entry || entry.parent !== parent) {
          return null;
        }
        if (entry.replacement.parentNode === parent) {
          return entry.replacement;
        }
        if (entry.replacement === current) {
          return null;
        }
        current = entry.replacement;
      }
      return null;
    },
  };
}

function getMutationTargetMarkers(target: Node): string {
  const element = target instanceof Element ? target : target.parentElement;
  if (!element) {
    return "";
  }
  const markers = EXTENSION_MARKERS.filter(([, selector]) =>
    element.closest(selector),
  ).map(([name]) => name);
  if (element.closest('font[style*="vertical-align"]')) {
    markers.push("fontWrappers");
  }
  return markers.join(",");
}

function safeCount(selector: string): number {
  try {
    return document.querySelectorAll(selector).length;
  } catch {
    return 0;
  }
}

/**
 * Snapshot of translator / extension evidence in the current document.
 * Safe to call anywhere on the client; returns empty hints without a DOM.
 */
export function getDomEnvironmentHints(): DomEnvironmentHints {
  if (typeof document === "undefined") {
    return {
      htmlLang: null,
      translatedClass: false,
      fontWrapperCount: 0,
      extensionMarkers: "",
      referrer: null,
    };
  }
  const html = document.documentElement;
  const markers = EXTENSION_MARKERS.filter(
    ([, selector]) => safeCount(selector) > 0,
  ).map(([name]) => name);
  // Google Translate always wraps text in <font style="vertical-align: inherit;">
  const fontWrapperCount = safeCount('font[style*="vertical-align"]');
  if (fontWrapperCount > 0) {
    markers.push("fontWrappers");
  }
  return {
    htmlLang: html.getAttribute("lang"),
    translatedClass:
      html.classList.contains("translated-ltr") ||
      html.classList.contains("translated-rtl"),
    fontWrapperCount,
    extensionMarkers: markers.join(","),
    referrer: sanitizeTelemetryUrl(document.referrer),
  };
}

export interface DomGuardEvent {
  [key: string]: string | number | boolean | null;
  operation: "insertBefore" | "removeChild";
  resolution:
    | NonNullable<InsertPlan<Node>["resolution"]>
    | NonNullable<RemovePlan<Node>["resolution"]>;
  parentNode: string;
  targetNode: string;
  targetActualParent: string | null;
  appendAnchorEvidence: string | null;
  targetExtensionMarkers: string | null;
  /** Bounded local structure at mutation time, before the guard changes it. */
  domGuardStructure: string;
  /** 1-based count of guard hits on this page load (summary: total so far) */
  occurrence: number;
  path: string;
  /** Summary of the hits after the first one on this page load */
  summary: boolean;
  outcomeCount: number;
  uncertainCount: number;
  /**
   * Uncertain `removeChild:alreadyDetached` hits: someone else (a page
   * translator) already took the node out and the parent still holds nodes
   * React does not own, so a stale replacement may remain there.
   */
  uncertainDetachedCount: number;
  /**
   * Uncertain `insertBefore` hits whose reference node was already detached
   * (the new node was appended): someone else (a page translator) took the
   * reference text node out before React inserted next to it.
   */
  uncertainDetachedReferenceCount: number;
  /**
   * Direct children React does not own when the anchor is missing.
   * Zero verifies an already-detached removal.
   */
  foreignChildCount: number | null;
  /** Summary only: "operation:resolution=count" list */
  operations: string | null;
  /** Summary only: tags of the expected parent, target, and actual parent. */
  mutationSamples: string | null;
}

export type DomGuardReporter = (
  event: DomGuardEvent,
  hints: DomEnvironmentHints,
) => void;

/**
 * One translation pass fires dozens of hits, each naming a different text
 * node (prod: 30 rows from 3 page loads). The FIRST hit per page load is
 * reported with full context; later hits are counted and sent once as a
 * summary SUMMARY_DELAY_MS after the first.
 */
const MAX_BUFFERED = 1;
const SUMMARY_DELAY_MS = 30_000;
const SUMMARY_SAMPLE_LIMIT = 5;

let installed = false;
let occurrences = 0;
let summaryArmed = false;
let summaryPath: string | undefined;
let firstSummaryMutation:
  | Pick<DomGuardEvent, "operation" | "resolution">
  | undefined;
let confirmedInSummary = 0;
let uncertainInSummary = 0;
let uncertainDetachedInSummary = 0;
let uncertainDetachedReferenceInSummary = 0;
const laterOperations = new Map<string, number>();
const laterSamples: string[] = [];
const laterMutationSamples: string[] = [];
const laterTargetMarkers = new Set<string>();
const laterAppendEvidence = new Set<string>();
const laterVerifiedStructures = new Set<string>();
const laterUnverifiedStructures = new Set<string>();
let reporter: DomGuardReporter | null = null;
const buffered: DomGuardEvent[] = [];

function describeNode(node: Node | null): string {
  if (!node) {
    return "null";
  }
  if (node.nodeType === Node.TEXT_NODE) {
    return "#text";
  }
  if (node instanceof Element) {
    const id = node.id ? `#${node.id}` : "";
    // SVG className is an SVGAnimatedString. The attribute gives the same
    // bounded class sample for an icon that we already record for HTML.
    const className = node.getAttribute("class")?.trim();
    const cls = className
      ? `.${className.split(/\s+/).slice(0, 3).join(".")}`
      : "";
    return `${node.nodeName.toLowerCase()}${id}${cls}`.slice(0, 120);
  }
  return node.nodeName;
}

export function describeAppendAnchor(
  parent: {
    readonly childNodes: { readonly length: number };
    querySelector?(selector: string): { readonly nodeName: string } | null;
  },
  referenceMoved: boolean,
): string {
  const location = referenceMoved ? "moved-reference" : "detached-reference";
  const count = parent.childNodes.length;
  if (count === 0) {
    return `${location}/empty-parent`;
  }
  const wrapper = parent.querySelector?.(
    ':scope > font[style*="vertical-align"]',
  );
  const children = count === 1 ? "one-child" : "multiple-children";
  return `${location}/${children}/${wrapper ? "direct-font-wrapper" : "no-direct-font-wrapper"}`;
}

/**
 * React tags every DOM node it renders (elements and text) with an own
 * `__reactFiber$<random>` property. Translator `<font>` wrappers, replacement
 * text nodes and extension elements have none.
 */
function isReactOwned(node: Node): boolean {
  return Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
}

function holdsReactNode(node: Node): boolean {
  for (const child of node.childNodes) {
    if (isReactOwned(child) || holdsReactNode(child)) {
      return true;
    }
  }
  return false;
}

/** Direct children of `parent` that React did not render. */
export function countForeignChildren(parent: Node): number {
  let count = 0;
  for (const child of parent.childNodes) {
    if (!isReactOwned(child)) {
      count += 1;
    }
  }
  return count;
}

/** Local evidence stays useful when the original node has lost all ancestors. */
function mutationStructure(parent: Node, target: Node): string {
  const children = parent.childNodes.length;
  const wrappers: string[] = [];
  if (parent instanceof Element) {
    for (const child of parent.children) {
      const wrapper = child.matches('font[style*="vertical-align"]')
        ? "fontWrappers"
        : EXTENSION_MARKERS.find(([, selector]) =>
            child.matches(selector),
          )?.[0];
      if (wrapper) {
        wrappers.push(wrapper);
        if (wrappers.length === 2) {
          break;
        }
      }
    }
  }
  const targetLocation = target.isConnected
    ? "connected-target"
    : target.parentNode
      ? "detached-tree"
      : "parentless-target";
  return [
    parent.isConnected ? "connected-parent" : "detached-parent",
    target.nodeType === Node.TEXT_NODE ? "text" : "non-text",
    targetLocation,
    children === 0 ? "no-children" : children === 1 ? "one-child" : "siblings",
    wrappers.length === 0
      ? "no-direct-wrapper"
      : wrappers.length === 1
        ? "one-direct-wrapper"
        : "multiple-direct-wrappers",
    wrappers.join("+"),
    isReactOwned(parent) ? "parent-react-marker" : "parent-no-react-marker",
    isReactOwned(target) ? "target-react-marker" : "target-no-react-marker",
  ].join("/");
}

function beforeRepair(
  operation: DomGuardEvent["operation"],
  resolution: DomGuardEvent["resolution"],
  parent: Node,
  target: Node,
  observedRemoval: string | null,
): () => void {
  // Capture the original tree before touching it. Only a native operation
  // that returned can count as a repair.
  const appendAnchorEvidence =
    resolution === "appended" ||
    resolution === "insertedBeforePossibleReplacement" ||
    resolution === "insertedBeforeRemovalSuccessor"
      ? describeAppendAnchor(parent, target.isConnected)
      : null;
  const path = sanitizeTelemetryUrl(window.location.pathname) ?? "/";
  const parentNode = describeNode(parent);
  const targetNode = describeNode(target);
  const targetActualParent = target.parentNode
    ? describeNode(target.parentNode)
    : null;
  const targetExtensionMarkers = getMutationTargetMarkers(target);
  const structure = observedRemoval
    ? `${mutationStructure(parent, target)}/${observedRemoval}`
    : mutationStructure(parent, target);
  const mutation = `${parent.nodeName} > ${targetNode} > ${target.parentNode?.nodeName ?? "detached"} @ ${path}`;
  // Identify whether an uncertain insertion shares the parent with foreign
  // children. For an already detached removal, zero means no replacement
  // from another script can still be visible in the parent's direct children.
  const foreignChildCount =
    resolution === "alreadyDetached" || appendAnchorEvidence !== null
      ? countForeignChildren(parent)
      : null;
  // Fallbacks leave either the reference position or the missing node's
  // ownership unknown. A successor preserves order and retains the warning.
  const detachedReferenceAppend =
    operation === "insertBefore" &&
    (resolution === "appended" ||
      resolution === "insertedBeforePossibleReplacement" ||
      resolution === "insertedBeforeRemovalSuccessor") &&
    appendAnchorEvidence?.startsWith("detached-reference/") === true;
  const confirmed =
    resolution !== "appended" &&
    resolution !== "insertedBeforePossibleReplacement" &&
    resolution !== "insertedBeforeRemovalSuccessor" &&
    (resolution !== "alreadyDetached" || foreignChildCount === 0);

  return (): void => {
    occurrences += 1;
    if (occurrences > 1) {
      summaryPath ??= path;
      firstSummaryMutation ??= { operation, resolution };
      if (confirmed) {
        confirmedInSummary += 1;
      } else {
        uncertainInSummary += 1;
        if (resolution === "alreadyDetached") {
          uncertainDetachedInSummary += 1;
        }
        if (detachedReferenceAppend) {
          uncertainDetachedReferenceInSummary += 1;
        }
      }
      if (appendAnchorEvidence) {
        const ownership =
          foreignChildCount === 0
            ? "no-foreign-child"
            : "foreign-child-present";
        laterAppendEvidence.add(`${appendAnchorEvidence}/${ownership}`);
      }
      const kind = `${operation}:${resolution}`;
      laterOperations.set(kind, (laterOperations.get(kind) ?? 0) + 1);
      const structures = confirmed
        ? laterVerifiedStructures
        : laterUnverifiedStructures;
      if (structures.size < SUMMARY_SAMPLE_LIMIT) {
        structures.add(`${kind}/${structure}`);
      }
      if (laterSamples.length < SUMMARY_SAMPLE_LIMIT) {
        laterSamples.push(targetNode);
        laterMutationSamples.push(`${kind}: ${mutation}`);
        if (targetExtensionMarkers) {
          for (const marker of targetExtensionMarkers.split(",")) {
            laterTargetMarkers.add(marker);
          }
        }
      }
      armSummary();
      return;
    }
    const event: DomGuardEvent = {
      operation,
      resolution,
      parentNode,
      targetNode,
      targetActualParent,
      appendAnchorEvidence,
      targetExtensionMarkers,
      domGuardStructure: structure,
      occurrence: occurrences,
      path,
      summary: false,
      outcomeCount: confirmed ? 1 : 0,
      uncertainCount: confirmed ? 0 : 1,
      uncertainDetachedCount:
        !confirmed && resolution === "alreadyDetached" ? 1 : 0,
      uncertainDetachedReferenceCount:
        !confirmed && detachedReferenceAppend ? 1 : 0,
      foreignChildCount,
      operations: null,
      mutationSamples: null,
    };
    if (reporter) {
      reporter(event, getDomEnvironmentHints());
      return;
    }
    // oxlint-disable-next-line no-console -- the client logger is not mounted yet
    console.warn("[dom-guard] foreign DOM mutation handled", event);
    if (buffered.length < MAX_BUFFERED) {
      buffered.push(event);
    }
  };
}

/** Send one summary of the hits after the first on this page load. */
function armSummary(): void {
  if (summaryArmed) {
    return;
  }
  summaryArmed = true;
  setTimeout(() => {
    summaryArmed = false;
    if (!firstSummaryMutation) {
      return;
    }
    const event: DomGuardEvent = {
      ...firstSummaryMutation,
      parentNode: "summary",
      targetNode: laterSamples.join(" | ").slice(0, 300),
      targetActualParent: null,
      appendAnchorEvidence:
        [...laterAppendEvidence].toSorted().join(",") || null,
      targetExtensionMarkers: [...laterTargetMarkers].join(","),
      // A warning needs the evidence for the unverified operations even
      // when the page first filled the sample with successful repairs.
      domGuardStructure: [
        ...laterUnverifiedStructures,
        ...laterVerifiedStructures,
      ]
        .slice(0, SUMMARY_SAMPLE_LIMIT)
        .join(","),
      occurrence: occurrences,
      path: summaryPath ?? "/",
      summary: true,
      outcomeCount: confirmedInSummary,
      uncertainCount: uncertainInSummary,
      uncertainDetachedCount: uncertainDetachedInSummary,
      uncertainDetachedReferenceCount: uncertainDetachedReferenceInSummary,
      foreignChildCount: null,
      operations: [...laterOperations.entries()]
        .map(([kind, count]) => `${kind}=${count}`)
        .join(", "),
      mutationSamples: laterMutationSamples.join(" | ").slice(0, 450),
    };
    laterOperations.clear();
    confirmedInSummary = 0;
    uncertainInSummary = 0;
    uncertainDetachedInSummary = 0;
    uncertainDetachedReferenceInSummary = 0;
    summaryPath = undefined;
    firstSummaryMutation = undefined;
    laterSamples.length = 0;
    laterMutationSamples.length = 0;
    laterTargetMarkers.clear();
    laterAppendEvidence.clear();
    laterVerifiedStructures.clear();
    laterUnverifiedStructures.clear();
    if (reporter) {
      reporter(event, getDomEnvironmentHints());
      return;
    }
    if (buffered.length < MAX_BUFFERED + 1) {
      buffered.push(event);
    }
  }, SUMMARY_DELAY_MS);
}

/** Minimal tree shape the planners need - `Node` satisfies it. */
export interface GuardTreeNode<N> {
  readonly parentNode: N | null;
}

/** Closest ancestor of `node` (or `node` itself) whose parent is `parent`. */
function findChildOf<N extends GuardTreeNode<N>>(parent: N, node: N): N | null {
  let current: N | null = node;
  while (current && current.parentNode !== parent) {
    current = current.parentNode;
  }
  return current;
}

export interface InsertPlan<N> {
  /** null = the reference node is a real child, run the native call as-is */
  resolution:
    | "insertedBeforeWrapper"
    | "insertedBeforeReplacement"
    | "insertedBeforePossibleReplacement"
    | "insertedBeforeRemovalSuccessor"
    | "appended"
    | null;
  reference: N | null;
}

/** Decide where `parent.insertBefore(x, reference)` should really insert. */
export function planInsertBefore<N extends GuardTreeNode<N>>(
  parent: N,
  reference: N | null,
  detachedReplacement: NoInfer<N> | null = null,
  possibleReplacement: NoInfer<N> | null = null,
  removalSuccessor: NoInfer<N> | null = null,
): InsertPlan<N> {
  if (!reference || reference.parentNode === parent) {
    return { resolution: null, reference };
  }
  const wrapper = findChildOf(parent, reference);
  if (wrapper) {
    return { resolution: "insertedBeforeWrapper", reference: wrapper };
  }
  // Microsoft Translator keeps the text inside an element it took out of the
  // page, so the reference can have a parent and still be gone (prod
  // u3ixuWBsVRaPP5ts).
  if (detachedReplacement?.parentNode === parent) {
    return {
      resolution: "insertedBeforeReplacement",
      reference: detachedReplacement,
    };
  }
  if (
    reference.parentNode === null &&
    removalSuccessor?.parentNode === parent
  ) {
    return {
      resolution: "insertedBeforeRemovalSuccessor",
      reference: removalSuccessor,
    };
  }
  if (
    reference.parentNode === null &&
    possibleReplacement?.parentNode === parent
  ) {
    return {
      resolution: "insertedBeforePossibleReplacement",
      reference: possibleReplacement,
    };
  }
  return { resolution: "appended", reference: null };
}

export interface RemovePlan<N> {
  /** null = the child is a real child, run the native call as-is */
  resolution:
    | "removedFromWrapper"
    | "removedFromForeignParent"
    | "removedReplacement"
    | "alreadyDetached"
    | null;
  /** Node to call the native removeChild on; null = nothing to remove */
  removeFrom: N | null;
  replacement?: N;
}

/** Decide which parent `parent.removeChild(child)` should really remove from. */
export function planRemoveChild<N extends GuardTreeNode<N>>(
  parent: N,
  child: N,
  detachedReplacement: NoInfer<N> | null = null,
): RemovePlan<N> {
  const realParent = child.parentNode;
  if (realParent === parent) {
    return { resolution: null, removeFrom: parent };
  }
  if (detachedReplacement?.parentNode === parent) {
    return {
      resolution: "removedReplacement",
      removeFrom: parent,
      replacement: detachedReplacement,
    };
  }
  if (!realParent) {
    return { resolution: "alreadyDetached", removeFrom: null };
  }
  // Re-parented (wrapped inside `parent`, or moved elsewhere): React wants the
  // node gone, so remove it from wherever it actually lives.
  return {
    resolution: findChildOf(parent, realParent)
      ? "removedFromWrapper"
      : "removedFromForeignParent",
    removeFrom: realParent,
  };
}

/**
 * Wire the reporter (LoggerProvider). Flushes events buffered before the
 * logger existed. Returns an unregister function.
 */
export function setDomGuardReporter(next: DomGuardReporter): () => void {
  reporter = next;
  if (buffered.length > 0) {
    const hints = getDomEnvironmentHints();
    for (const event of buffered.splice(0)) {
      next(event, hints);
    }
  }
  return (): void => {
    if (reporter === next) {
      reporter = null;
    }
  };
}

function capturePrototypeMethod<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

export function installDomMutationGuard(): void {
  if (installed || typeof Node === "undefined") {
    return;
  }
  installed = true;

  const originalInsertBefore = capturePrototypeMethod(
    Node.prototype,
    "insertBefore",
  );
  const originalRemoveChild = capturePrototypeMethod(
    Node.prototype,
    "removeChild",
  );
  const textObserver =
    typeof MutationObserver === "undefined" ? null : observeTextReplacements();

  if (
    textObserver &&
    typeof Element !== "undefined" &&
    typeof Element.prototype.attachShadow === "function"
  ) {
    const originalAttachShadow = capturePrototypeMethod(
      Element.prototype,
      "attachShadow",
    );
    Element.prototype.attachShadow = function attachShadow(
      this: Element,
      init: ShadowRootInit,
    ): ShadowRoot {
      const shadow = originalAttachShadow.call(this, init);
      if (init.mode === "open") {
        textObserver.observeShadowRoot(shadow);
      }
      return shadow;
    };
  }

  Node.prototype.insertBefore = function insertBefore<T extends Node>(
    this: Node,
    node: T,
    child: Node | null,
  ): T {
    const replacement = child
      ? textObserver?.findReplacement(this, child)
      : null;
    const removalSuccessor =
      !replacement && child?.parentNode === null
        ? textObserver?.findRemovalSuccessor(this, child)
        : null;
    const possibleReplacement =
      !replacement &&
      !removalSuccessor &&
      child?.nodeType === Node.TEXT_NODE &&
      child.parentNode === null &&
      this instanceof Element &&
      this.childNodes.length === 1
        ? this.querySelector(':scope > font[style*="vertical-align"]')
        : null;
    const plan = planInsertBefore<Node>(
      this,
      child,
      replacement,
      possibleReplacement,
      removalSuccessor,
    );
    const report =
      plan.resolution && child
        ? beforeRepair(
            "insertBefore",
            plan.resolution,
            this,
            child,
            textObserver?.describeRemoval(this, child) ?? null,
          )
        : undefined;
    originalInsertBefore.call(this, node, plan.reference);
    report?.();
    return node;
  };

  Node.prototype.removeChild = function removeChild<T extends Node>(
    this: Node,
    child: T,
  ): T {
    const replacement = textObserver?.findReplacement(this, child) ?? null;
    const pieces = textObserver?.findPieces(this, child) ?? [];
    const firstPiece = pieces.at(0);
    // Inside another script's wrapper the pieces leave from that wrapper.
    const plan = planRemoveChild<Node>(
      replacement ? this : (firstPiece?.parentNode ?? this),
      child,
      replacement ?? firstPiece ?? null,
    );
    const report = plan.resolution
      ? beforeRepair(
          "removeChild",
          plan.resolution,
          this,
          child,
          textObserver?.describeRemoval(this, child) ?? null,
        )
      : undefined;
    if (plan.removeFrom) {
      originalRemoveChild.call(plan.removeFrom, plan.replacement ?? child);
    }
    for (const piece of pieces) {
      // Gone already when it was the replacement or inside it.
      if (piece.parentNode && this.contains(piece)) {
        originalRemoveChild.call(piece.parentNode, piece);
      }
    }
    report?.();
    return child;
  };
}
