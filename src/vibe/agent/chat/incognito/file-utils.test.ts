import { describe, expect, it, mock } from "bun:test";
import { EDGE_REQUEST_TIMING_METRIC } from "next-vibe/realtime/core/proxy-timing";

import { urlToFile } from "./file-utils";

describe("message attachment download", () => {
  const url = "https://example.com/image.png?token=attachment-token";
  const edgeRequestId = "00000000-0000-4000-8000-000000000001";
  const headers = {
    "server-timing": `${EDGE_REQUEST_TIMING_METRIC};desc="${edgeRequestId}"`,
  };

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

  it("keeps the first HTTP receipt and recovers a failed body with a fresh GET", async () => {
    const body = new ReadableStream({
      start(controller): void {
        controller.error(new TypeError(`Failed to fetch ${url}`));
      },
    });
    const fetchImpl = Object.assign(
      mock<typeof fetch>()
        .mockResolvedValueOnce(new Response(body, { headers }))
        .mockResolvedValueOnce(new Response("complete bytes")),
      { preconnect: (): void => undefined },
    );
    const report = mock();

    const file = await urlToFile(url, "image.png", "image/png", fetchImpl, report);
    expect(await file?.text()).toBe("complete bytes");
    expect(fetchImpl.mock.calls).toEqual([[url], [url, { cache: "reload" }]]);
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: "body",
        status: 200,
        edgeRequestId,
        browserNetworkLoss: true,
      }),
    );
    expect(JSON.stringify(report.mock.calls)).not.toContain("attachment-token");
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
