import { describe, expect, it } from "bun:test";

import {
  inFlightRequestCount,
  trackInFlightRequest,
  trackStreamingResponse,
} from "./in-flight-requests";

describe("HTTP drain", () => {
  it("keeps a streaming API response in flight after its handler returns", async () => {
    let emitLast: (() => void) | undefined;
    const body = new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(Uint8Array.of(1));
        emitLast = (): void => {
          controller.enqueue(Uint8Array.of(2));
          controller.close();
        };
      },
    });
    const finishHandler = trackInFlightRequest();
    const response = trackStreamingResponse(
      new Response(body, {
        headers: { "content-type": "text/event-stream" },
      }),
    );
    finishHandler();

    expect(response.headers.get("content-type")).toBe("text/event-stream");
    const reader = response.body?.getReader();
    expect((await reader?.read())?.value).toEqual(Uint8Array.of(1));
    expect(inFlightRequestCount()).toBe(1);
    emitLast?.();
    expect((await reader?.read())?.value).toEqual(Uint8Array.of(2));
    expect((await reader?.read())?.done).toBe(true);
    expect(inFlightRequestCount()).toBe(0);
  });

  it("releases the drain counter even when client cancellation fails", async () => {
    const body = new ReadableStream<Uint8Array>({
      cancel: (): Promise<void> =>
        Promise.reject(new Error("upstream already disconnected")),
    });
    const response = trackStreamingResponse(new Response(body));
    expect(inFlightRequestCount()).toBe(1);
    await expect(response.body?.cancel()).rejects.toThrow(
      "upstream already disconnected",
    );
    expect(inFlightRequestCount()).toBe(0);
  });
});
