/**
 * The direct Fetch URL lane: RFC 9309 robots.txt matching, and the SSRF
 * guard's production branch (resolved private addresses, redirect hops).
 */

import { describe, expect, it, mock, spyOn } from "bun:test";

import { Environment } from "../../../env/env-util";

let answers: Record<string, string[]> = {};
const lookupFailures = new Map<string, string>();
mock.module("node:dns/promises", () => ({
  lookup: (host: string): Promise<{ address: string; family: number }[]> => {
    const code = lookupFailures.get(host);
    if (code) {
      return Promise.reject(
        Object.assign(new Error("DNS lookup failed"), { code }),
      );
    }
    return Promise.resolve(
      (answers[host] ?? []).map((address) => ({ address, family: 4 })),
    );
  },
}));
mock.module("../../../core/env", () => ({
  coreEnv: { NODE_ENV: Environment.PRODUCTION, IS_PREVIEW_MODE: false },
}));

const loadDirect = (): Promise<typeof import("./direct-fetch")> =>
  import("./direct-fetch");

function recordingFetch(
  calls: string[],
  respond: (url: string) => Response | Promise<Response>,
): typeof globalThis.fetch {
  return Object.assign(
    (input: string | URL | Request): Promise<Response> => {
      calls.push(String(input));
      return Promise.resolve(respond(String(input)));
    },
    { preconnect: globalThis.fetch.preconnect },
  );
}

const encode = (value: string): Uint8Array => new TextEncoder().encode(value);

/** A one-page PDF that shows `line`. */
function tinyPdf(line: string): string {
  const stream = `BT /F1 12 Tf 12 20 Td (${line}) Tj ET`;
  return [
      "%PDF-1.4",
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
      `4 0 obj << /Length ${String(stream.length)} >>\nstream\n${stream}\nendstream\nendobj`,
      "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
      "trailer << /Size 6 /Root 1 0 R >>",
      "%%EOF",
  ].join("\n");
}

describe("robotsAllows", () => {
  const robots = [
    "User-agent: *",
    "Disallow: /private",
    "Allow: /private/press",
    "Disallow: /*.pdf$",
    "",
    "User-agent: other-bot",
    "Disallow: /",
  ].join("\n");

  it("applies the longest matching rule of the * group", async () => {
    const { robotsAllows } = await loadDirect();
    expect(robotsAllows(robots, "unbottled-fetch", "/article")).toBe(true);
    expect(robotsAllows(robots, "unbottled-fetch", "/private/x")).toBe(false);
    expect(robotsAllows(robots, "unbottled-fetch", "/private/press/1")).toBe(
      true,
    );
    expect(robotsAllows(robots, "unbottled-fetch", "/doc/a.pdf")).toBe(false);
    expect(robotsAllows(robots, "unbottled-fetch", "/doc/a.pdf?x=1")).toBe(
      true,
    );
  });

  it("uses only the group naming our token when there is one", async () => {
    const { robotsAllows } = await loadDirect();
    const own = `${robots}\n\nUser-agent: Unbottled-Fetch\nDisallow: /article\n`;
    expect(robotsAllows(own, "unbottled-fetch", "/article")).toBe(false);
    expect(robotsAllows(own, "unbottled-fetch", "/private/x")).toBe(true);
    expect(
      robotsAllows(
        "User-agent: *\nDisallow: /",
        "unbottled-fetch",
        "/robots.txt",
      ),
    ).toBe(true);
  });

  it("lets Allow win a tie and treats an empty Disallow as no rule", async () => {
    const { robotsAllows } = await loadDirect();
    expect(
      robotsAllows("User-agent: *\nDisallow: /a\nAllow: /a", "x", "/a"),
    ).toBe(true);
    expect(robotsAllows("User-agent: *\nDisallow:", "x", "/anything")).toBe(
      true,
    );
  });
});

