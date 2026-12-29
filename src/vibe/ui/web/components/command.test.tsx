/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";

import { Command, CommandInput, CommandItem, CommandList } from "./command";

function Picker({
  suppliers,
  onPick,
}: {
  suppliers: string[];
  onPick: (value: string) => void;
}): JSX.Element {
  return (
    <Command shouldFilter={false}>
      <CommandInput value="farb" />
      <CommandList>
        {suppliers.map((supplier) => (
          <CommandItem key={supplier} value={supplier} onSelect={onPick}>
            {supplier}
          </CommandItem>
        ))}
        <CommandItem value="new" onSelect={onPick}>
          new
        </CommandItem>
      </CommandList>
    </Command>
  );
}

it("Enter picks the first row that a server search brings in later", async () => {
  const dom = new JSDOM("<!doctype html><body></body>", {
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = (): void => undefined;
  const replaced = {
    window,
    document: window.document,
    navigator: window.navigator,
    Event: window.Event,
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
    ResizeObserver: class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  const previous = Object.keys(replaced).map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  for (const [key, value] of Object.entries(replaced)) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  // React looks for a browser once, when it is imported.
  const { createRoot } = await import("react-dom/client");
  const container = window.document.createElement("div");
  window.document.body.append(container);
  const root = createRoot(container);
  const picked: string[] = [];
  const show = (suppliers: string[]): Promise<void> =>
    act(async () =>
      root.render(
        <Picker suppliers={suppliers} onPick={(value) => picked.push(value)} />,
      ),
    );
  const press = (key: string): Promise<void> =>
    act(async () => {
      container
        .querySelector("input")
        ?.dispatchEvent(
          new window.KeyboardEvent("keydown", { key, bubbles: true }),
        );
    });
  try {
    await show([]);
    await show(["Farbwerk", "Farbenhaus"]);
    await press("Enter");
    // The same rows again must not take the choice back.
    await press("ArrowDown");
    await show(["Farbwerk", "Farbenhaus"]);
    await press("Enter");
    expect(picked).toEqual(["Farbwerk", "Farbenhaus"]);
  } finally {
    await act(async () => root.unmount());
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    window.close();
  }
});
