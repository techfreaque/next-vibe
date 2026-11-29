import { afterAll, describe, expect, it } from "bun:test";

import { checkProviderKey } from "./check-key";

const seen: { auth: string | null; xKey: string | null; method: string }[] = [];
const server = Bun.serve({
  port: 0,
  fetch(request) {
    seen.push({
      auth: request.headers.get("authorization"),
      xKey: request.headers.get("x-api-key"),
      method: request.method,
    });
    const status = Number(new URL(request.url).searchParams.get("status"));
    return new Response("", { status });
  },
});
const url = (status: number): string =>
  `http://127.0.0.1:${server.port}/check?status=${status}`;

afterAll(() => {
  void server.stop(true);
});

describe("checkProviderKey", () => {
  it("maps 2xx to valid, 401/403 to invalid, anything else to unknown", async () => {
    const check = (status: number): ReturnType<typeof checkProviderKey> =>
      checkProviderKey({ url: url(status), method: "GET", auth: "bearer" }, "k");
    expect(await check(200)).toBe("valid");
    expect(await check(401)).toBe("invalid");
    expect(await check(403)).toBe("invalid");
    expect(await check(500)).toBe("unknown");
    expect(await check(429)).toBe("unknown");
  });

  it("sends the key the way the provider expects", async () => {
    seen.length = 0;
    await checkProviderKey({ url: url(200), method: "GET", auth: "bearer" }, " a ");
    await checkProviderKey({ url: url(200), method: "GET", auth: "token" }, "b");
    await checkProviderKey({ url: url(200), method: "POST", auth: "x-api-key" }, "c");
    expect(seen).toEqual([
      { auth: "Bearer a", xKey: null, method: "GET" },
      { auth: "Token b", xKey: null, method: "GET" },
      { auth: null, xKey: "c", method: "POST" },
    ]);
  });

  it("never calls out for an empty key, and an unreachable host is unknown", async () => {
    expect(
      await checkProviderKey({ url: url(200), method: "GET", auth: "bearer" }, "  "),
    ).toBe("unknown");
    expect(
      await checkProviderKey(
        { url: "http://127.0.0.1:1/x", method: "GET", auth: "bearer" },
        "k",
      ),
    ).toBe("unknown");
  });
});
