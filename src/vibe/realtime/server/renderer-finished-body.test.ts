import { describe, expect, it } from "bun:test";

import { rendererFinishedBody } from "./http-proxy";

function readerOf(chunks: Uint8Array[], closeAfter: boolean) {
  let next = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      const chunk = chunks[next++];
      if (chunk) {
        controller.enqueue(chunk);
      } else if (closeAfter) {
        controller.close();
      }
    },
  }).getReader();
}

describe("rendererFinishedBody", () => {
  it("is true once every declared byte was read", async () => {
    const reader = readerOf([], false);
    expect(
      await rendererFinishedBody({
        reader,
        pulling: false,
        bytesRead: 100,
        declaredLength: 100,
      }),
    ).toBe(true);
    expect(
      await rendererFinishedBody({
        reader,
        pulling: false,
        bytesRead: 40,
        declaredLength: 100,
      }),
    ).toBe(false);
  });

  it("is false while the proxy waits on the renderer", async () => {
    expect(
      await rendererFinishedBody({
        reader: readerOf([], true),
        pulling: true,
        bytesRead: 0,
        declaredLength: Number.NaN,
      }),
    ).toBe(false);
  });

  it("is true for a chunked body whose end is already waiting", async () => {
    expect(
      await rendererFinishedBody({
        reader: readerOf([], true),
        pulling: false,
        bytesRead: 10,
        declaredLength: Number.NaN,
      }),
    ).toBe(true);
  });

  it("is false for a chunked body that still has data to send", async () => {
    expect(
      await rendererFinishedBody({
        reader: readerOf([new Uint8Array([1])], true),
        pulling: false,
        bytesRead: 10,
        declaredLength: Number.NaN,
      }),
    ).toBe(false);
  });
});
