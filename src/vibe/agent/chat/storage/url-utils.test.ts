/**
 * `makeAbsoluteStorageUrl`: server-side storage-URL construction.
 *
 * The regression this guards: on PROD the client env (`coreClientEnv`) bakes
 * NEXT_PUBLIC_APP_URL to the `http://localhost:3000` schema default at Docker
 * build time (no sentinel is injected for a key absent from the build env, so
 * the runtime patch never fixes it), which made generated-media URLs come back
 * as localhost links. The fix reads the SERVER env (`coreEnv`), which resolves
 * NEXT_PUBLIC_APP_URL from `process.env` at runtime. These tests stub `coreEnv`
 * to prove the prefix is taken from it, for both the prod-https and dev-localhost
 * cases.
 */
import { afterEach, beforeAll, describe, expect, it, mock } from "bun:test";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

const fakeEnv = { NEXT_PUBLIC_APP_URL: "https://unbottled.ai" };

function setAppUrl(value: string): void {
  fakeEnv.NEXT_PUBLIC_APP_URL = value;
}

// Registered at collection time, before beforeAll runs — so the SUT, imported
// inside beforeAll, resolves `coreEnv` to this stub instead of the server-only
// env singleton. A top-level `await import` is disallowed by the tsconfig.
void mock.module("next-vibe/core/env", () => ({ coreEnv: fakeEnv }));

let makeAbsoluteStorageUrl: (relativeUrl: string) => string;
let resolveStorageUrl: (url: string) => string;
let buildStorageFileUrl: (threadId: string, filename: string) => string;
let parseStorageUrl: typeof import("./url-utils").parseStorageUrl;
let isStorageFileOwner: typeof import("./url-utils").isStorageFileOwner;
let fetchStorageFileAsBase64: typeof import("./url-utils").fetchStorageFileAsBase64;

beforeAll(async () => {
  ({
    makeAbsoluteStorageUrl,
    resolveStorageUrl,
    buildStorageFileUrl,
    parseStorageUrl,
    isStorageFileOwner,
    fetchStorageFileAsBase64,
  } = await import("./url-utils"));
});

afterEach(() => {
  setAppUrl("https://unbottled.ai");
});