describe("fetchDirect application/octet-stream", () => {
  // Prod FGEzvWBOZ-zEJNro 2026-12-19: GitHub raw served an extensionless
  // text file as application/octet-stream and the page was refused.
  it("reads text bytes as plain text and refuses binary bytes", async () => {
    const { fetchDirect } = await loadDirect();
    answers = { "raw.example.com": ["93.184.215.14"] };
    const requests: string[] = [];
    const octet = { "content-type": "application/octet-stream" };
    const fetchImpl = recordingFetch(requests, (url) => {
      if (url.endsWith("/robots.txt")) {
        return new Response(null, { status: 404 });
      }
      return url.endsWith("/script")
        ? new Response("#!/bin/sh\necho 'hello'\n", { headers: octet })
        : new Response(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 1, 2, 3]), {
            headers: octet,
          });
    });
    const text = await fetchDirect(
      "https://raw.example.com/script",
      fetchImpl,
      5000,
    );
    expect(text).toMatchObject({
      ok: true,
      html: "#!/bin/sh\necho 'hello'\n",
      evidence: { contentSniff: "text", contentType: "text/plain" },
    });
    expect(
      await fetchDirect("https://raw.example.com/image", fetchImpl, 5000),
    ).toMatchObject({
      ok: false,
      evidence: { outcome: "unsupported-content-type", contentSniff: "binary" },
    });
  });

  // Prod FGEzvWBOZ-zEJNro 2027-01-02: a binary file of 7.7 MB under
  // octet-stream. Only its bytes say what the caller can do with it.
  it("reads a PDF and names a media file behind a generic type", async () => {
    const { fetchDirect } = await loadDirect();
    answers = { "files.example.com": ["93.184.215.14"] };
    const requests: string[] = [];
    const bodies: Record<string, BodyInit> = {
      "/doc": tinyPdf("Via a proxy"),
      "/clip": new Uint8Array([0, 0, 0, 24, ...encode("ftypisom"), 0, 0]),
      "/blob": new Uint8Array([0xde, 0xad, 0xbe, 0xef, 0]),
    };
    const fetchImpl = recordingFetch(requests, (url) => {
      const body = bodies[new URL(url).pathname];
      return body
        ? new Response(body, {
            headers: { "content-type": "application/force-download" },
          })
        : new Response(null, { status: 404 });
    });
    const read = (path: string): ReturnType<typeof fetchDirect> =>
      fetchDirect(`https://files.example.com${path}`, fetchImpl, 5000);
    const pdf = await read("/doc");
    expect(pdf).toMatchObject({
      ok: true,
      evidence: { contentSniff: "pdf", contentType: "application/pdf" },
    });
    expect(pdf.ok && pdf.html).toContain("Via a proxy");
    expect(await read("/clip")).toMatchObject({
      ok: false,
      evidence: { contentSniff: "binary", contentType: "video/mp4" },
    });
    expect(await read("/blob")).toMatchObject({
      ok: false,
      evidence: { contentSniff: "binary", contentMagic: "deadbeef" },
    });
  });

  it("reads source code and tables under their own text type", async () => {
    // Prod FGEzvWBO 2027-01-01: a C file as text/x-c was refused.
    const { fetchDirect, skipsHtmlConversion } = await loadDirect();
    answers = { "raw.example.com": ["93.184.215.14"] };
    const source = "#include <stdio.h>\nint main(void) { return 0; }\n";
    for (const type of [
      "text/x-c",
      "text/csv; charset=utf-8",
      // prod FGEzvWBO 2027-01-02: a stream playlist.
      "application/vnd.apple.mpegurl",
    ]) {
      const result = await fetchDirect(
        "https://raw.example.com/main.c",
        recordingFetch([], (url) =>
          url.endsWith("/robots.txt")
            ? new Response(null, { status: 404 })
            : new Response(source, { headers: { "content-type": type } }),
        ),
        5000,
      );
      expect(result).toMatchObject({ ok: true, html: source });
      expect(skipsHtmlConversion(result.evidence.contentType)).toBe(true);
    }
    expect(skipsHtmlConversion("text/html")).toBe(false);
  });

  it("tells text from binary bytes", async () => {
    const { looksLikeText } = await loadDirect();
    expect(looksLikeText(encode("plain text\twith tabs\r\nand lines"))).toBe(
      true,
    );
    expect(looksLikeText(encode("Zażółć gęślą jaźń"))).toBe(true);
    expect(looksLikeText(new Uint8Array([0x61, 0, 0x62]))).toBe(false);
    expect(looksLikeText(new Uint8Array([0xff, 0xfe, 0xfd]))).toBe(false);
    expect(looksLikeText(new Uint8Array([]))).toBe(false);
  });
});

