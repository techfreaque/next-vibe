import { describe, expect, it } from "bun:test";
import { once } from "node:events";
import { createGunzip } from "node:zlib";

import { compressResponse } from "./response-compression";

const gzipRequest = new Request("http://localhost/en-US/story", {
  headers: { "accept-encoding": "gzip, deflate, br" },
});

describe("compressResponse", () => {
  it("gzips HTML and keeps every streamed chunk deliverable on its own", async () => {
    let push: (chunk: string) => void = () => undefined;
    let finish: () => void = () => undefined;
    const body = new ReadableStream<Uint8Array>({
      start(controller): void {
        push = (chunk): void => controller.enqueue(new TextEncoder().encode(chunk));
        finish = (): void => controller.close();
      },
    });
    const response = compressResponse(
      gzipRequest,
      new Response(body, {
        headers: { "content-type": "text/html; charset=utf-8", "set-cookie": "a=1" },
      }),
    );
    expect(response.headers.get("content-encoding")).toBe("gzip");
    expect(response.headers.get("vary")).toContain("Accept-Encoding");
    expect(response.headers.getSetCookie()).toEqual(["a=1"]);

    const gunzip = createGunzip();
    const seen: string[] = [];
    gunzip.on("data", (chunk: Buffer) => seen.push(chunk.toString()));
    const reader = response.body!.getReader();

    // The shell must arrive before the stream ends (Suspense streaming).
    push("<html><body>shell".padEnd(4000, "."));
    const first = await reader.read();
    const shell = once(gunzip, "data");
    gunzip.write(first.value!);
    await shell;
    expect(seen.join("")).toStartWith("<html><body>shell");

    push("<div>late boundary</div></body></html>");
    finish();
    for (let r = await reader.read(); !r.done; r = await reader.read()) {
      gunzip.write(r.value);
    }
    const decompressed = once(gunzip, "end");
    gunzip.end();
    await decompressed;
    expect(seen.join("")).toEndWith("<div>late boundary</div></body></html>");
  });

  it("leaves event streams, encoded, tiny and non-gzip requests alone", () => {
    const sse = new Response("data: 1\n\n", { headers: { "content-type": "text/event-stream" } });
    expect(compressResponse(gzipRequest, sse)).toBe(sse);
    const encoded = new Response("x", { headers: { "content-type": "text/html", "content-encoding": "br" } });
    expect(compressResponse(gzipRequest, encoded)).toBe(encoded);
    const tiny = new Response("ok", { headers: { "content-type": "text/plain", "content-length": "2" } });
    expect(compressResponse(gzipRequest, tiny)).toBe(tiny);
    const png = new Response("x".repeat(5000), { headers: { "content-type": "image/png" } });
    expect(compressResponse(gzipRequest, png)).toBe(png);
    const identity = new Request("http://localhost/", { headers: { "accept-encoding": "gzip;q=0, br" } });
    const html = new Response("x".repeat(5000), { headers: { "content-type": "text/html" } });
    expect(compressResponse(identity, html)).toBe(html);
  });
});
