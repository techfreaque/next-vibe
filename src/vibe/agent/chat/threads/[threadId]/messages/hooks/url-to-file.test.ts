import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { pageLifecycle, TEARDOWN_LEAD_MS } from "next-vibe/logger/page-lifecycle";
import { EDGE_REQUEST_TIMING_METRIC } from "next-vibe/realtime/core/proxy-timing";
import { setConcurrentDropRetryDelaysForTests } from "next-vibe/unified-ui/hooks/request-retry";

import { urlToFile } from "./url-to-file";

/** A fetch that gives these answers in turn; the last one repeats. */
function answering(...answers: (() => Promise<Response>)[]): {
  fetchImpl: typeof globalThis.fetch;
  inits: (RequestInit | undefined)[];
} {
  const inits: (RequestInit | undefined)[] = [];
  const fetchImpl = Object.assign(
    (
      ...[, init]: [input: string | URL | Request, init?: RequestInit]
    ): Promise<Response> => {
      inits.push(init);
      const answer = answers[Math.min(inits.length, answers.length) - 1];
      return answer ? answer() : Promise.reject(new Error("no answer"));
    },
    { preconnect: (): void => undefined },
  );
  return { fetchImpl, inits };
}

describe("message attachment download", () => {
  const url = "https://example.com/image.png?token=attachment-token";
  const edgeRequestId = "00000000-0000-4000-8000-000000000001";
  const headers = {
    "server-timing": `${EDGE_REQUEST_TIMING_METRIC};desc="${edgeRequestId}"`,
  };

  beforeEach(() => setConcurrentDropRetryDelaysForTests([1, 1]));
  afterEach(() => setConcurrentDropRetryDelaysForTests());

  it("reports a missing file as an HTTP response with an edge receipt", async () => {
    const fetchImpl = Object.assign(
      async () => new Response(null, { status: 404, headers }),
      { preconnect: (): void => undefined },
    );
    const report = mock();

    expect(
      await urlToFile(url, "image.png", "image/png", fetchImpl, report),
    ).toBeNull();
    expect(report).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: "response",
        status: 404,
        edgeRequestId,
        browserNetworkLoss: false,
      }),
    );
  });

  it("recovers a cut body although the line was still dead at the first retry", async () => {
    const body = new ReadableStream({
      start(controller): void {
        controller.error(new TypeError(`Failed to fetch ${url}`));
      },
    });
    const { fetchImpl, inits } = answering(
      () => Promise.resolve(new Response(body, { headers })),
      () => Promise.reject(new TypeError("Load failed")),
      () => Promise.resolve(new Response("complete bytes")),
    );
    const report = mock();

    const file = await urlToFile(url, "image.png", "image/png", fetchImpl, report);
    expect(await file?.text()).toBe("complete bytes");
    expect(inits).toEqual([
      undefined,
      { cache: "reload" },
      { cache: "reload" },
    ]);
    expect(report).not.toHaveBeenCalled();
  });

  it("reports a line that stays dead once, without the address", async () => {
    const { fetchImpl } = answering(() =>
      Promise.reject(new TypeError(`Failed to fetch ${url}`)),
    );
    const report = mock();

    expect(
      await urlToFile(url, "image.png", "image/png", fetchImpl, report),
    ).toBeNull();
    // A page that is being left needs no report, one that stays gets it.
    expect(report).not.toHaveBeenCalled();
    await Bun.sleep(TEARDOWN_LEAD_MS + 50);
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: "fetch",
        browserNetworkLoss: true,
        attempts: 3,
      }),
    );
    expect(JSON.stringify(report.mock.calls)).not.toContain("attachment-token");
  });

  it("reports nothing when the page was being left (prod Eda2sCBPPNzWaDVT)", async () => {
    const { fetchImpl, inits } = answering(() =>
      Promise.reject(new TypeError("Load failed")),
    );
    const unloaded = spyOn(
      pageLifecycle(),
      "pageUnloadedSince",
    ).mockImplementation(() => (inits.length === 3 ? 1 : null));
    const report = mock();
    expect(
      await urlToFile(url, "image.png", "image/png", fetchImpl, report),
    ).toBeNull();
    await Bun.sleep(TEARDOWN_LEAD_MS + 50);
    unloaded.mockRestore();
    expect(inits).toHaveLength(3);
    expect(report).not.toHaveBeenCalled();
  });

  it("returns the downloaded file without submitting a failure receipt", async () => {
    const fetchImpl = Object.assign(async () => new Response("bytes"), {
      preconnect: (): void => undefined,
    });
    const report = mock();

    const file = await urlToFile(url, "image.png", "image/png", fetchImpl, report);
    expect(file?.name).toBe("image.png");
    expect(await file?.text()).toBe("bytes");
    expect(report).not.toHaveBeenCalled();
  });
});
