/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it, jest } from "bun:test";
import { JSDOM } from "jsdom";

import {
  describeAppendAnchor,
  type DomGuardEvent,
  getDomEnvironmentHints,
  installDomMutationGuard,
  planInsertBefore,
  planRemoveChild,
  setDomGuardReporter,
} from "./dom-mutation-guard";

/** Minimal tree node - the planners only walk `parentNode`. */
interface FakeNode {
  name: string;
  parentNode: FakeNode | null;
}

function node(name: string, parentNode: FakeNode | null = null): FakeNode {
  return { name, parentNode };
}

describe("planInsertBefore", () => {
  it("passes real children through untouched", () => {
    const root = node("div");
    const ref = node("#text", root);
    expect(planInsertBefore(root, ref)).toEqual({
      resolution: null,
      reference: ref,
    });
    expect(planInsertBefore(root, null)).toEqual({
      resolution: null,
      reference: null,
    });
  });

  it("inserts before the translator wrapper that now holds the reference", () => {
    // Google Translate: <div><font><font>#text</font></font></div>
    const root = node("div");
    const outer = node("font", root);
    const inner = node("font", outer);
    const text = node("#text", inner);
    const plan = planInsertBefore(root, text);
    expect(plan.resolution).toBe("insertedBeforeWrapper");
    expect(plan.reference).toBe(outer);
  });

  it("keeps a detached text reference's position at the replacement wrapper", () => {
    const root = node("div");
    const replacement = node("font", root);
    const original = node("#text");
    expect(planInsertBefore(root, original, replacement)).toEqual({
      resolution: "insertedBeforeReplacement",
      reference: replacement,
    });

    const unrelated = node("span");
    expect(planInsertBefore(root, original, unrelated)).toEqual({
      resolution: "appended",
      reference: null,
    });
  });

  it("uses a possible wrapper as a fallback without marking it as verified", () => {
    const root = node("div");
    const replacement = node("font", root);
    const original = node("#text");
    expect(planInsertBefore(root, original, null, replacement)).toEqual({
      resolution: "insertedBeforePossibleReplacement",
      reference: replacement,
    });

    const unrelated = node("span");
    expect(planInsertBefore(root, original, null, unrelated)).toEqual({
      resolution: "appended",
      reference: null,
    });
  });

  it("appends when the reference left the parent entirely", () => {
    const root = node("div");
    const elsewhere = node("section");
    expect(planInsertBefore(root, node("#text", elsewhere))).toEqual({
      resolution: "appended",
      reference: null,
    });
    expect(planInsertBefore(root, node("#text"))).toEqual({
      resolution: "appended",
      reference: null,
    });
  });
});

describe("describeAppendAnchor", () => {
  it("distinguishes a local font replacement from unrelated document-wide markers", () => {
    const button = {
      childNodes: { length: 1 },
      querySelector: (selector: string): { nodeName: string } | null =>
        selector === ':scope > font[style*="vertical-align"]'
          ? { nodeName: "FONT" }
          : null,
    };
    expect(describeAppendAnchor(button, false)).toBe(
      "detached-reference/one-child/direct-font-wrapper",
    );
    expect(describeAppendAnchor({ childNodes: { length: 1 } }, false)).toBe(
      "detached-reference/one-child/no-direct-font-wrapper",
    );
    expect(
      describeAppendAnchor({ ...button, childNodes: { length: 2 } }, true),
    ).toBe("moved-reference/multiple-children/direct-font-wrapper");
    expect(describeAppendAnchor({ childNodes: { length: 0 } }, false)).toBe(
      "detached-reference/empty-parent",
    );
  });
});