it("forwards the attachment cancellation signal to the guarded external fetch", async () => {
  const controller = new AbortController();
  const fetchImpl = mock(async (_input: RequestInfo | URL, _init?: RequestInit) => {
    controller.abort();
    return Promise.reject(new DOMException("Test cancelled", "AbortError"));
  });
  const result = await fetchStorageFileAsBase64(
    "https://93.184.216.34/audio.wav",
    undefined,
    Object.assign(fetchImpl, { preconnect: fetch.preconnect }),
    undefined,
    controller.signal,
  );
  expect(result).toBeNull();
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  expect(fetchImpl.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
});

describe("makeAbsoluteStorageUrl", () => {
  it("prefixes a relative URL with the runtime prod app URL", () => {
    setAppUrl("https://unbottled.ai");
    expect(makeAbsoluteStorageUrl("/api/en-GLOBAL/file/abc.png")).toBe(
      "https://unbottled.ai/api/en-GLOBAL/file/abc.png",
    );
  });

  it("still works in dev with a localhost app URL", () => {
    setAppUrl("http://localhost:3000");
    expect(makeAbsoluteStorageUrl("/api/en-GLOBAL/file/abc.png")).toBe(
      "http://localhost:3000/api/en-GLOBAL/file/abc.png",
    );
  });

  it("strips a trailing slash from the base before joining", () => {
    setAppUrl("https://unbottled.ai/");
    expect(makeAbsoluteStorageUrl("/x.png")).toBe("https://unbottled.ai/x.png");
  });

  it("leaves an already-absolute http URL untouched", () => {
    setAppUrl("https://unbottled.ai");
    expect(makeAbsoluteStorageUrl("http://example.com/x.png")).toBe(
      "http://example.com/x.png",
    );
  });

  it("leaves an already-absolute https URL untouched", () => {
    setAppUrl("https://unbottled.ai");
    expect(makeAbsoluteStorageUrl("https://cdn.example.com/x.png")).toBe(
      "https://cdn.example.com/x.png",
    );
  });

  // Prod 2026-11-16: a browser upload reached Venice as
  // "https://unbottled.aidata:image/jpeg;base64,...".
  it("never rebases data:, blob: or protocol-relative URLs", () => {
    setAppUrl("https://unbottled.ai");
    const dataUri = "data:image/jpeg;base64,/9j/4AAQ";
    expect(makeAbsoluteStorageUrl(dataUri)).toBe(dataUri);
    expect(resolveStorageUrl(dataUri)).toBe(dataUri);
    expect(makeAbsoluteStorageUrl("blob:https://x/1")).toBe("blob:https://x/1");
    expect(makeAbsoluteStorageUrl("//cdn.example.com/x.png")).toBe(
      "//cdn.example.com/x.png",
    );
  });
});

const FILE_PATH =
  "/api/en-GLOBAL/vibe/agent/chat/threads/files/t-1/f0000000-0000-0000-0000-000000000001.png";

it("uses the storage file reference embedded in a signed or legacy link", () => {
  const fileId = "f0000000-0000-0000-0000-000000000001";
  const threadId = "22222222-2222-4222-8222-222222222222";
  const mangled = `/api/en-US/agent/chat/threads/${threadId}/${fileId}.png`;
  expect(parseStorageUrl(`${FILE_PATH}?name=a/b.png#preview`)).toEqual({
    threadId: "t-1",
    fileId,
  });
  expect(parseStorageUrl(mangled)).toEqual({ threadId, fileId });
  expect(parseStorageUrl(FILE_PATH.replace(".png", ".png-original"))).toEqual({
    threadId: "t-1",
    fileId,
  });
});

describe("buildStorageFileUrl", () => {
  it("returns a host-free path regardless of the runtime app URL", () => {
    setAppUrl("http://localhost:3000");
    expect(
      buildStorageFileUrl("t-1", "f0000000-0000-0000-0000-000000000001.png"),
    ).toBe(FILE_PATH);
    setAppUrl("https://unbottled.ai");
    expect(
      buildStorageFileUrl("t-1", "f0000000-0000-0000-0000-000000000001.png"),
    ).toBe(FILE_PATH);
  });
});

describe("resolveStorageUrl", () => {
  it("resolves a portable path onto this instance", () => {
    setAppUrl("https://unbottled.ai");
    expect(resolveStorageUrl(FILE_PATH)).toBe(
      `https://unbottled.ai${FILE_PATH}`,
    );
  });

  it("rebases a URL minted on another host onto this instance", () => {
    setAppUrl("https://unbottled.ai");
    expect(resolveStorageUrl(`http://localhost:3000${FILE_PATH}`)).toBe(
      `https://unbottled.ai${FILE_PATH}`,
    );
  });

  it("passes third-party URLs through", () => {
    setAppUrl("https://unbottled.ai");
    expect(resolveStorageUrl("https://cdn.example.com/x.png")).toBe(
      "https://cdn.example.com/x.png",
    );
  });
});

describe("isStorageFileOwner", () => {
  const LEAD = "11111111-1111-4111-8111-111111111111";
  const OTHER_LEAD = "22222222-2222-4222-8222-222222222222";
  const USER = "33333333-3333-4333-8333-333333333333";
  const publicUser = {
    isPublic: true as const,
    leadId: LEAD,
    roles: [UserPermissionRole.PUBLIC],
  };
  const privateUser = {
    isPublic: false as const,
    id: USER,
    leadId: LEAD,
    roles: [UserPermissionRole.CUSTOMER],
  };

  it("never grants a public user a file with no owner ids", () => {
    // Regression: `uploadedBy !== undefined` passed for every public user
    expect(isStorageFileOwner({}, publicUser)).toBe(false);
  });

  it("grants by matching leadId, denies a foreign lead", () => {
    expect(isStorageFileOwner({ leadId: LEAD }, publicUser)).toBe(true);
    expect(isStorageFileOwner({ leadId: OTHER_LEAD }, publicUser)).toBe(false);
  });

  it("grants a logged-in uploader and their own incognito files", () => {
    expect(isStorageFileOwner({ uploadedBy: USER }, privateUser)).toBe(true);
    expect(isStorageFileOwner({ leadId: LEAD }, privateUser)).toBe(true);
    expect(
      isStorageFileOwner({ uploadedBy: "someone-else" }, privateUser),
    ).toBe(false);
  });
});
