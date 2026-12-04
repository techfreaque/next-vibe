import { describe, expect, it } from "bun:test";

import { fetchPublicUrl, isPrivateAddress } from "./ssrf-guard";

describe("isPrivateAddress", () => {
  it.each([
    "localhost",
    "localhost.",
    "api.localhost",
    "api.localhost.",
    "127.0.0.1",
    "0.0.0.0",
    "10.1.2.3",
    "100.64.0.1",
    "172.16.0.1",
    "172.31.255.255",
    "192.0.0.1",
    "192.168.1.1",
    "198.18.0.1",
    "169.254.169.254",
    "224.0.0.1",
    "240.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "[::1]",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::127.0.0.1",
    "::7f00:1",
    "::a9fe:a9fe",
    "64:ff9b::7f00:1",
    "64:ff9b:1::1",
    "fc00::1",
    "fd12:3456::1",
    "fe80::1",
    "fe90::1",
    "febf::1",
    "fec0::1",
    "ff02::1",
  ])("blocks %s", (host) => {
    expect(isPrivateAddress(host)).toBe(true);
  });

  it.each([
    "example.com",
    "8.8.8.8",
    "172.32.0.1",
    "100.128.0.1",
    "::ffff:8.8.8.8",
    "2606:4700::1111",
  ])("allows %s", (host) => {
    expect(isPrivateAddress(host)).toBe(false);
  });
});

describe("fetchPublicUrl", () => {
  it("returns null without throwing on a malformed redirect Location header", async () => {
    const outcomes: Array<{ redirectHops: number; refusal: string | null }> =
      [];
    const fetchImpl = Object.assign(
      (): Promise<Response> =>
        Promise.resolve(
          new Response(null, {
            status: 302,
            headers: { location: "http://[::1" },
          }),
        ),
      { preconnect: (): void => undefined },
    );

    const response = await fetchPublicUrl(
      "https://files.example.com/start",
      fetchImpl,
      {},
      (outcome) => {
        outcomes.push(outcome);
      },
    );
    expect(response).toBeNull();
    expect(outcomes).toEqual([
      { redirectHops: 1, refusal: "Invalid redirect URL" },
    ]);
  });
});
