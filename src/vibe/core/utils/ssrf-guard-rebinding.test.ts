/**
 * DNS rebinding: a name that resolves public at check time and internal at
 * connect time must never reach the internal address. Plain-http hops connect
 * to the validated address; the production branch is forced here.
 */

import { describe, expect, it, mock } from "bun:test";

import { Environment } from "../../env/env-util";

let answers: string[][] = [];
let pendingLookup: Promise<{ address: string; family: number }[]> | undefined;
mock.module("node:dns/promises", () => ({
  lookup: (): Promise<{ address: string; family: number }[]> =>
    pendingLookup ?? Promise.resolve(
      (answers.shift() ?? []).map((address) => ({ address, family: 4 })),
    ),
}));
mock.module("../env", () => ({
  coreEnv: { NODE_ENV: Environment.PRODUCTION, IS_PREVIEW_MODE: false },
}));

const loadGuard = (): Promise<typeof import("./ssrf-guard")> =>
  import("./ssrf-guard");

function recordingFetch(
  calls: { url: string; host: string | null }[],
): typeof globalThis.fetch {
  return Object.assign(
    (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
      calls.push({
        url: String(input),
        host: new Headers(init?.headers).get("host"),
      });
      return Promise.resolve(new Response("ok"));
    },
    { preconnect: globalThis.fetch.preconnect },
  );
}

describe("fetchPublicUrl DNS rebinding", () => {
  it("returns on abort before pending DNS completes and never dispatches that request", async () => {
    const { fetchPublicUrl } = await loadGuard();
    const lookup = Promise.withResolvers<{ address: string; family: number }[]>();
    pendingLookup = lookup.promise;
    const controller = new AbortController();
    const calls: { url: string; host: string | null }[] = [];
    const dnsStarted = Promise.withResolvers<void>();
    try {
      const request = fetchPublicUrl(
        "https://slow.example/",
        recordingFetch(calls),
        { signal: controller.signal },
        undefined,
        undefined,
        (progress) => {
          if (progress.stage === "start") {
            dnsStarted.resolve();
          }
        },
      );
      await dnsStarted.promise;
      controller.abort();
      await expect(request).rejects.toMatchObject({ name: "AbortError" });
    } finally {
      pendingLookup = undefined;
      lookup.resolve([{ address: "93.184.216.34", family: 4 }]);
      await lookup.promise;
    }
    expect(calls).toEqual([]);
  });

  it("preserves the caller's timeout after DNS completes", async () => {
    const { fetchPublicUrl } = await loadGuard();
    answers = [["93.184.216.34"]];
    const signal = AbortSignal.timeout(50);
    const calls: { url: string; host: string | null }[] = [];
    expect(
      await fetchPublicUrl("https://public.example/", recordingFetch(calls), {
        signal,
      }),
    ).not.toBeNull();
    await Bun.sleep(75);
    expect(signal.aborted).toBe(true);
  });

  it("connects plain http to the validated address with the original Host", async () => {
    // First answer is what the guard validates; a rebinding resolver would
    // hand the connect step an internal address next.
    const { fetchPublicUrl } = await loadGuard();
    answers = [["93.184.216.34"], ["169.254.169.254"]];
    const calls: { url: string; host: string | null }[] = [];
    const response = await fetchPublicUrl(
      "http://rebind.example:8080/a?b=1",
      recordingFetch(calls),
    );
    expect(response).not.toBeNull();
    expect(calls).toEqual([
      { url: "http://93.184.216.34:8080/a?b=1", host: "rebind.example:8080" },
    ]);
  });

  it("refuses a host whose validated answer is internal", async () => {
    const { fetchPublicUrl } = await loadGuard();
    answers = [["10.0.0.5"]];
    const calls: { url: string; host: string | null }[] = [];
    expect(
      await fetchPublicUrl("http://rebind.example/", recordingFetch(calls)),
    ).toBeNull();
    expect(calls).toEqual([]);
  });

  it("keeps https hostnames for certificate validation", async () => {
    const { pinHttpRequest } = await loadGuard();
    expect(
      pinHttpRequest("https://rebind.example/x", "93.184.216.34", {}).url,
    ).toBe("https://rebind.example/x");
    expect(
      pinHttpRequest("http://rebind.example/x", "2606:4700::1111", {}).url,
    ).toBe("http://[2606:4700::1111]/x");
  });

  it("refuses a redirect hop to a private literal or a service name resolving inside the network", async () => {
    const { fetchPublicUrl } = await loadGuard();
    for (const location of [
      "http://169.254.169.254/latest/meta-data",
      "http://172.20.0.5:6379/",
      "http://[::ffff:ac14:5]/",
      "http://redis:6379/",
      "http://unbottled-redis:6379/",
    ]) {
      // The public first hop validates; "redis" resolves to the docker network.
      answers = [["93.184.216.34"], ["172.20.0.5"]];
      let hops = 0;
      const calls: string[] = [];
      const redirecting = Object.assign(
        (input: string | URL | Request): Promise<Response> => {
          calls.push(String(input));
          hops += 1;
          return Promise.resolve(
            new Response(null, { status: 302, headers: { location } }),
          );
        },
        { preconnect: globalThis.fetch.preconnect },
      );
      const outcomes: (string | null)[] = [];
      const response = await fetchPublicUrl(
        "http://public.example/start",
        redirecting,
        {},
        (evidence) => outcomes.push(evidence.refusal),
      );
      expect(response).toBeNull();
      expect(hops).toBe(1);
      expect(calls).toEqual(["http://93.184.216.34/start"]);
      expect(outcomes).toEqual([
        "URL must not point to a private or loopback address",
      ]);
    }
  });

  it("refuses a service name that resolves to a docker address on the first hop", async () => {
    const { fetchPublicUrl } = await loadGuard();
    answers = [["172.20.0.5"]];
    const calls: { url: string; host: string | null }[] = [];
    expect(
      await fetchPublicUrl("http://redis:6379/", recordingFetch(calls)),
    ).toBeNull();
    expect(calls).toEqual([]);
  });
});

