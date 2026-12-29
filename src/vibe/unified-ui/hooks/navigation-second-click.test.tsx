// oxlint-disable-next-line typescript/triple-slash-reference -- include the shared ambient jsdom types in scoped checks
/// <reference path="./jsdom.d.ts" />

/** A second click while a view is still loading must not open another one. */
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import definition from "next-vibe/help-tool/definition";
import type { JSX } from "react";

const loads: PromiseWithResolvers<void>[] = [];
void mock.module("./preload-endpoint-widget", () => ({
  preloadEndpointWidget: (): Promise<void> => {
    const load = Promise.withResolvers<void>();
    loads.push(load);
    return load.promise;
  },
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

describe("a second click while a view loads", () => {
  it("does nothing, and clicks count again afterwards", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { NavigationStackProvider, useNavigationStack } =
      await import("./use-navigation-stack");
    let navigation: ReturnType<typeof useNavigationStack> | undefined;
    function Probe(): JSX.Element | null {
      navigation = useNavigationStack();
      return null;
    }
    const root = createRoot(dom.window.document.createElement("div"));
    const settle = (change: () => void): Promise<void> =>
      act(async () => {
        change();
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    const click = (): void => navigation?.push(definition.GET);
    await settle(() =>
      root.render(
        <NavigationStackProvider>
          <Probe />
        </NavigationStackProvider>,
      ),
    );

    await settle(() => {
      click();
      click();
    });
    await settle(click);
    expect(loads).toHaveLength(1);
    await settle(() => loads[0]?.resolve());
    expect(navigation?.stack).toHaveLength(1);
    expect(navigation?.isPushPending).toBe(false);

    await settle(click);
    expect(loads).toHaveLength(2);
    // A redirect after saving goes through while a view loads.
    await settle(() => navigation?.replace(definition.GET));
    expect(loads).toHaveLength(3);
    await settle(() => {
      loads[1]?.resolve();
      loads[2]?.resolve();
    });
    expect(navigation?.stack).toHaveLength(2);
    await settle(() => root.unmount());
  });
});
