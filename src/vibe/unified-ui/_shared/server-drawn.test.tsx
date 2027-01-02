/// <reference path="../hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX, Suspense, use, useLayoutEffect, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToReadableStream } from "react-dom/server";

import { ServerDrawn } from "./server-drawn";
import { DetailSuspense } from "./widget-suspense";

/** Longer than what a server sends at once with the page around it. */
const LONG = "picture ".repeat(4000);

function Content(): JSX.Element {
  // Made anew on each try, as a loader called while drawing does.
  const text = use(Promise.resolve(LONG));
  return (
    <DetailSuspense fallback="waiting">
      <p>{text}</p>
    </DetailSuspense>
  );
}

let release: () => void = () => undefined;

function Page(): JSX.Element {
  const [ready, setReady] = useState(false);
  const [round, setRound] = useState(0);
  // The page around it re-renders right after it came alive, as a chat does.
  useLayoutEffect(() => {
    setRound(1);
    release = (): void => setReady(true);
  }, []);
  return (
    <main data-round={round}>
      <b>before</b>
      <ServerDrawn ready={ready}>
        {ready ? <p>{LONG}</p> : <Content />}
      </ServerDrawn>
      <b>after</b>
    </main>
  );
}

const page = (
  <Suspense fallback="loading">
    <Page />
  </Suspense>
);

it("keeps what the server drew until the content is ready", async () => {
  const stream = await renderToReadableStream(page);
  await stream.allReady;
  const html = await new Response(stream).text();
  const before = html.indexOf("before");
  // In its place between the texts, not sent after them.
  expect(html.slice(before, html.indexOf("after", before))).toContain(LONG);
  expect(html).not.toContain("waiting");

  const dom = new JSDOM("<!doctype html><body></body>", {
    runScripts: "outside-only",
  });
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  // A boundary sent after the page is put in place by an inline script.
  container.innerHTML = html.includes("<main")
    ? `<!--$-->${html.slice(html.indexOf("<main"), html.indexOf("</main>") + 7)}<!--/$-->`
    : html;
  const drawn = container.querySelector("p");
  expect(drawn?.textContent).toBe(LONG);

  const names = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"] as const;
  const previous = names.map(
    (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  const errors: string[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(container, page, {
        onRecoverableError: (error) => {
          errors.push(String(error));
        },
      });
    });
    expect(container.querySelector("main")?.dataset.round).toBe("1");
    expect(container.querySelector("p")).toBe(drawn);

    await act(async () => release());
    const live = container.querySelectorAll("p");
    expect(live).toHaveLength(1);
    expect(live[0]).not.toBe(drawn);
    expect(live[0]?.textContent).toBe(LONG);
    expect(errors).toEqual([]);
  } finally {
    await act(async () => root?.unmount());
    for (const [name, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    }
  }
});
