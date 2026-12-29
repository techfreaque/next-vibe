import { describe, expect, it } from "bun:test";

import { failOkErrorBody } from "./ok-error-body";

function json(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("failOkErrorBody", () => {
  it("turns a 200 login error into a 502 with the same body", async () => {
    const body = '{"message":"Login required"}';
    const out = await failOkErrorBody(json(body));
    expect(out.status).toBe(502);
    expect(await out.text()).toBe(body);
  });

  it("turns a 200 with an error object into a 502", async () => {
    const out = await failOkErrorBody(json('{"error":{"message":"x"}}'));
    expect(out.status).toBe(502);
  });

  it("keeps a real completion", async () => {
    const body = '{"choices":[{"message":{"content":"hi"}}]}';
    const out = await failOkErrorBody(json(body));
    expect(out.status).toBe(200);
    expect(await out.text()).toBe(body);
  });

  it("keeps SSE untouched", async () => {
    const res = new Response("data: {}\n\n", {
      headers: { "content-type": "text/event-stream" },
    });
    expect((await failOkErrorBody(res)).status).toBe(200);
  });
});