describe("fetchDirect text and structured data", () => {
  it.each([
    [
      "application/rss+xml",
      "<rss><channel><title>News</title></channel></rss>",
    ],
    ["application/atom+xml", "<feed><title>News</title></feed>"],
    ["application/xml", "<report><title>News</title></report>"],
    ["text/xml", "<report><title>News</title></report>"],
    ["application/javascript", 'export const label = "<strong>News</strong>";'],
    ["text/javascript", 'export const label = "<strong>News</strong>";'],
  ])("returns %s unchanged", async (contentType, body) => {
    const { fetchDirect, skipsHtmlConversion } = await loadDirect();
    answers = { "feeds.example.com": ["93.184.215.14"] };
    const fetchImpl = recordingFetch([], (url) =>
      url.endsWith("/robots.txt")
        ? new Response(null, { status: 404 })
        : new Response(body, {
            headers: { "content-type": `${contentType}; charset=utf-8` },
          }),
    );

    const result = await fetchDirect(
      "https://feeds.example.com/feed",
      fetchImpl,
      5000,
    );

    expect(result).toMatchObject({
      ok: true,
      html: body,
      evidence: { contentType },
    });
    expect(skipsHtmlConversion(result.evidence.contentType)).toBe(true);
  });
});

describe("fetchDirect PDF pages", () => {
  it("extracts a bounded PDF response as text and leaves a damaged PDF downloadable", async () => {
    const { fetchDirect, skipsHtmlConversion } = await loadDirect();
    answers = { "documents.example.com": ["93.184.215.14"] };
    const pdf = tinyPdf("Public report");
    const fetchImpl = recordingFetch([], (url) => {
      if (url.endsWith("/robots.txt")) {
        return new Response(null, { status: 404 });
      }
      return new Response(url.endsWith("/report") ? pdf : "%PDF-1.4", {
        headers: { "content-type": "application/pdf" },
      });
    });

    const result = await fetchDirect(
      "https://documents.example.com/report",
      fetchImpl,
      5000,
    );
    expect(result).toMatchObject({
      ok: true,
      html: expect.stringContaining("Public report"),
      evidence: { contentType: "application/pdf" },
    });
    expect(skipsHtmlConversion(result.evidence.contentType)).toBe(true);
    expect(
      await fetchDirect(
        "https://documents.example.com/broken",
        fetchImpl,
        5000,
      ),
    ).toMatchObject({
      ok: false,
      evidence: { outcome: "unsupported-content-type" },
    });
  });
});

