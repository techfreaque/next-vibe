import { describe, expect, it, spyOn } from "bun:test";

import { fetchFromScrappey } from "./lanes";
import { FetchUrlService } from "./service";

/** Scrappey that never answers request mode; the browser answers if told to. */
function supplier(browserAnswers: boolean, modes: string[]): typeof fetch {
  return Object.assign(
    (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
      const body: { requestType?: string } = JSON.parse(String(init?.body));
      const mode = body.requestType ?? "browser";
      modes.push(mode);
      if (mode === "browser" && browserAnswers) {
        return Promise.resolve(
          Response.json({
            data: "success",
            solution: {
              verified: true,
              statusCode: 200,
              response: "<html><body>the page</body></html>",
            },
          }),
        );
      }
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(new DOMException("Aborted", "AbortError")),
        );
      });
    },
    { preconnect: fetch.preconnect },
  );
}

function quickService(marks: Record<string, number>): FetchUrlService {
  const service = new FetchUrlService();
  for (const [name, value] of Object.entries(marks)) {
    Object.defineProperty(service, name, { value });
  }
  return service;
}

const url = (): string => `https://${crypto.randomUUID()}.test/page`;

describe("Scraper lanes beside a silent lead", () => {
  it("starts the other mode beside it and takes the first page", async () => {
    const modes: string[] = [];
    const result = await fetchFromScrappey(
      quickService({ BROWSER_QUIET_HEDGE_MS: 5, REQUEST_ALONE_MS: 20 }),
      url(),
      supplier(true, modes),
      false,
      true,
    );
    expect(result.ok).toBe(true);
    expect(modes).toEqual(["request", "browser"]);
    expect(result.scraperAttempts).toMatchObject([
      { mode: "request", cancelledByHedge: true },
      { mode: "browser", ok: true },
    ]);
  });

  it("ends every call with the page's time", async () => {
    const modes: string[] = [];
    // The page's clock stands still: a stalled machine cannot use up its time
    // before the second call starts. The deadlines still fire.
    const clock = spyOn(performance, "now").mockReturnValue(1_000);
    const result = await fetchFromScrappey(
      quickService({
        BROWSER_QUIET_HEDGE_MS: 5,
        REQUEST_ALONE_MS: 20,
        TIMEOUT: 60,
      }),
      url(),
      supplier(false, modes),
      false,
      true,
    ).finally(() => clock.mockRestore());
    expect(result.ok).toBe(false);
    expect(result.scraperAttempts).toHaveLength(2);
    for (const attempt of result.scraperAttempts ?? []) {
      expect(attempt.deadlineFired).toBe(true);
      expect(attempt.deadlineMs).toBeLessThanOrEqual(60);
    }
  });
});
