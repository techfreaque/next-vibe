/// <reference path="../../../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { createRoot } from "react-dom/client";

import { useInlineBlobUrl } from "./inline-blob-url";

const shown: Array<string | null> = [];

function Probe({
  data,
  attachmentId,
  tag,
}: {
  data: string | null;
  attachmentId: string;
  tag: string;
}): JSX.Element {
  const url = useInlineBlobUrl({
    data,
    mimeType: "image/png",
    // A new function every render, like the component's closure over logger.
    decode: () => `blob:test/${attachmentId}/${tag}`,
  });
  shown.push(url);
  return <span>{url}</span>;
}

it("revokes a blob URL only after a newer one replaced it, never while shown", async () => {
  const revoked: string[] = [];
  const revoke = spyOn(URL, "revokeObjectURL").mockImplementation((url) => {
    revoked.push(url);
  });
  const dom = new JSDOM("<!doctype html><body></body>");
  const globals = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = globals.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  let root: ReturnType<typeof createRoot> | undefined;
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = createRoot(container);
      root.render(<Probe data="AAAA" attachmentId="a1" tag="first" />);
    });
    expect(shown.at(-1)).toBe("blob:test/a1/first");

    // Re-render with a new decode closure: nothing is decoded or revoked.
    await act(async () => {
      root?.render(<Probe data="AAAA" attachmentId="a1" tag="second" />);
    });
    expect(shown.at(-1)).toBe("blob:test/a1/first");
    expect(revoked).toEqual([]);

    // New bytes: the old URL is revoked only after the new one is shown.
    await act(async () => {
      root?.render(<Probe data="BBBB" attachmentId="a1" tag="third" />);
    });
    expect(shown.at(-1)).toBe("blob:test/a1/third");
    expect(revoked).toEqual(["blob:test/a1/first"]);

    await act(async () => root?.unmount());
    root = undefined;
    expect(revoked).toEqual(["blob:test/a1/first", "blob:test/a1/third"]);
  } finally {
    await act(async () => root?.unmount());
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    revoke.mockRestore();
    dom.window.close();
  }
});
