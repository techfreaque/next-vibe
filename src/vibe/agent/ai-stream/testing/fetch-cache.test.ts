import { describe, expect, it } from "bun:test";

import { verifiedModelEndpoints } from "../providers/openrouter/verified-endpoints";
import {
  createFixtureFetch,
  buildResFile,
  deriveModelName,
  parseFixtureRequestBody,
} from "./fetch-cache";

describe("fixture responses", () => {
  it("redacts OpenRouter embedding IDs and edge headers without changing vectors", () => {
    const url = "https://openrouter.ai/api/v1/embeddings";
    const headers = new Headers({
      "content-type": "application/json",
      "CF-Ray": "test-edge-id",
      "X-Generation-Id": "test-generation-id",
    });
    const data = [{ index: 0, embedding: [0.1, -0.5] }];
    const bytes = new TextEncoder().encode(JSON.stringify({ id: "test-id", data }));

    expect(buildResFile(url, 200, headers, bytes)).toEqual({
      type: "json",
      url,
      status: 200,
      headers: {
        "content-type": "application/json",
        "cf-ray": "[redacted]",
        "x-generation-id": "[redacted]",
      },
      body: { id: "[redacted]", data },
    });
    expect(headers.get("cf-ray")).toBe("test-edge-id");
    expect(buildResFile("https://example.test/jobs", 200, headers, bytes))
      .toHaveProperty("body.id", "test-id");
  });
});

describe("fixture request bodies", () => {
  const body = JSON.stringify({ key: "test-credential", prompt: "A red ball" });

  it("masks the ModelsLab credential without removing request details", () => {
    expect(
      parseFixtureRequestBody(body, "https://modelslab.com/api/v6/video"),
    ).toEqual({ key: "[redacted]", prompt: "A red ball" });
    expect(
      parseFixtureRequestBody(body, "https://api.modelslab.com/api/v6/video"),
    ).toEqual({ key: "[redacted]", prompt: "A red ball" });
  });

  it("preserves ordinary key fields sent to other hosts", () => {
    expect(
      parseFixtureRequestBody(body, "https://example.test/modelslab.com"),
    ).toEqual({ key: "test-credential", prompt: "A red ball" });
  });

  it("masks the caller pseudonym in recorded inference requests", () => {
    expect(
      parseFixtureRequestBody(
        JSON.stringify({ safety_identifier: "a".repeat(64), prompt: "A red ball" }),
        "https://api.aimlapi.com/v1/images/generations",
      ),
    ).toEqual({ safety_identifier: "[redacted]", prompt: "A red ball" });
    expect(
      parseFixtureRequestBody(
        JSON.stringify({ user: "a".repeat(64), model: "openai/gpt-6.1-terra" }),
        "https://api.aimlapi.com/v1/chat/completions",
      ),
    ).toEqual({ user: "[redacted]", model: "openai/gpt-6.1-terra" });
  });
});

it("names a recording like its replay when routing put a dated release into the request", () => {
  const url = "https://openrouter.ai/api/v1/chat/completions";
  const asked = "moonshotai/kimi-k3";
  const dated = verifiedModelEndpoints(asked)?.datedModel;
  expect(dated).not.toBe(asked);
  expect(deriveModelName(url, JSON.stringify({ model: dated }))).toBe(
    deriveModelName(url, JSON.stringify({ model: asked })),
  );
});

it("drops NUL from the request of every provider that fetches through here", async () => {
  const received: string[] = [];
  const server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      received.push(await request.text());
      return new Response("ok");
    },
  });
  try {
    await createFixtureFetch(undefined)(server.url, {
      method: "POST",
      body: JSON.stringify({ prompt: "a red\u0000 fox, and the letters \\u0000" }),
    });
  } finally {
    await server.stop(true);
  }
  expect(received).toEqual([
    JSON.stringify({ prompt: "a red fox, and the letters \\u0000" }),
  ]);
});
