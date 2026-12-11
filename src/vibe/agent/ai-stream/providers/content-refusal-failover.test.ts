/**
 * NanoGPT's 400 content_policy_violation moves the request ONCE to the
 * model's next route before any output (2026-12-09 probe: NanoGPT refused
 * both GPT models on a lock-picking how-to; Gab answered). Every other error
 * stays with the route; a refusal by the next route stands.
 */

import { describe, expect, it } from "bun:test";
import { APICallError } from "@ai-sdk/provider";
import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";

import {
  isContentPolicyRefusal,
  withContentRefusalFailover,
} from "./content-refusal-failover";

const options: LanguageModelV4CallOptions = { prompt: [] };

function apiError(status: number, body: string): APICallError {
  return new APICallError({
    message: "upstream error",
    url: "https://api.nano-gpt.com/api/v1/chat/completions",
    requestBodyValues: {},
    statusCode: status,
    responseBody: body,
  });
}

const contentPolicy = (): APICallError =>
  apiError(
    400,
    JSON.stringify({
      error: {
        message: "Your prompt was blocked by safety filters",
        type: "invalid_request_error",
        code: "content_policy_violation",
      },
    }),
  );

function streamResult(label: string): LanguageModelV4StreamResult {
  return {
    stream: new ReadableStream({
      start(controller): void {
        controller.enqueue({ type: "text-delta", id: label, delta: label });
        controller.close();
      },
    }),
  };
}

function fakeModel(
  label: string,
  answers: Array<APICallError | "ok">,
): LanguageModelV4 & { calls: number } {
  const model = {
    calls: 0,
    specificationVersion: "v4" as const,
    provider: label,
    modelId: label,
    supportedUrls: {},
    doGenerate: (): Promise<never> =>
      Promise.reject(new Error("doGenerate is not used here")),
    doStream: (): Promise<LanguageModelV4StreamResult> => {
      const answer = answers[model.calls] ?? "ok";
      model.calls += 1;
      return answer === "ok"
        ? Promise.resolve(streamResult(label))
        : Promise.reject(answer);
    },
  };
  return model;
}

describe("content-policy failover", () => {
  it("recognises only NanoGPT's content_policy_violation 400", async () => {
    expect(await isContentPolicyRefusal(contentPolicy())).toBe(true);
    expect(
      await isContentPolicyRefusal(
        apiError(400, JSON.stringify({ error: { code: "invalid_request_error" } })),
      ),
    ).toBe(false);
    expect(
      await isContentPolicyRefusal(
        apiError(503, JSON.stringify({ error: { code: "content_policy_violation" } })),
      ),
    ).toBe(false);
    expect(await isContentPolicyRefusal(new Error("socket closed"))).toBe(false);
  });

  it("sends a refused request once to the next route and stays there", async () => {
    const nano = fakeModel("nano", [contentPolicy()]);
    const gab = fakeModel("gab", []);
    let failovers = 0;
    let resolved = 0;
    const model = withContentRefusalFailover(nano, async () => {
      resolved += 1;
      return {
        model: gab,
        onFailover: (): void => {
          failovers += 1;
        },
      };
    });
    await model.doStream(options);
    await model.doStream(options);
    expect(nano.calls).toBe(1);
    expect(gab.calls).toBe(2);
    expect(resolved).toBe(1);
    expect(failovers).toBe(1);
  });

  it("keeps every other error on the route (the SDK retries it there)", async () => {
    const busy = apiError(503, JSON.stringify({ error: { code: "busy" } }));
    const nano = fakeModel("nano", [busy]);
    let resolved = 0;
    const model = withContentRefusalFailover(nano, async () => {
      resolved += 1;
      return { model: fakeModel("gab", []), onFailover: (): void => undefined };
    });
    expect(await Promise.resolve(model.doStream(options)).catch((error: Error) => error)).toBe(
      busy,
    );
    expect(nano.calls).toBe(1);
    expect(resolved).toBe(0);
  });

  it("lets the refusal stand without another route, and fails over only once", async () => {
    const noRoute = withContentRefusalFailover(
      fakeModel("nano", [contentPolicy()]),
      async () => undefined,
    );
    expect(await Promise.resolve(noRoute.doStream(options)).then(() => "ok", () => "refused")).toBe(
      "refused",
    );

    const secondRefusal = contentPolicy();
    const gab = fakeModel("gab", [secondRefusal]);
    let resolved = 0;
    const model = withContentRefusalFailover(
      fakeModel("nano", [contentPolicy(), contentPolicy()]),
      async () => {
        resolved += 1;
        return { model: gab, onFailover: (): void => undefined };
      },
    );
    expect(await Promise.resolve(model.doStream(options)).catch((error: Error) => error)).toBe(
      secondRefusal,
    );
    expect(resolved).toBe(1);
  });
});
