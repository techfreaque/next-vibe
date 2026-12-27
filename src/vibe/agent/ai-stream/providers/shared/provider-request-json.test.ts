import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { createPromptEngineeredProvider } from "./openai-compatible-provider";
import {
  MAX_INLINE_PROVIDER_JSON_CHARS,
  processProviderJsonOffThread,
} from "./provider-request-json";

describe("provider request JSON", () => {
  it("preserves parsing rules and isolates consecutive worker jobs", async () => {
    const [rejected, parsed, encoded] = await Promise.all([
      processProviderJsonOffThread({ kind: "parse", json: "{" }, undefined),
      processProviderJsonOffThread(
        { kind: "parse", json: '{"nested":{"__proto__":{},"value":42}}' },
        undefined,
      ),
      processProviderJsonOffThread(
        { kind: "encode", body: { text: "quoted \"text\"\n", absent: undefined } },
        undefined,
      ),
    ]);

    expect(rejected).toBeUndefined();
    expect(parsed).toEqual({ nested: { value: 42 } });
    expect(encoded).toBe(JSON.stringify({ text: "quoted \"text\"\n" }));
  });

  it("rewrites large bodies through the normal provider request path", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const content = "x".repeat(MAX_INLINE_PROVIDER_JSON_CHARS + 1);
    const request = {
      model: "fixture-model",
      messages: [
        { role: "developer", content: "Instructions" },
        { role: "user", content },
      ],
    };
    const fetchImpl = Object.assign(
      async (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        expect(init?.body).toBe(JSON.stringify({
          model: request.model,
          messages: [
            { role: "system", content: "Instructions" },
            { role: "user", content },
          ],
          fixture: true,
        }));
        return Response.json({ choices: [] });
      },
      { preconnect: fetch.preconnect },
    );
    const provider = createPromptEngineeredProvider(logger, fetchImpl, {
      label: "Fixture",
      provider: "fixture",
      apiKey: undefined,
      logTag: "fixture",
      url: ({ path }) => `http://fixture.invalid${path}`,
      waitForUsage: false,
      extraBodyFields: () => ({ fixture: true }),
    });

    const response = await provider.chatCompletionRequest(
      request.model,
      JSON.stringify(request),
      undefined,
    );
    expect(response.status).toBe(200);
  });
});
