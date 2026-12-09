import { expect, it } from "bun:test";

import { loadUnlimitedNodeStreamFetch } from "./unlimited-node-fetch";

const encoder = new TextEncoder();

async function readAll(response: Response): Promise<string> {
  return await response.text();
}

it("streams a quiet SSE response through undici and keeps status, headers and url", async () => {
  const server = Bun.serve({
    port: 0,
    fetch: () =>
      new Response(
        new ReadableStream<Uint8Array>({
          async start(controller): Promise<void> {
            controller.enqueue(encoder.encode("data: first\n\n"));
            await Bun.sleep(300);
            controller.enqueue(encoder.encode("data: second\n\n"));
            controller.close();
          },
        }),
        { status: 201, headers: { "content-type": "text/event-stream", "x-request-id": "fixture" } },
      ),
  });
  try {
    const send = await loadUnlimitedNodeStreamFetch();
    const response = await send(server.url, {
      method: "POST",
      body: '{"stream":true}',
    });
    expect(response.status).toBe(201);
    expect(response.headers.get("x-request-id")).toBe("fixture");
    expect(response.url).toBe(server.url.href);
    expect(await readAll(response)).toBe("data: first\n\ndata: second\n\n");
  } finally {
    await server.stop(true);
  }
});

it("still honours the run's abort signal while the supplier is silent", async () => {
  const server = Bun.serve({
    port: 0,
    fetch: () =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            controller.enqueue(encoder.encode("data: first\n\n"));
          },
        }),
        { headers: { "content-type": "text/event-stream" } },
      ),
  });
  try {
    const send = await loadUnlimitedNodeStreamFetch();
    const abort = new AbortController();
    const response = await send(server.url, {
      method: "POST",
      body: '{"stream":true}',
      signal: abort.signal,
    });
    const reader = response.body?.getReader();
    expect((await reader?.read())?.done).toBe(false);
    const pending = reader?.read();
    abort.abort(new Error("Stopped"));
    await expect(pending).rejects.toBeDefined();
  } finally {
    await server.stop(true);
  }
});

it("reuses one dispatcher for every stream", async () => {
  expect(loadUnlimitedNodeStreamFetch()).toBe(loadUnlimitedNodeStreamFetch());
});
