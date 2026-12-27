import { describe, expect, it } from "bun:test";

import { MediaRequestTrace } from "./media-request-trace";

function traceOf(...answers: (() => Promise<Response>)[]): MediaRequestTrace {
  const answer = (): Promise<Response> =>
    answers.shift()?.() ?? Promise.reject(new Error("no answer left"));
  return new MediaRequestTrace(
    Object.assign(answer, { preconnect: fetch.preconnect }),
  );
}
const reset = (): Promise<Response> => Promise.reject(new Error("ECONNRESET"));

describe("media request trace", () => {
  it("says nothing when no request was sent", () => {
    expect(traceOf().receipt()).toEqual({});
  });

  it("names a request the provider never answered", async () => {
    const trace = traceOf(reset);
    await expect(
      trace.fetch("https://example.com/v1/jobs?key=secret", { method: "POST" }),
    ).rejects.toThrow("ECONNRESET");
    const { openRequest } = trace.receipt();
    expect(openRequest).toMatchObject({
      phase: "before-headers",
      attempt: 1,
      method: "POST",
      host: "example.com",
      httpStatus: null,
      providerJobId: null,
    });
    // Never the address itself: it can carry a key.
    expect(JSON.stringify(openRequest)).not.toContain("secret");
  });

  it("names the poll that broke, not the submit before it", async () => {
    const trace = traceOf(
      () =>
        Promise.resolve(
          new Response("{}", { headers: { "x-request-id": "submit" } }),
        ),
      () =>
        Promise.resolve(
          new Response("{", {
            status: 202,
            headers: { "x-venice-request-id": "poll" },
          }),
        ),
    );
    await trace.fetch("https://example.com/submit");
    await trace.fetch(new URL("https://example.com/poll"));
    expect(trace.receipt().openRequest).toMatchObject({
      phase: "during-body",
      attempt: 2,
      method: "GET",
      httpStatus: 202,
      providerJobId: "poll",
    });
  });
});
