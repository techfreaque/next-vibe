// oxlint-disable-next-line typescript/triple-slash-reference -- include the shared ambient jsdom types in scoped checks
/// <reference path="./jsdom.d.ts" />

/** Back from a record that a form in a modal has created leads to the page below the modal. */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import definition from "next-vibe/help-tool/definition";
import type { JSX } from "react";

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

describe("replacing the current view in the tool pane", () => {
  it("adds a history entry over a modal and rewrites it over a page", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useUrlNavStack } = await import("./use-url-nav-stack");
    const calls: string[] = [];
    let navigation: ReturnType<typeof useUrlNavStack>;
    function Probe(): JSX.Element | null {
      navigation = useUrlNavStack({
        enabled: true,
        history: {
          pushState: () => void calls.push("push"),
          replaceState: () => void calls.push("replace"),
          back: () => void calls.push("back"),
        },
        buildUrl: () => "/tools/x",
        readActiveEntry: () => null,
        onPopState: () => () => undefined,
      });
      return null;
    }
    const root = createRoot(dom.window.document.createElement("div"));
    await act(async () => root.render(<Probe />));

    await act(async () =>
      navigation?.push(definition.GET, { data: { query: "draft" } }),
    );
    await act(async () =>
      navigation?.push(definition.GET, { renderInModal: true }),
    );
    await act(async () =>
      navigation?.replace(definition.GET, {
        data: { query: "create in picker" },
        renderInModal: true,
      }),
    );
    expect(calls).toEqual(["push"]);
    expect(navigation?.stack.map(({ params }) => params.data?.query)).toEqual([
      "draft",
      "create in picker",
    ]);
    await act(async () => navigation?.pop());
    expect(navigation?.current?.params.data?.query).toBe("draft");
    expect(calls).toEqual(["push"]);

    await act(async () =>
      navigation?.push(definition.GET, { renderInModal: true }),
    );
    await act(async () => navigation?.replace(definition.GET));
    expect(calls).toEqual(["push", "push"]);
    expect(navigation?.stack).toHaveLength(1);

    await act(async () => navigation?.replace(definition.GET));
    expect(calls).toEqual(["push", "push", "replace"]);
    await act(async () => root.unmount());
  });

  it("remembers the page each address was opened from, also after Back", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useUrlNavStack } = await import("./use-url-nav-stack");
    let address = "";
    let popState = (): void => undefined;
    let navigation: ReturnType<typeof useUrlNavStack>;
    const entryOf = (
      name: string,
    ): { alias: string; params: Record<string, string> } => ({
      alias: "tool-help",
      params: { query: name },
    });
    function Probe(): JSX.Element | null {
      navigation = useUrlNavStack({
        enabled: true,
        history: {
          pushState: (url) => {
            address = url;
          },
          replaceState: (url) => {
            address = url;
          },
          back: () => undefined,
        },
        buildUrl: (entry) => entry?.params.query ?? "",
        readActiveEntry: () => (address ? entryOf(address) : null),
        onPopState: (handler) => {
          popState = handler;
          return () => undefined;
        },
      });
      return null;
    }
    const root = createRoot(dom.window.document.createElement("div"));
    await act(async () => root.render(<Probe />));
    const from = (): string | undefined =>
      navigation?.openedFrom === "base"
        ? "base"
        : navigation?.openedFrom?.params.data?.query;
    const open = (
      how: "push" | "replace",
      query: string,
      renderInModal = false,
    ): Promise<void> =>
      act(async () =>
        navigation?.[how](definition.GET, { data: { query }, renderInModal }),
      );

    // A "New" form at the base became its record: nothing below it.
    await open("replace", "contact");
    expect(from()).toBeUndefined();
    await open("push", "new-deal");
    expect(from()).toBe("contact");
    await open("replace", "deal");
    expect(from()).toBe("contact");
    await open("push", "accept", true);
    expect(from()).toBe("contact");
    await open("replace", "order");
    expect(from()).toBe("deal");

    address = "deal";
    await act(async () => popState());
    // The page of the address is loaded on demand.
    for (let wait = 0; wait < 200 && from() !== "contact"; wait += 1) {
      await act(async () => Bun.sleep(20));
    }
    expect(from()).toBe("contact");
    address = "";
    await act(async () => popState());
    await open("push", "contact");
    expect(from()).toBe("base");
    await act(async () => root.unmount());
  });
});