describe("fetchDirect SSRF guard", () => {
  it("uses an explicitly permitted cached robots policy during a 502, until it expires", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const requests: string[] = [];
    const now = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(now);
    let healthy = true;
    const fetchImpl = recordingFetch(requests, (url) => {
      if (!url.endsWith("/robots.txt")) {
        return new Response("readable page");
      }
      return healthy
        ? new Response("User-agent: *\nDisallow: /private", {
            headers: {
              "cache-control": "max-age=60, stale-if-error=120",
              "content-type": "text/plain",
            },
          })
        : new Response(null, { status: 502 });
    });
    try {
      expect(
        await fetchDirect("https://public.example.com/one", fetchImpl, 5000),
      ).toMatchObject({ ok: true });
      healthy = false;
      clock.mockReturnValue(now + 61_000);
      expect(
        await fetchDirectFile(
          "https://public.example.com/two",
          fetchImpl,
          5000,
        ),
      ).toMatchObject({
        ok: true,
        evidence: { robotsStatus: 502, robotsUsedStalePolicy: true },
      });
      expect(
        await fetchDirect(
          "https://public.example.com/private",
          fetchImpl,
          5000,
        ),
      ).toMatchObject({
        ok: false,
        evidence: { outcome: "robots-disallowed", robotsStatus: 502 },
      });
      clock.mockReturnValue(now + 181_000);
      expect(
        await fetchDirect(
          "https://public.example.com/expired",
          fetchImpl,
          5000,
        ),
      ).toMatchObject({
        ok: false,
        evidence: { outcome: "robots-unavailable", robotsStatus: 502 },
      });
      expect(requests).not.toContain("https://public.example.com/private");
      expect(requests).not.toContain("https://public.example.com/expired");
    } finally {
      clock.mockRestore();
    }
  });

  it.each([404, 410])(
    "reuses explicitly fresh HTTP %s robots absence",
    async (status) => {
      const { fetchDirect, fetchDirectFile } = await loadDirect();
      answers = { "public.example.com": ["93.184.215.14"] };
      const calls: string[] = [];
      const fetchImpl = recordingFetch(calls, (url) =>
        url.endsWith("/robots.txt")
          ? new Response(null, {
              status,
              headers: { "cache-control": "max-age=60" },
            })
          : new Response("readable page"),
      );
      expect(
        (await fetchDirect("https://public.example.com/one", fetchImpl, 5000))
          .ok,
      ).toBe(true);
      expect(
        await fetchDirectFile(
          "https://public.example.com/two",
          fetchImpl,
          5000,
        ),
      ).toMatchObject({
        ok: true,
        evidence: { robotsStatus: status, robotsRequestsStarted: 0 },
      });
      expect(calls.filter((url) => url.endsWith("/robots.txt"))).toHaveLength(
        1,
      );
    },
  );

  it("uses an explicitly fresh robots policy when repeat requests would stall", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const calls: string[] = [];
    let robotsRead = false;
    const fetchImpl = recordingFetch(calls, (url) => {
      if (!url.endsWith("/robots.txt")) {
        return new Response("readable page");
      }
      if (robotsRead) {
        return Promise.reject(new Error("robots endpoint is unreachable"));
      }
      robotsRead = true;
      return new Response("User-agent: *\nDisallow: /private", {
        headers: {
          "Cache-Control": "public, max-age=60",
          "Content-Type": "text/plain; charset=utf-8",
        },
      });
    });

    expect(
      (await fetchDirect("https://public.example.com/one", fetchImpl, 5000)).ok,
    ).toBe(true);
    expect(
      (await fetchDirectFile("https://public.example.com/two", fetchImpl, 5000))
        .ok,
    ).toBe(true);
    expect(
      await fetchDirect("https://public.example.com/private", fetchImpl, 5000),
    ).toMatchObject({ ok: false, evidence: { outcome: "robots-disallowed" } });
    expect(calls).toEqual([
      "https://public.example.com/robots.txt",
      "https://public.example.com/one",
      "https://public.example.com/two",
    ]);
  });

  it("uses a robots policy with an explicit Expires date across a slow repeat request", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const calls: string[] = [];
    const timestamp = Date.now();
    const policy = new Response("User-agent: *\nDisallow: /private", {
      headers: {
        "Content-Type": "text/plain",
        Date: new Date(timestamp).toUTCString(),
        Expires: new Date(timestamp + 60_000).toUTCString(),
      },
    });
    let requests = 0;
    const fetchImpl = recordingFetch(calls, (url) => {
      if (!url.endsWith("/robots.txt")) {
        return new Response("readable page");
      }
      requests += 1;
      return requests === 1
        ? policy
        : Promise.reject(new Error("robots endpoint is unreachable"));
    });
    const origin = "https://public.example.com";
    expect((await fetchDirect(`${origin}/one`, fetchImpl, 5000)).ok).toBe(true);
    expect((await fetchDirectFile(`${origin}/two`, fetchImpl, 5000)).ok).toBe(
      true,
    );
    expect(
      await fetchDirect(`${origin}/private`, fetchImpl, 5000),
    ).toMatchObject({
      ok: false,
      evidence: { outcome: "robots-disallowed", robotsRequestsStarted: 0 },
    });
    expect(requests).toBe(1);
  });

  it("checks robots again when freshness or permission to cache is absent", async () => {
    const { fetchDirect } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    for (const headers of [
      new Headers({ "Cache-Control": "max-age=60", Age: "60" }),
      new Headers({ "Cache-Control": "private, max-age=60" }),
      new Headers({ "Cache-Control": "no-cache, max-age=60" }),
      new Headers({ "Cache-Control": "max-age=60, s-maxage=0" }),
      new Headers({ "Cache-Control": "max-age=60", Vary: "User-Agent" }),
      new Headers({ Expires: new Date(Date.now() - 60_000).toUTCString() }),
      new Headers({ Expires: "0" }),
      new Headers({
        Expires: new Date(Date.now() + 60_000).toUTCString(),
        "Cache-Control": "max-age=0",
      }),
    ]) {
      const calls: string[] = [];
      headers.set("Content-Type", "text/plain");
      const fetchImpl = recordingFetch(calls, (url) =>
        url.endsWith("/robots.txt")
          ? new Response("", { headers })
          : new Response("readable page"),
      );
      for (const path of ["/one", "/two"]) {
        expect(
          (
            await fetchDirect(
              `https://public.example.com${path}`,
              fetchImpl,
              5000,
            )
          ).ok,
        ).toBe(true);
      }
      expect(calls.filter((url) => url.endsWith("/robots.txt"))).toHaveLength(
        2,
      );
    }
  });

  it("reports a challenge served in place of robots.txt without requesting the target", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const calls: string[] = [];
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      const result = await fetchResource(
        "https://public.example.com/page",
        recordingFetch(
          calls,
          () => new Response("<html><title>Just a moment...</title></html>"),
        ),
        5_000,
      );
      expect(result).toMatchObject({
        ok: false,
        evidence: {
          outcome: "robots-unavailable",
          robotsStatus: 200,
          robotsUnavailableReason: "challenge",
          robotsChallengeMarker: "interstitial-title",
        },
      });
    }
    expect(calls).toEqual(
      Array(2).fill("https://public.example.com/robots.txt"),
    );
  });

  it("reports the scope of a robots refusal without retaining the matching path", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const calls: string[] = [];
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      for (const rule of [
        {
          text: "User-agent: *\nDisallow: /",
          scope: "wildcard",
          decision: "disallow-all",
        },
        {
          text: "User-agent: unbottled-fetch\n# private rule\nDisallow: /private-*$",
          scope: "product",
          decision: "disallow-pattern",
        },
      ]) {
        const result = await fetchResource(
          "https://public.example.com/private-fixture",
          recordingFetch(calls, () => new Response(rule.text)),
          5_000,
        );
        expect(result).toMatchObject({
          ok: false,
          evidence: {
            outcome: "robots-disallowed",
            robotsPolicy: { scope: rule.scope, decision: rule.decision },
            robotsPolicyTag: expect.stringMatching(/^[a-f0-9]{24}$/),
          },
        });
        expect(JSON.stringify(result)).not.toContain("private-fixture");
        if (rule.decision === "disallow-pattern") {
          expect(result.evidence.robotsPolicy).toMatchObject({
            ruleLine: 3,
            ruleLength: 11,
            ruleHasWildcard: true,
            ruleAnchored: true,
          });
          expect(JSON.stringify(result)).not.toContain("/private-*");
        }
      }
    }
    expect(calls).toEqual(
      Array(4).fill("https://public.example.com/robots.txt"),
    );
  });

  it("never connects to a host that resolves to a private address", async () => {
    const { fetchDirect } = await loadDirect();
    answers = { "internal.example.com": ["10.0.0.5"] };
    const calls: string[] = [];
    const result = await fetchDirect(
      "https://internal.example.com/page",
      recordingFetch(calls, () => new Response("secret")),
      5_000,
    );
    expect(result).toMatchObject({
      ok: false,
      evidence: {
        outcome: "ssrf-refused",
        robotsRequestsStarted: 0,
        robotsHeadersReceived: 0,
      },
    });
    expect(calls).toEqual([]);
  });

  it("re-validates a redirect hop to an internal address", async () => {
    const { fetchDirect } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const calls: string[] = [];
    const result = await fetchDirect(
      "https://public.example.com/page",
      recordingFetch(calls, (url) =>
        url.endsWith("/robots.txt")
          ? new Response(null, { status: 404 })
          : new Response(null, {
              status: 302,
              headers: { location: "http://169.254.169.254/latest/meta-data" },
            }),
      ),
      5_000,
    );
    expect(result).toMatchObject({
      ok: false,
      evidence: {
        outcome: "ssrf-refused",
        robotsStatus: 404,
        redirectHops: 1,
      },
    });
    expect(calls).toEqual([
      "https://public.example.com/robots.txt",
      "https://public.example.com/page",
    ]);
  });

  it("reads the page when its robots.txt redirects in a circle", async () => {
    const { fetchDirect } = await loadDirect();
    answers = { "loop.example.com": ["93.184.215.14"] };
    const calls: string[] = [];
    const result = await fetchDirect(
      "https://loop.example.com/page",
      recordingFetch(calls, (url) =>
        url.endsWith("/robots.txt")
          ? Response.redirect("https://loop.example.com/robots.txt")
          : new Response(null, { status: 503 }),
      ),
      5_000,
    );
    expect(result).toMatchObject({
      ok: false,
      evidence: {
        outcome: "http-status",
        status: 503,
        refusal: undefined,
        robotsRedirectHops: 6,
      },
    });
    expect(calls.filter((url) => url.endsWith("/page"))).toHaveLength(1);
  });

  it("refuses a page body above the cap without reading it", async () => {
    const { fetchDirect, DIRECT_FETCH_MAX_BYTES } = await loadDirect();
    answers = { "big.example.com": ["93.184.215.14"] };
    const result = await fetchDirect(
      "https://big.example.com/page",
      recordingFetch([], (url) =>
        url.endsWith("/robots.txt")
          ? new Response(null, { status: 404 })
          : new Response("x", {
              headers: {
                "content-type": "text/html",
                "content-length": String(DIRECT_FETCH_MAX_BYTES + 1),
              },
            }),
      ),
      5_000,
    );
    expect(result).toMatchObject({
      ok: false,
      evidence: { outcome: "too-large" },
    });
  });
});

