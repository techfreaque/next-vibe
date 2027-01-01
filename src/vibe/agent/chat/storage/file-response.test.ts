import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";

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
    expect(headers?.get("Cache-Control")).toBe("private");
  }
});

it("keeps the sandbox on a revalidated answer", async () => {
  const headers = await headersOf(
    "image/svg+xml",
    new Request("http://localhost/file", { headers: { "If-None-Match": "*" } }),
  );
  expect(headers?.get("Content-Security-Policy")).toBe("sandbox");
});

it("leaves pictures unrestricted but never sniffed", async () => {
  const headers = await headersOf("image/png");
  expect(headers?.has("Content-Security-Policy")).toBe(false);
  expect(headers?.get("X-Content-Type-Options")).toBe("nosniff");
});
