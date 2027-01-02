// oxlint-disable-next-line typescript/triple-slash-reference -- include the shared ambient jsdom types in scoped checks
/// <reference path="./jsdom.d.ts" />

/** A page embedded in a record has a stack of its own, and the same gate. */
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import definition from "next-vibe/help-tool/definition";
import type { JSX } from "react";

void mock.module("./preload-endpoint-widget", () => ({
  preloadEndpointWidget: (): Promise<void> => Promise.resolve(),
}));

const dom = new JSDOM("<!doctype html><html><body></body></html>");
beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});
afterAll(() => {
  dom.window.close();
});

it("asks the gate of the page for the stacks embedded in it too", async () => {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { NavigationStackProvider, useNavigationStack } =
    await import("./use-navigation-stack");
  const stacks: Record<string, ReturnType<typeof useNavigationStack>> = {};
  function Probe({ name }: { name: string }): JSX.Element | null {
    stacks[name] = useNavigationStack();
    return null;
  }
  const asked: boolean[] = [];
  let isOpen = false;
  const root = createRoot(dom.window.document.createElement("div"));
  const settle = (change: () => void): Promise<void> =>
    act(async () => {
      change();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  await settle(() =>
    root.render(
      <NavigationStackProvider
        gate={(endpoint, options, embedded) => {
          asked.push(embedded);
          return isOpen && endpoint ? { ...options, responseOnly: true } : null;
        }}
      >
        <Probe name="page" />
        <NavigationStackProvider>
          <Probe name="part" />
        </NavigationStackProvider>
      </NavigationStackProvider>,
    ),
  );

  await settle(() => stacks.page?.push(definition.GET));
  await settle(() => stacks.part?.push(definition.GET));
  await settle(() => stacks.part?.replace(definition.GET));
  expect(asked).toEqual([false, true, true]);
  expect(stacks.page?.stack).toHaveLength(0);
  expect(stacks.part?.stack).toHaveLength(0);

  isOpen = true;
  await settle(() => stacks.part?.push(definition.GET));
  expect(stacks.part?.stack.map(({ responseOnly }) => responseOnly)).toEqual([
    true,
  ]);
  await settle(() => root.unmount());
});
