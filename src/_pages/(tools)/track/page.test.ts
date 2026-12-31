import { afterEach, describe, expect, it, vi } from "vitest";

const LEAD = "0d5c4a7e-6a41-4c0e-9a7b-6d3f0b7c1a11";
const GUEST = { isPublic: true, leadId: LEAD, roles: [] };

let requestHeaders = new Headers();
const redirects: string[] = [];

vi.mock("next-vibe/ui/lib/headers", () => ({
  headers: async () => requestHeaders,
}));
vi.mock("next-vibe/ui/lib/redirect", () => ({
  redirect: (url: string) => {
    redirects.push(url);
  },
}));
vi.mock("next-vibe/identity/auth/repository", () => ({
  AuthRepository: { getAuthMinimalUser: async () => GUEST },
}));
vi.mock("./page-client", () => ({ default: () => null }));

async function open(query: Record<string, string>): Promise<string[]> {
  redirects.length = 0;
  const { tanstackLoader } = await import("./page");
  await tanstackLoader({
    params: Promise.resolve({ locale: "en-US" }),
    searchParams: Promise.resolve(query),
  });
  return [...redirects];
}

describe("/track", () => {
  afterEach(() => {
    requestHeaders = new Headers();
  });

  it("sends an invited guest to signup without any page script", async () => {
    expect(
      await open({ ref: "example-code", url: "/story/newsletter" }),
    ).toEqual([
      "/en-US/user/signup?callbackUrl=%2Fen-US%2Fstory%2Fnewsletter&ref=example-code",
    ]);
  });

  it("never follows an unsigned link to another site", async () => {
    expect(await open({ url: "https://evil.example/phish" })).toEqual([
      "/en-US",
    ]);
  });

  it("leaves a mail link without a browser navigation to the page", async () => {
    expect(await open({ leadId: LEAD, url: "/story" })).toEqual([]);
  });

  it("follows a mail link the browser navigated to", async () => {
    requestHeaders = new Headers({
      "sec-fetch-mode": "navigate",
      "sec-fetch-dest": "document",
    });
    expect(await open({ leadId: LEAD, url: "/story" })).toEqual([
      "/en-US/story",
    ]);
    // The mail's language holds without a cookie; its own mark is gone.
    expect(
      await open({ leadId: LEAD, url: "/threads?q=a%20b&lang=en-US#x" }),
    ).toEqual(["/en-US/threads?q=a%20b#x"]);
  });
});