// Prod 2026-12-18 euhBY_Qjz6gxBvzM: a private Google Drive link ran out of
// redirects on its way to the sign-in page; the row named no hop.
describe("fetchPublicUrl redirect evidence", () => {
  it("reports the host of every redirect target, also when the limit is hit", async () => {
    const { fetchPublicUrl } = await loadGuard();
    answers = Array.from({ length: 7 }, () => ["93.184.216.34"]);
    const chain = [
      "https://drive.usercontent.example/download?id=x",
      "https://accounts.google.com/ServiceLogin?continue=x",
      "https://accounts.google.com/InteractiveLogin?continue=x",
      "https://accounts.google.com/v3/signin/identifier?continue=x",
      "https://accounts.google.com/v3/signin/identifier?continue=x",
      "https://accounts.google.com/v3/signin/identifier?continue=x",
    ];
    let hop = 0;
    const redirecting = Object.assign(
      (): Promise<Response> => {
        const location = chain[hop];
        hop += 1;
        return Promise.resolve(
          new Response(null, {
            status: 302,
            headers: location ? { location } : {},
          }),
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    );
    const outcomes: { refusal: string | null; redirectHosts?: string[] }[] = [];
    const response = await fetchPublicUrl(
      "https://drive.example/uc?export=download&id=x",
      redirecting,
      {},
      (outcome) => outcomes.push(outcome),
    );
    expect(response).toBeNull();
    expect(outcomes).toEqual([
      expect.objectContaining({
        refusal: "Redirect limit exceeded",
        redirectHosts: [
          "drive.usercontent.example",
          "accounts.google.com",
          "accounts.google.com",
          "accounts.google.com",
          "accounts.google.com",
          "accounts.google.com",
        ],
      }),
    ]);
  });
});