describe("direct fetch deadline evidence", () => {
  it("distinguishes unresolved names from transient resolver failures before any request", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    const calls: string[] = [];
    lookupFailures.set("missing.example.test", "ENOTFOUND");
    lookupFailures.set("temporary.example.test", "EAI_AGAIN");
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      for (const fixture of [
        {
          host: "missing.example.test",
          dns: "not-found",
          outcome: "ssrf-refused",
        },
        {
          host: "temporary.example.test",
          dns: "temporary",
          outcome: "robots-unavailable",
        },
      ]) {
        expect(
          await fetchResource(
            `https://${fixture.host}/page`,
            recordingFetch(calls, () => new Response("unused")),
            5_000,
          ),
        ).toMatchObject({
          ok: false,
          evidence: {
            outcome: fixture.outcome,
            robotsRequestsStarted: 0,
            robotsUrlChecks: {
              started: 1,
              completed: 1,
              lastDnsOutcome: fixture.dns,
            },
          },
        });
      }
    }
    expect(calls).toEqual([]);
  });

  it("counts completed target hops before a connection reset", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const reset = Object.assign(new TypeError("fetch failed"), {
      code: "ECONNRESET",
    });
    const fetchImpl = Object.assign(
      (input: string | URL | Request): Promise<Response> => {
        const path = new URL(String(input)).pathname;
        if (path === "/robots.txt") {
          return Promise.resolve(new Response("User-agent: *"));
        }
        if (path === "/start") {
          return Promise.resolve(
            Response.redirect("https://public.example.com/end"),
          );
        }
        return Promise.reject(reset);
      },
      { preconnect: globalThis.fetch.preconnect },
    );
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      expect(
        await fetchResource(
          "https://public.example.com/start",
          fetchImpl,
          5_000,
        ),
      ).toMatchObject({
        ok: false,
        evidence: {
          outcome: "transport-error",
          phase: "target-request",
          targetRequestsStarted: 3,
          targetHeadersReceived: 1,
          targetLastRequestMs: expect.any(Number),
          transportError: { code: "ECONNRESET" },
        },
      });
    }
  });

  it("retries one reset before the first target response without repeating the robots request", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      let robotsRequests = 0;
      const targetSignals: (AbortSignal | null | undefined)[] = [];
      const fetchImpl = Object.assign(
        (
          input: string | URL | Request,
          init?: RequestInit,
        ): Promise<Response> => {
          if (new URL(String(input)).pathname === "/robots.txt") {
            robotsRequests++;
            return Promise.resolve(new Response("User-agent: *"));
          }
          targetSignals.push(init?.signal);
          return targetSignals.length === 1
            ? Promise.reject(
                Object.assign(new Error("reset"), { code: "ECONNRESET" }),
              )
            : Promise.resolve(
                new Response("readable text", {
                  headers: { "content-type": "text/plain" },
                }),
              );
        },
        { preconnect: globalThis.fetch.preconnect },
      );
      expect(
        await fetchResource(
          "https://public.example.com/page",
          fetchImpl,
          5_000,
        ),
      ).toMatchObject({
        ok: true,
        evidence: {
          targetRequestsStarted: 2,
          targetHeadersReceived: 1,
          targetResetBeforeRetry: { elapsedMs: expect.any(Number) },
        },
      });
      expect(robotsRequests).toBe(1);
      expect(targetSignals).toHaveLength(2);
      expect(targetSignals[0]).toBe(targetSignals[1]);
    }
  });

  it("retries a reset on a validated redirect hop without repeating the redirect", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      const calls: string[] = [];
      let destinationRequests = 0;
      const result = await fetchResource(
        "https://public.example.com/start",
        recordingFetch(calls, (url) => {
          if (url.endsWith("/robots.txt")) {
            return new Response("User-agent: *");
          }
          if (url.endsWith("/start")) {
            return Response.redirect("https://public.example.com/end");
          }
          return ++destinationRequests === 1
            ? Promise.reject(
                Object.assign(new Error("reset"), { code: "ECONNRESET" }),
              )
            : new Response("readable text");
        }),
        5_000,
      );
      expect(result).toMatchObject({
        ok: true,
        currentUrl: "https://public.example.com/end",
        evidence: { targetRequestsStarted: 3, targetHeadersReceived: 2 },
      });
      expect(calls.map((url) => new URL(url).pathname)).toEqual([
        "/robots.txt",
        "/start",
        "/end",
        "/end",
      ]);
    }
  });

  it("counts other sites' responses while a robots.txt request stays silent (prod SEaaXprUZFxMoU8p)", async () => {
    const { fetchDirect } = await loadDirect();
    answers = {
      "silent.example.com": ["93.184.215.14"],
      "public.example.com": ["93.184.215.15"],
    };
    const timeout = new DOMException("request timed out", "TimeoutError");
    let releaseSilent: () => void = () => undefined;
    const silentStarted = new Promise<void>((resolve) => {
      releaseSilent = resolve;
    });
    let failSilent: (error: Error) => void = () => undefined;
    const fetchImpl = Object.assign(
      (input: string | URL | Request): Promise<Response> => {
        if (new URL(String(input)).hostname === "silent.example.com") {
          releaseSilent();
          return new Promise<Response>((_resolve, reject) => {
            failSilent = reject;
          });
        }
        return Promise.resolve(
          String(input).endsWith("/robots.txt")
            ? new Response(null, { status: 404 })
            : new Response("readable text"),
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    );
    const silent = fetchDirect(
      "https://silent.example.com/page",
      fetchImpl,
      5_000,
    );
    await silentStarted;
    expect(
      await fetchDirect("https://public.example.com/page", fetchImpl, 5_000),
    ).toMatchObject({ ok: true });
    failSilent(timeout);
    expect(await silent).toMatchObject({
      ok: false,
      evidence: {
        outcome: "deadline",
        phase: "robots-request",
        robotsHeadersReceived: 0,
        peerDirectHeadersDuringRobots: 2,
      },
    });
  });

  it("distinguishes a stalled robots response from a stalled target request", async () => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.215.14"] };
    const url = "https://public.example.com/page";
    const timeout = new DOMException("request timed out", "TimeoutError");

    for (const fetchDirectResource of [fetchDirect, fetchDirectFile]) {
      const robotsRequestTimeout = Object.assign(
        (): Promise<Response> => Promise.reject(timeout),
        { preconnect: globalThis.fetch.preconnect },
      );
      expect(
        await fetchDirectResource(url, robotsRequestTimeout, 5_000),
      ).toMatchObject({
        ok: false,
        evidence: {
          outcome: "deadline",
          phase: "robots-request",
          robotsRequestsStarted: 1,
          robotsHeadersReceived: 0,
          robotsLastRequestMs: expect.any(Number),
        },
      });

      const robotsBodyTimeout = recordingFetch(
        [],
        () =>
          new Response(
            new ReadableStream({
              start(controller) {
                controller.error(timeout);
              },
            }),
          ),
      );
      expect(
        await fetchDirectResource(url, robotsBodyTimeout, 5_000),
      ).toMatchObject({
        ok: false,
        evidence: {
          outcome: "deadline",
          phase: "robots-body",
          robotsStatus: 200,
          robotsRedirectHops: 0,
          robotsBodyReadMs: expect.any(Number),
        },
      });

      const targetRequestTimeout = Object.assign(
        (input: string | URL | Request): Promise<Response> =>
          String(input).endsWith("/robots.txt")
            ? Promise.resolve(new Response(null, { status: 403 }))
            : Promise.reject(timeout),
        { preconnect: globalThis.fetch.preconnect },
      );
      expect(
        await fetchDirectResource(url, targetRequestTimeout, 5_000),
      ).toMatchObject({
        ok: false,
        evidence: {
          outcome: "deadline",
          phase: "target-request",
          robotsStatus: 403,
        },
      });
    }
  });
});

