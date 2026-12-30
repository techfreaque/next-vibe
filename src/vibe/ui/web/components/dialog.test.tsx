/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  pretendToBeVisual: true,
});
const replaced = new Map<string, PropertyDescriptor | undefined>();

beforeAll(() => {
  const { window } = dom;
  for (const [name, value] of Object.entries({
    window,
    document: window.document,
    navigator: window.navigator,
    HTMLElement: window.HTMLElement,
    HTMLInputElement: window.HTMLInputElement,
    Node: window.Node,
    NodeFilter: window.NodeFilter,
    CustomEvent: window.CustomEvent,
    MutationObserver: window.MutationObserver,
    getComputedStyle: window.getComputedStyle,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    replaced.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  }
});

afterAll(() => {
  for (const [name, descriptor] of replaced) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  dom.window.close();
});

/** What has the focus once a dialog opened over a focused field. */
async function focusAfterOpening(
  startOnDialog: boolean,
): Promise<string | null> {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Dialog, DialogContent, DialogDescription, DialogTitle } =
    await import("./dialog");
  const page = document.createElement("div");
  const field = document.createElement("textarea");
  document.body.append(field, page);
  field.focus();
  const root = createRoot(page);
  await act(async () =>
    root.render(
      <Dialog open>
        <DialogContent startOnDialog={startOnDialog}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Text</DialogDescription>
          <button type="button" id="confirm">
            Confirm
          </button>
        </DialogContent>
      </Dialog>,
    ),
  );
  const active = document.activeElement;
  const focused = active?.getAttribute("role") ?? active?.id ?? null;
  await act(async () => root.unmount());
  document.body.replaceChildren();
  return focused;
}

describe("where a dialog starts", () => {
  it("starts on the dialog, not on the confirming button, when asked to", async () => {
    expect(await focusAfterOpening(true)).toBe("dialog");
  });

  it("starts on the first control otherwise", async () => {
    expect(await focusAfterOpening(false)).toBe("confirm");
  });
});
