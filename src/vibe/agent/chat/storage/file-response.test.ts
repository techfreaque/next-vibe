import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import sharp from "sharp";

import { serveStoredFile } from "./file-response";
import * as storage from "./index";
import { getStorageAdapter } from "./index";

const bytes = new Uint8Array([60, 115, 118, 103, 47, 62]);
let adapter: ReturnType<typeof spyOn<typeof storage, "getStorageAdapter">>;

beforeAll(() => {
  const real = getStorageAdapter();
  spyOn(real, "getFileStat").mockResolvedValue(null);
  adapter = spyOn(storage, "getStorageAdapter").mockReturnValue(real);
});
afterAll(() => {
  adapter.mockRestore();
});

async function headersOf(
  contentType: string,
  request?: Request,
): Promise<Headers | undefined> {
  const response = await serveStoredFile(
    {
      threadId: "thread",
      filename: "file.bin",
      contentType,
      inlineBytes: bytes,
    },
    request,
    { "Cache-Control": "private" },
  );
  return response?.headers;
}

it("sandboxes stored documents whatever route serves them", async () => {
  for (const type of ["image/svg+xml", "text/html", "application/xml"]) {
    const headers = await headersOf(type);
    expect(headers?.get("Content-Security-Policy")).toBe("sandbox");
    expect(headers?.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers?.get("Cache-Control")).toBe("private, no-transform");
  }
});

it("keeps the sandbox on a revalidated answer", async () => {
  const headers = await headersOf(
    "image/svg+xml",
    new Request("http://localhost/file", { headers: { "If-None-Match": "*" } }),
  );
  expect(headers?.get("Content-Security-Policy")).toBe("sandbox");
});

it("answers a thumbnail with a small webp and its own validator", async () => {
  const png = await sharp({
    create: { width: 1200, height: 1600, channels: 3, background: "#336699" },
  })
    .png()
    .toBuffer();
  const source = {
    threadId: "thread",
    filename: "file.png",
    contentType: "image/png",
    inlineBytes: new Uint8Array(png),
  };
  const url = "http://localhost/file?thumbnail=1";
  const small = await serveStoredFile(source, new Request(url), {});
  expect(small?.headers.get("Content-Type")).toBe("image/webp");
  const body = Buffer.from((await small?.arrayBuffer()) ?? new ArrayBuffer(0));
  expect(await sharp(body).metadata()).toMatchObject({
    width: 640,
    height: 853,
  });
  const etag = small?.headers.get("ETag") ?? "";
  expect(etag).toEndWith('-thumb"');
  const again = await serveStoredFile(
    source,
    new Request(url, { headers: { "If-None-Match": etag } }),
    {},
  );
  expect(again?.status).toBe(304);
  const full = await serveStoredFile(
    source,
    new Request("http://localhost/file", {
      headers: { "If-None-Match": etag },
    }),
    {},
  );
  expect(full?.status).toBe(200);
  expect(full?.headers.get("Content-Type")).toBe("image/png");
});

it("leaves pictures unrestricted but never sniffed", async () => {
  const headers = await headersOf("image/png");
  expect(headers?.has("Content-Security-Policy")).toBe(false);
  expect(headers?.get("X-Content-Type-Options")).toBe("nosniff");
});