it.each([
  { robotsStatus: 403, status: 522 },
  { robotsStatus: 429, status: 429 },
])(
  "timestamps a direct target refusal on both fetch paths (%j)",
  async ({ robotsStatus, status }) => {
    const { fetchDirect, fetchDirectFile } = await loadDirect();
    answers = { "public.example.com": ["93.184.216.34"] };
    const fetchFixture = recordingFetch(
      [],
      (url) =>
        new Response(null, {
          status: url.endsWith("/robots.txt") ? robotsStatus : status,
        }),
    );
    for (const fetchResource of [fetchDirect, fetchDirectFile]) {
      const before = Date.now();
      const result = await fetchResource(
        "https://public.example.com/page",
        fetchFixture,
        5_000,
      );
      const startedAt = Date.parse(result.evidence.startedAt ?? "");
      expect(result).toMatchObject({
        ok: false,
        evidence: {
          outcome: "http-status",
          phase: "target-body",
          robotsStatus,
          status,
        },
      });
      expect(startedAt).toBeGreaterThanOrEqual(before);
      expect(startedAt).toBeLessThanOrEqual(Date.now());
    }
  },
);

it("keeps the byte count when the target disconnects after sending headers", async () => {
  const { fetchDirect } = await loadDirect();
  answers = { "reader.example.com": ["93.184.216.34"] };
  let first = true;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (first) {
        first = false;
        controller.enqueue(Uint8Array.of(60, 112));
      } else {
        controller.error(
          Object.assign(new Error("reset"), { code: "ECONNRESET" }),
        );
      }
    },
  });
  const result = await fetchDirect(
    "https://reader.example.com/page",
    recordingFetch([], (url) =>
      url.endsWith("/robots.txt")
        ? new Response("", { status: 404 })
        : new Response(body, { headers: { "content-type": "text/html" } }),
    ),
    5_000,
  );
  expect(result).toMatchObject({
    ok: false,
    evidence: {
      outcome: "transport-error",
      phase: "target-body",
      bodyBytesRead: 2,
      bodyReadMs: expect.any(Number),
      transportError: { code: "ECONNRESET" },
    },
  });
});