describe("planRemoveChild", () => {
  it("passes real children through untouched", () => {
    const root = node("div");
    expect(planRemoveChild(root, node("#text", root))).toEqual({
      resolution: null,
      removeFrom: root,
    });
  });

  it("removes a wrapped child from its real parent", () => {
    const root = node("div");
    const font = node("font", root);
    const plan = planRemoveChild(root, node("#text", font));
    expect(plan.resolution).toBe("removedFromWrapper");
    expect(plan.removeFrom).toBe(font);
  });

  it("removes a child that was moved under a foreign parent", () => {
    const root = node("div");
    const foreign = node("section");
    const plan = planRemoveChild(root, node("#text", foreign));
    expect(plan.resolution).toBe("removedFromForeignParent");
    expect(plan.removeFrom).toBe(foreign);
  });

  it("no-ops an already detached child", () => {
    expect(planRemoveChild(node("div"), node("#text"))).toEqual({
      resolution: "alreadyDetached",
      removeFrom: null,
    });
  });

  it("removes a confirmed replacement only from the original parent", () => {
    const root = node("div");
    const replacement = node("font", root);
    const original = node("#text");
    expect(planRemoveChild(root, original, replacement)).toEqual({
      resolution: "removedReplacement",
      removeFrom: root,
      replacement,
    });
    expect(planRemoveChild(node("div"), original, replacement)).toEqual({
      resolution: "alreadyDetached",
      removeFrom: null,
    });
  });
});

describe("getDomEnvironmentHints", () => {
  it("returns empty hints without a DOM", () => {
    expect(getDomEnvironmentHints()).toEqual({
      htmlLang: null,
      translatedClass: false,
      fontWrapperCount: 0,
      extensionMarkers: "",
      referrer: null,
    });
  });
});

