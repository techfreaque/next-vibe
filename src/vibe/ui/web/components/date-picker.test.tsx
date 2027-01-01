/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

/** A day that does not exist stays in the box, says so and reaches the form. */

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost:3000/",
});

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    HTMLInputElement: dom.window.HTMLInputElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});

afterAll(() => {
  dom.window.close();
});

it("keeps an impossible date, says so and hands the text to the form", async () => {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { DatePicker } = await import("./date-picker");
  const host = dom.window.document.createElement("div");
  dom.window.document.body.append(host);
  const root = createRoot(host);
  const refused: string[] = [];
  const days: (Date | undefined)[] = [];
  await act(async () => {
    root.render(
      <DatePicker
        locale="de-DE"
        value={new Date(2027, 0, 15)}
        onChange={(day) => days.push(day)}
        onUnreadable={(text) => refused.push(text)}
      />,
    );
  });
  const input = host.querySelector("input");
  expect(input).not.toBeNull();
  if (!input) {
    return;
  }
  await act(async () => {
    // React reads the value through its own tracker; set it past that.
    Object.getOwnPropertyDescriptor(
      dom.window.HTMLInputElement.prototype,
      "value",
    )?.set?.call(input, "32.13.2027");
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });
  await act(async () => {
    input.dispatchEvent(
      new dom.window.FocusEvent("focusout", { bubbles: true }),
    );
  });
  expect(input.value).toBe("32.13.2027");
  expect(refused).toEqual(["32.13.2027"]);
  expect(days).toEqual([]);
  expect(host.querySelector("[role=alert]")?.textContent).toContain("31.12.");
  await act(async () => {
    root.unmount();
  });
});
