/// <reference path="../../../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { useElapsed } from "./use-elapsed";

const startedAt = new Date(Date.now() - 5000);

function Timer(): JSX.Element {
  const elapsed = useElapsed(startedAt, true);
  return <p>{elapsed >= 1000 ? <span>{elapsed}</span> : null}</p>;
}

it("takes a running timer over from the server without a mismatch, then counts", async () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const { document } = dom.window;
  const container = document.createElement("div");
  container.innerHTML = renderToString(<Timer />);
  expect(container.textContent).toBe("");

  const names = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = names.map(
    (name): [string, PropertyDescriptor | undefined] => [
      name,
      Object.getOwnPropertyDescriptor(globalThis, name),
    ],
  );
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    const mismatches: string[] = [];
    const root = await act(async () =>
      hydrateRoot(container, <Timer />, {
        onRecoverableError: (error) => mismatches.push(String(error)),
      }),
    );
    expect(mismatches).toEqual([]);
    expect(Number(container.textContent)).toBeGreaterThanOrEqual(4000);
    await act(async () => root.unmount());
  } finally {
    for (const [name, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    }
    dom.window.close();
  }
});
