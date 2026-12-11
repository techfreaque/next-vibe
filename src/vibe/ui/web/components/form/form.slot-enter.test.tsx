/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX, useState } from "react";
import type { createRoot as CreateRoot } from "react-dom/client";

import type {
  SlotHost as SlotHostComponent,
  SlotPortal as SlotPortalComponent,
  SlotTarget,
} from "../slot-portal";
import type { Form as FormComponent } from "./form";

// react-dom detects input events once, when it loads: the jsdom globals must
// exist first, so everything that loads react-dom is imported below.
const dom = new JSDOM("<!doctype html><body></body>");
const keys = [
  "window",
  "document",
  "Element",
  "HTMLElement",
  "HTMLButtonElement",
  "HTMLInputElement",
  "HTMLFormElement",
  "IS_REACT_ACT_ENVIRONMENT",
] as const;
const previous = keys.map((key): [string, PropertyDescriptor | undefined] => [
  key,
  Object.getOwnPropertyDescriptor(globalThis, key),
]);
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  Element: dom.window.Element,
  HTMLElement: dom.window.HTMLElement,
  HTMLButtonElement: dom.window.HTMLButtonElement,
  HTMLInputElement: dom.window.HTMLInputElement,
  HTMLFormElement: dom.window.HTMLFormElement,
  IS_REACT_ACT_ENVIRONMENT: true,
});
afterAll(() => {
  for (const [key, descriptor] of previous) {
    if (descriptor) {
      Object.defineProperty(globalThis, key, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, key);
    }
  }
});
let createRoot: typeof CreateRoot;
let SlotHost: typeof SlotHostComponent;
let SlotPortal: typeof SlotPortalComponent;
let Form: typeof FormComponent;
beforeAll(async () => {
  ({ createRoot } = await import("react-dom/client"));
  ({ SlotHost, SlotPortal } = await import("../slot-portal"));
  ({ Form } = await import("./form"));
});

/**
 * A /tools page frame moves a widget's submit button into its control panel
 * (a slot host outside the <form>). Enter in a field must still submit.
 */
function Page({
  onSubmit,
  submitter,
}: {
  onSubmit: () => void;
  submitter: "slot" | "inline" | "none" | "disabled-slot";
}): JSX.Element {
  const [host, setHost] = useState<SlotTarget | null>(null);
  return (
    <div>
      <SlotHost onTarget={setHost} />
      <Form onSubmit={onSubmit}>
        <input name="a" id="field-a" />
        <input name="b" id="field-b" />
        <input type="checkbox" id="field-check" />
        {submitter === "inline" && <button type="submit">save</button>}
        {(submitter === "slot" || submitter === "disabled-slot") && (
          <SlotPortal target={host}>
            <button
              type="submit"
              id="slot-save"
              disabled={submitter === "disabled-slot"}
            >
              save
            </button>
          </SlotPortal>
        )}
      </Form>
    </div>
  );
}

async function render(
  submitter: "slot" | "inline" | "none" | "disabled-slot",
  run: (press: (id: string) => Promise<void>) => Promise<void>,
): Promise<number> {
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  let submits = 0;
  const root = createRoot(container);
  try {
    await act(async () => {
      root.render(
        <Page
          submitter={submitter}
          onSubmit={() => {
            submits += 1;
          }}
        />,
      );
    });
    await run(async (id) => {
      await act(async () => {
        dom.window.document.getElementById(id)?.dispatchEvent(
          new dom.window.KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
          }),
        );
      });
    });
  } finally {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  }
  return submits;
}

it("submits on Enter when the only submit button sits in a slot outside the form", async () => {
  const submits = await render("slot", async (press) => {
    await press("field-a");
    await press("field-b");
  });
  expect(submits).toBe(2);
});

it("leaves Enter alone for checkboxes, forms without a submit button and disabled ones", async () => {
  expect(await render("slot", (press) => press("field-check"))).toBe(0);
  expect(await render("none", (press) => press("field-a"))).toBe(0);
  expect(await render("disabled-slot", (press) => press("field-a"))).toBe(0);
});

it("lets the browser handle Enter when the form keeps its own submit button", async () => {
  // jsdom has no implicit submission: the form must not submit by itself.
  expect(await render("inline", (press) => press("field-a"))).toBe(0);
});