it("keeps uncertain summary details and repairs a verified replacement across observer deliveries", async () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const globals = {
    window: dom.window,
    document: dom.window.document,
    Node: dom.window.Node,
    Element: dom.window.Element,
    HTMLElement: dom.window.HTMLElement,
    MutationObserver: dom.window.MutationObserver,
  };
  const names = Object.keys(globals);
  const original = names.map((name) =>
    Object.getOwnPropertyDescriptor(globalThis, name),
  );
  jest.useFakeTimers();
  Object.assign(globalThis, globals);
  const events: DomGuardEvent[] = [];
  const stop = setDomGuardReporter((event) => {
    events.push(event);
  });
  try {
    // Pre-existing open shadow root attached before installDomMutationGuard()
    // must also be observed so translator text replacements inside it repair.
    const preExistingHost = document.createElement("div");
    const preExistingShadow = preExistingHost.attachShadow({ mode: "open" });
    const preExistingInner = document.createElement("div");
    const preExistingOriginal = document.createTextNode("Initial");
    preExistingInner.append(preExistingOriginal);
    preExistingShadow.append(preExistingInner);
    document.body.append(preExistingHost);

    installDomMutationGuard();
    for (const attached of [true, false]) {
      for (const siblings of [true, false]) {
        const parent = document.createElement("section");
        const wrapper = document.createElement("span");
        const text = document.createTextNode("fixture");
        wrapper.append(text);
        parent.append(wrapper);
        if (siblings) {
          parent.append(document.createElement("span"));
        }
        if (attached) {
          document.body.append(parent);
        }
        parent.removeChild(text);
        const child = document.createElement("span");
        wrapper.append(child);
        parent.removeChild(child);
      }
    }

    // Already detached from an empty parent: nothing can remain in its place.
    const parent = document.createElement("div");
    document.body.append(parent);
    parent.removeChild(document.createTextNode("fixture"));
    // Already detached while the parent holds a node React never rendered
    // (a translator's replacement text): unverified.
    const translatedItem = document.createElement("li");
    const owned = Object.assign(document.createTextNode("kept"), {
      __reactFiber$fixture: true,
    });
    translatedItem.append(owned, document.createTextNode("Перевод"));
    document.body.append(translatedItem);
    translatedItem.removeChild(document.createTextNode("Original"));
    // Only React-owned siblings left: verified.
    const ownedItem = document.createElement("li");
    ownedItem.append(
      Object.assign(document.createTextNode("kept"), {
        __reactFiber$fixture: true,
      }),
    );
    document.body.append(ownedItem);
    ownedItem.removeChild(document.createTextNode("Original"));
    jest.advanceTimersByTime(30_000);
    expect(events).toHaveLength(2);
    expect(events[1]).toMatchObject({
      summary: true,
      outcomeCount: 9,
      uncertainCount: 1,
      uncertainDetachedCount: 1,
      domGuardStructure: expect.stringContaining(
        "removeChild:alreadyDetached/connected-parent/text/parentless-target/siblings",
      ),
    });

    const iconButton = Object.assign(document.createElement("button"), {
      __reactFiber$fixture: true,
    });
    const detachedIcon = Object.assign(
      document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      { __reactFiber$fixture: true },
    );
    detachedIcon.setAttribute("class", "lucide lucide-send size-4 unused");
    iconButton.append(document.createElement("span"), document.createElement("i"));
    document.body.append(iconButton);
    iconButton.removeChild(detachedIcon);
    jest.advanceTimersByTime(30_000);
    expect(events.at(-1)).toMatchObject({
      uncertainCount: 1,
      targetNode: "svg.lucide.lucide-send.size-4",
      domGuardStructure: expect.stringContaining(
        "parent-react-marker/target-react-marker",
      ),
      mutationSamples: expect.stringContaining("svg.lucide.lucide-send.size-4"),
    });

    const translated = document.createElement("button");
    const unrelated = document.createElement("div");
    const originalText = document.createTextNode("Original");
    const font = document.createElement("font");
    font.style.verticalAlign = "inherit";
    font.textContent = "Übersetzt";
    const retained = document.createElement("span");
    translated.append(originalText, retained);
    document.body.append(translated, unrelated);
    translated.insertBefore(font, originalText);
    await Promise.resolve(); // deliver the insertion to the observer
    unrelated.append("An unrelated update");
    translated.removeChild(originalText);
    await Promise.resolve(); // deliver the removal in a separate batch
    const icon = document.createElement("span");
    translated.insertBefore(icon, originalText);
    expect([...translated.childNodes]).toEqual([icon, font, retained]);
    translated.removeChild(originalText);
    expect([...translated.childNodes]).toEqual([icon, retained]);

    // Firefox reports nodes the page may not read. The replacement in the same
    // batch still counts.
    const closed = document.createElement("div");
    Object.defineProperty(closed, "nodeType", {
      get: () => {
        throw new Error('Permission denied to access property "nodeType"');
      },
    });
    const besideClosed = document.createElement("button");
    const replacedText = document.createTextNode("Original");
    const replacement = document.createElement("font");
    besideClosed.append(replacedText);
    document.body.append(besideClosed);
    await Promise.resolve();
    document.body.append(closed);
    closed.remove();
    replacedText.replaceWith(replacement);
    besideClosed.removeChild(replacedText);
    expect([...besideClosed.childNodes]).toEqual([]);

    const unmatchedText = document.createTextNode("Unmatched");
    const unmatchedFont = document.createElement("font");
    unmatchedFont.style.verticalAlign = "inherit";
    translated.append(unmatchedText);
    // Never next to the text, so nothing says that it stands for it.
    translated.prepend(unmatchedFont);
    await Promise.resolve();
    translated.prepend(document.createElement("span"));
    translated.removeChild(unmatchedText);
    translated.removeChild(unmatchedText);
    expect(unmatchedFont.parentNode).toBe(translated);

    // Safari built-in translation replaces a #text node with another #text node
    // without wrapping in <font>. Both remove-then-insert (even across observer
    // deliveries) and insert-then-remove must resolve to the translated node.
    const safariButton = document.createElement("button");
    const safariOriginal = document.createTextNode("Send");
    const safariTranslated = document.createTextNode("发送");
    const safariSibling = document.createElement("span");
    safariButton.append(safariOriginal, safariSibling);
    document.body.append(safariButton);
    safariButton.removeChild(safariOriginal);
    await Promise.resolve();
    safariButton.insertBefore(safariTranslated, safariSibling);
    await Promise.resolve();
    const safariBadge = document.createElement("span");
    safariButton.insertBefore(safariBadge, safariOriginal);
    expect([...safariButton.childNodes]).toEqual([
      safariBadge,
      safariTranslated,
      safariSibling,
    ]);
    safariButton.removeChild(safariOriginal);
    expect([...safariButton.childNodes]).toEqual([safariBadge, safariSibling]);

    // An unrelated text node replaced after another child mutation stays
    // unmatched so we never delete an unrelated sibling text node.
    const unrelatedParent = document.createElement("div");
    const unrelatedOriginal = document.createTextNode("Old");
    const unrelatedReplacement = document.createTextNode("New");
    unrelatedParent.append(unrelatedOriginal);
    document.body.append(unrelatedParent);
    unrelatedParent.removeChild(unrelatedOriginal);
    await Promise.resolve();
    unrelatedParent.append(document.createElement("span"));
    unrelatedParent.append(unrelatedReplacement);
    await Promise.resolve();
    unrelatedParent.removeChild(unrelatedOriginal);
    expect(unrelatedReplacement.parentNode).toBe(unrelatedParent);

    // Flush the earlier summary so shadow-root + chained assertions inspect
    // their own summary event cleanly.
    jest.advanceTimersByTime(30_000);
    const eventsBeforeShadow = events.length;

    // Pre-existing open shadow root: Safari #text -> #text replacement removes cleanly.
    const preExistingTranslated = document.createTextNode("Початковий");
    preExistingInner.removeChild(preExistingOriginal);
    await Promise.resolve();
    preExistingInner.append(preExistingTranslated);
    await Promise.resolve();
    preExistingInner.removeChild(preExistingOriginal);
    expect([...preExistingInner.childNodes]).toEqual([]);

    // Next.js <next-route-announcer> attaches an open shadow root before
    // appending to document.body and portals route text into
    // div#__next-route-announcer__ (prod RjaFmP1lp2iRyfQV).
    const announcerHost = document.createElement("next-route-announcer");
    const announcerShadow = announcerHost.attachShadow({ mode: "open" });
    const announcerDiv = document.createElement("div");
    announcerDiv.id = "__next-route-announcer__";
    announcerShadow.append(announcerDiv);
    document.body.append(announcerHost);

    const routeOriginal = document.createTextNode("Subscribe | unbottled.ai");
    const routeTranslated = document.createTextNode("Підписатися | unbottled.ai");
    announcerDiv.append(routeOriginal);
    await Promise.resolve();
    announcerDiv.removeChild(routeOriginal);
    await Promise.resolve();
    announcerDiv.append(routeTranslated);
    await Promise.resolve();
    announcerDiv.removeChild(routeOriginal);
    expect([...announcerDiv.childNodes]).toEqual([]);

    // Multi-pass Safari re-translation (text1 -> text2 -> text3) follows the
    // replacement chain to remove the live translated node cleanly.
    const chainedParent = document.createElement("p");
    const chainedV1 = document.createTextNode("Draft");
    const chainedV2 = document.createTextNode("Чернетка");
    const chainedV3 = document.createTextNode("Фінал");
    chainedParent.append(chainedV1);
    document.body.append(chainedParent);
    await Promise.resolve();
    chainedParent.replaceChild(chainedV2, chainedV1);
    await Promise.resolve();
    chainedParent.replaceChild(chainedV3, chainedV2);
    await Promise.resolve();
    chainedParent.removeChild(chainedV1);
    expect([...chainedParent.childNodes]).toEqual([]);

    jest.advanceTimersByTime(30_000);
    expect(events).toHaveLength(eventsBeforeShadow + 1);
    expect(events[eventsBeforeShadow]).toMatchObject({
      summary: true,
      outcomeCount: 3,
      uncertainCount: 0,
      operations: "removeChild:removedReplacement=3",
    });

    const appendButton = document.createElement("button");
    const retainedLabel = Object.assign(document.createTextNode("Retained"), {
      __reactFiber$fixture: true,
    });
    const nextLabel = document.createTextNode("Next");
    appendButton.append(retainedLabel);
    document.body.append(appendButton);
    appendButton.insertBefore(nextLabel, document.createTextNode("Old"));
    expect([...appendButton.childNodes]).toEqual([retainedLabel, nextLabel]);
    jest.advanceTimersByTime(30_000);
    expect(events.at(-1)).toMatchObject({
      operations: "insertBefore:appended=1",
      uncertainCount: 1,
      uncertainDetachedCount: 0,
      uncertainDetachedReferenceCount: 1,
      appendAnchorEvidence:
        "detached-reference/one-child/no-direct-font-wrapper/no-foreign-child",
    });

    const observedButton = document.createElement("button");
    const observedLabel = document.createTextNode("Old");
    const observedSibling = document.createElement("span");
    observedButton.append(observedLabel, observedSibling);
    document.body.append(observedButton);
    observedButton.removeChild(observedLabel);
    await Promise.resolve();
    const inserted = document.createTextNode("New");
    observedButton.insertBefore(inserted, observedLabel);
    expect([...observedButton.childNodes]).toEqual([inserted, observedSibling]);
    jest.advanceTimersByTime(30_000);
    expect(events.at(-1)).toMatchObject({
      operations: "insertBefore:insertedBeforeRemovalSuccessor=1",
      uncertainCount: 1,
    });

    const translatedRow = document.createElement("div");
    const leftWord = document.createElement("font");
    const rightWord = document.createElement("font");
    leftWord.style.verticalAlign = "inherit";
    rightWord.style.verticalAlign = "inherit";
    const originalWord = document.createTextNode("Original");
    translatedRow.append(leftWord, originalWord, rightWord);
    document.body.append(translatedRow);
    translatedRow.removeChild(originalWord);
    await Promise.resolve();
    const unrelatedChild = document.createElement("span");
    translatedRow.append(unrelatedChild);
    const reactChild = document.createElement("strong");
    translatedRow.insertBefore(reactChild, originalWord);
    expect([...translatedRow.childNodes]).toEqual([
      leftWord,
      reactChild,
      rightWord,
      unrelatedChild,
    ]);
    jest.advanceTimersByTime(30_000);
    expect(events.at(-1)).toMatchObject({
      operations: "insertBefore:insertedBeforeRemovalSuccessor=1",
      uncertainCount: 1,
    });

    const splitTranslation = document.createElement("div");
    const original = document.createTextNode("Before translation");
    const tail = document.createElement("span");
    const translatedWord = document.createElement("font");
    translatedWord.style.verticalAlign = "inherit";
    splitTranslation.append(original, tail);
    document.body.append(splitTranslation);
    splitTranslation.removeChild(original);
    await Promise.resolve();
    const extra = document.createElement("span");
    splitTranslation.append(extra);
    await Promise.resolve();
    splitTranslation.insertBefore(translatedWord, tail);
    splitTranslation.removeChild(original);
    expect([...splitTranslation.childNodes]).toEqual([tail, extra]);

    const changedButton = document.createElement("button");
    const changedLabel = document.createTextNode("Old");
    const changedSibling = document.createElement("span");
    const intervening = document.createElement("span");
    changedButton.append(changedLabel, changedSibling);
    document.body.append(changedButton);
    changedButton.removeChild(changedLabel);
    await Promise.resolve();
    changedButton.prepend(intervening);
    const later = document.createTextNode("New");
    changedButton.insertBefore(later, changedLabel);
    expect([...changedButton.childNodes]).toEqual([
      intervening,
      changedSibling,
      later,
    ]);

    // Quark browser inline translator wraps text in <font class="quark-translated-font">
    // without Google's vertical-align inline style (prod Uk6qBgQkmsD16PeC).
    const quarkLink = document.createElement("a");
    const quarkOriginal = document.createTextNode("Sign up");
    const quarkFont = document.createElement("font");
    quarkFont.id = "target_xmkfk4r0h_164";
    quarkFont.className =
      "quark-translated-font quark-translated-inline-font notranslate";
    quarkFont.textContent = "注册";
    quarkLink.append(quarkOriginal);
    document.body.append(quarkLink);
    quarkLink.replaceChild(quarkFont, quarkOriginal);
    await Promise.resolve();
    expect(getDomEnvironmentHints().extensionMarkers).toContain(
      "quarkTranslate",
    );
    quarkLink.removeChild(quarkOriginal);
    expect([...quarkLink.childNodes]).toEqual([]);

    // Chained translator font replacement (`#text` -> `<font>` -> `<font>` inside
    // an `<li>` with multiple `<font>` siblings, prod `i7puBu8qsF-RPx2g`):
    // `insertBefore` with the original detached `#text` anchor must follow the
    // replacement chain to the current `<font>` wrapper instead of appending.
    const li = document.createElement("li");
    const firstFont = document.createElement("font");
    firstFont.style.verticalAlign = "inherit";
    firstFont.textContent = "첫째";
    const originalAnchor = document.createTextNode("second");
    const secondFontV1 = document.createElement("font");
    secondFontV1.style.verticalAlign = "inherit";
    secondFontV1.textContent = "둘째1";
    const secondFontV2 = document.createElement("font");
    secondFontV2.style.verticalAlign = "inherit";
    secondFontV2.textContent = "둘째2";
    li.append(firstFont, originalAnchor);
    document.body.append(li);
    li.replaceChild(secondFontV1, originalAnchor);
    await Promise.resolve();
    li.replaceChild(secondFontV2, secondFontV1);
    await Promise.resolve();
    const chainedInserted = document.createElement("span");
    chainedInserted.textContent = "middle";
    li.insertBefore(chainedInserted, originalAnchor);
    expect([...li.childNodes]).toEqual([
      firstFont,
      chainedInserted,
      secondFontV2,
    ]);

    // Google Translate inserts every wrapper of an element first and removes
    // the texts afterwards (the order its own script was recorded with).
    const paragraph = document.createElement("li");
    const texts = ["The river runs ", " past the old ", " fishes there"].map(
      (value) => document.createTextNode(value),
    );
    paragraph.append(
      texts[0] ?? "",
      document.createElement("strong"),
      texts[1] ?? "",
      document.createElement("em"),
      texts[2] ?? "",
    );
    document.body.append(paragraph);
    await Promise.resolve();
    const wrappers = texts.map((text) => {
      const font = document.createElement("font");
      font.style.verticalAlign = "inherit";
      paragraph.insertBefore(font, text);
      return font;
    });
    await Promise.resolve();
    for (const text of texts) {
      paragraph.removeChild(text);
    }
    await Promise.resolve();
    const streamed = document.createElement("b");
    paragraph.insertBefore(streamed, texts[1] ?? null);
    expect(streamed.nextSibling).toBe(wrappers[1]);
    for (const [index, text] of texts.entries()) {
      paragraph.removeChild(text);
      expect(wrappers[index]?.parentNode).toBeNull();
    }
    expect([...paragraph.children].map((child) => child.localName)).toEqual([
      "strong",
      "b",
      "em",
    ]);

    // Microsoft Translator can keep the replaced text in an element that is
    // no longer on the page. Its stand-in still leaves with the text.
    const msParent = document.createElement("li");
    const msOriginal = document.createTextNode("Original");
    const msStandIn = document.createElement("font");
    msParent.append(msOriginal);
    document.body.append(msParent);
    await Promise.resolve();
    msParent.replaceChild(msStandIn, msOriginal);
    document.createElement("font").append(msOriginal);
    await Promise.resolve();
    const beforeStandIn = document.createElement("b");
    msParent.insertBefore(beforeStandIn, msOriginal);
    expect(beforeStandIn.nextSibling).toBe(msStandIn);
    msParent.removeChild(msOriginal);
    expect([...msParent.childNodes]).toEqual([beforeStandIn]);

    // Another tool swaps the text for its own element in one replaceChild
    // (prod E20V887VR70HTec-): that element leaves with the text.
    const swappedParent = document.createElement("span");
    const swappedText = document.createTextNode("Thinking");
    const swappedElement = document.createElement("span");
    swappedParent.append(document.createElement("i"), swappedText);
    document.body.append(swappedParent);
    await Promise.resolve();
    swappedParent.replaceChild(swappedElement, swappedText);
    await Promise.resolve();
    swappedParent.removeChild(swappedText);
    expect(swappedElement.parentNode).toBeNull();
    expect(swappedParent.childNodes).toHaveLength(1);

    // A script moves the text into its own element and then changes the
    // wording there, so the last removal is not from the parent React knows
    // (prod RjaFmP1lp2iRyfQV). The element leaves with the text.
    const heldParent = document.createElement("button");
    const heldText = document.createTextNode("Send");
    const heldIcon = document.createElement("i");
    heldParent.append(heldText, heldIcon);
    document.body.append(heldParent);
    await Promise.resolve();
    const holder = document.createElement("span");
    heldParent.insertBefore(holder, heldText);
    holder.append(heldText);
    await Promise.resolve();
    holder.textContent = "Senden";
    await Promise.resolve();
    const besideHolder = document.createElement("b");
    heldParent.insertBefore(besideHolder, heldText);
    expect(besideHolder.nextSibling).toBe(holder);
    heldParent.removeChild(heldText);
    expect([...heldParent.childNodes]).toEqual([besideHolder, heldIcon]);

    // It stays while it still holds another text of ours.
    const sharedParent = document.createElement("button");
    const goneText = document.createTextNode("One");
    const keptText = Object.assign(document.createTextNode("Two"), {
      __reactFiber$fixture: true,
    });
    sharedParent.append(goneText, keptText);
    document.body.append(sharedParent);
    await Promise.resolve();
    const sharedHolder = document.createElement("span");
    sharedParent.append(sharedHolder);
    sharedHolder.append(goneText, keptText);
    await Promise.resolve();
    goneText.remove();
    await Promise.resolve();
    sharedParent.removeChild(goneText);
    expect(keptText.isConnected).toBe(true);

    // A tool splits the text into several nodes in one step, in our parent or
    // in its own wrapper that also holds our icon (prod E20V887VR70HTec-). All
    // pieces leave with the text, the icon stays.
    for (const wrapped of [false, true]) {
      const button = document.createElement("button");
      const label = document.createTextNode("Thinking");
      const icon = Object.assign(document.createElement("i"), {
        __reactFiber$fixture: true,
      });
      button.append(icon, label);
      document.body.append(button);
      await Promise.resolve();
      const host = wrapped ? document.createElement("span") : button;
      if (wrapped) {
        button.append(host);
        host.append(icon, label);
        await Promise.resolve();
      }
      label.replaceWith(
        document.createElement("mark"),
        document.createTextNode("king"),
      );
      await Promise.resolve();
      button.removeChild(label);
      expect(button.textContent).toBe("");
      expect(button.querySelector("mark")).toBeNull();
      expect(icon.parentNode).toBe(host);
    }

    // Microsoft Translator puts a plain <font> beside the text and keeps the
    // text in another one outside the page, in either order (prod
    // u3ixuWBsVRaPP5ts).
    for (const insertsFirst of [true, false]) {
      const summary = document.createElement("summary");
      const original = document.createTextNode("Details");
      summary.append(original);
      document.body.append(summary);
      await Promise.resolve();
      const shown = document.createElement("font");
      shown.textContent = "Detalles";
      const kept = document.createElement("font");
      if (insertsFirst) {
        summary.insertBefore(shown, original);
        kept.append(original);
      } else {
        kept.append(original);
        summary.append(shown);
      }
      await Promise.resolve();
      const icon = document.createElement("b");
      summary.insertBefore(icon, original);
      expect([...summary.childNodes]).toEqual([icon, shown]);
      summary.removeChild(original);
      expect([...summary.childNodes]).toEqual([icon]);
    }

    const batch = document.createElement("li");
    const originalFirst = document.createTextNode("First");
    const originalSecond = document.createTextNode("Second");
    batch.append(originalFirst, originalSecond);
    document.body.append(batch);
    await Promise.resolve();
    const firstTranslation = document.createElement("font");
    firstTranslation.style.verticalAlign = "inherit";
    const secondTranslation = document.createElement("font");
    secondTranslation.style.verticalAlign = "inherit";
    batch.replaceChildren(firstTranslation, secondTranslation);
    await Promise.resolve();
    const betweenTranslations = document.createElement("span");
    batch.insertBefore(betweenTranslations, originalSecond);
    expect([...batch.childNodes]).toEqual([
      firstTranslation,
      betweenTranslations,
      secondTranslation,
    ]);
    batch.removeChild(originalFirst);
    expect([...batch.childNodes]).toEqual([
      betweenTranslations,
      secondTranslation,
    ]);

    const ambiguous = document.createElement("li");
    const ambiguousFirst = document.createTextNode("First");
    const ambiguousSecond = document.createTextNode("Second");
    const singleTranslation = document.createElement("font");
    singleTranslation.style.verticalAlign = "inherit";
    ambiguous.append(ambiguousFirst, ambiguousSecond);
    document.body.append(ambiguous);
    await Promise.resolve();
    ambiguous.replaceChildren(singleTranslation);
    await Promise.resolve();
    ambiguous.removeChild(ambiguousFirst);
    expect([...ambiguous.childNodes]).toEqual([singleTranslation]);
    jest.advanceTimersByTime(30_000);
    expect(events.at(-1)).toMatchObject({
      domGuardStructure: expect.stringContaining(
        "observer-2removed-1added-1fonts",
      ),
    });

    const summary = events.at(-1);
    expect(summary).toMatchObject({
      summary: true,
      uncertainDetachedReferenceCount: expect.any(Number),
    });

    // Detached-tree reference (e.g., MS Translator moved #text into a detached <font>)
    // must count as detached-reference and not moved-reference.
    const msLi = document.createElement("li");
    const msText = document.createTextNode("Original");
    const msDetachedFont = document.createElement("font");
    msLi.append(msText);
    document.body.append(msLi);
    await Promise.resolve();
    msLi.removeChild(msText);
    msDetachedFont.append(msText);
    const msInserted = document.createElement("span");
    msLi.insertBefore(msInserted, msText);
    jest.advanceTimersByTime(30_000);
    expect(events.at(-1)).toMatchObject({
      summary: true,
      appendAnchorEvidence: expect.stringContaining("detached-reference/"),
    });

    // A translated list retained a foreign child after removing a React
    // element. The warning should record the removal even in the same tick.
    const list = document.createElement("li");
    const removedLink = Object.assign(document.createElement("a"), {
      __reactFiber$fixture: true,
    });
    const translatorFont = document.createElement("font");
    list.append(removedLink);
    document.body.append(list);
    list.replaceChild(translatorFont, removedLink);
    list.removeChild(removedLink);
    jest.advanceTimersByTime(30_000);
    expect([...list.children]).toEqual([translatorFont]);
    expect(events.at(-1)).toMatchObject({
      operations: "removeChild:alreadyDetached=1",
      uncertainCount: 1,
      domGuardStructure: expect.stringContaining("observer-1removed-1added-1fonts"),
    });
  } finally {
    stop();
    dom.window.close();
    await Promise.resolve();
    for (const [index, name] of names.entries()) {
      const descriptor = original[index];
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    }
    jest.useRealTimers();
  }
});