it("reports the matched challenge marker without retaining the page", async () => {
  const { fetchDirect } = await loadDirect();
  answers = { "public.example.com": ["93.184.215.14"] };
  const result = await fetchDirect(
    "https://public.example.com/page",
    recordingFetch([], (url) =>
      url.endsWith("/robots.txt")
        ? new Response(null, { status: 404 })
        : new Response("<html>cf-chl fixture-only body</html>", {
            headers: { "content-type": "text/html" },
          }),
    ),
    5_000,
  );
  expect(result).toMatchObject({
    ok: false,
    evidence: {
      outcome: "bot-challenge",
      challengeMarker: "cloudflare-challenge",
    },
  });
  expect(JSON.stringify(result)).not.toContain("fixture-only body");
});

it("names a thrown transport error by name and system code only", async () => {
  const { describeTransportError } = await loadDirect();
  const refused = Object.assign(
    new Error("connect ECONNREFUSED 203.0.113.5:443"),
    {
      code: "ECONNREFUSED",
    },
  );
  expect(describeTransportError(refused)).toEqual({
    name: "Error",
    code: "ECONNREFUSED",
  });
  const wrapped = new TypeError("fetch failed", {
    cause: Object.assign(new Error("dns"), { code: "ENOTFOUND" }),
  });
  expect(describeTransportError(wrapped)).toEqual({
    name: "TypeError",
    code: "ENOTFOUND",
  });
  expect(JSON.stringify(describeTransportError(refused))).not.toContain(
    "203.0.113.5",
  );
});

it("skips HTML conversion for plain text, Markdown, CSS, and JSON", async () => {
  const { skipsHtmlConversion } = await loadDirect();
  expect(skipsHtmlConversion("text/plain")).toBe(true);
  expect(skipsHtmlConversion("text/plain; charset=utf-8")).toBe(true);
  expect(skipsHtmlConversion("text/markdown")).toBe(true);
  expect(skipsHtmlConversion("text/css")).toBe(true);
  expect(skipsHtmlConversion("application/json")).toBe(true);
  expect(skipsHtmlConversion("application/x-ndjson")).toBe(true);
  expect(skipsHtmlConversion("application/rdap+json")).toBe(true);
  expect(skipsHtmlConversion("text/html")).toBe(false);
  expect(skipsHtmlConversion("application/xhtml+xml")).toBe(false);
  expect(skipsHtmlConversion(undefined)).toBe(false);
});
