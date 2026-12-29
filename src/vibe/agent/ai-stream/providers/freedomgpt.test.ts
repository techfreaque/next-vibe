import { expect, it, mock, spyOn } from "bun:test";
import { generateText } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { providerErrorTranslationKey } from "../repository/errors/provider-error-key";
import { createFreedomGPT } from "./freedomgpt";
import { activeProviderModelHold } from "./routing/route-stall-breaker";

it("reports a firewall refusal on its own request and sends the next request", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const errorLog = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(
    async (_input: RequestInfo | URL, init?: RequestInit) =>
      typeof init?.body === "string" &&
      init.body.includes("HTML script element")
        ? new Response(
            "<!doctype html><title>Cloudflare access blocked</title>",
            {
              status: 403,
              headers: {
                "cf-ray": "a0123456789abcde-FRA",
                "retry-after": "120",
              },
            },
          )
        : Response.json({
            choices: [
              {
                index: 0,
                message: { role: "assistant", content: "Hi" },
                finish_reason: "stop",
              },
            ],
          }),
  );
  const provider = createFreedomGPT(
    logger,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  const model = provider.chat("liberty");
  const reject = await generateText({
    model,
    prompt: "What is an HTML script element?",
    maxRetries: 0,
  }).catch((error: Error) => error);
  expect(reject).toMatchObject({
    statusCode: 403,
    responseBody: expect.stringContaining("request_text_firewall_refusal"),
  });
  expect(errorLog.mock.calls[0]?.[1]).toMatchObject({
    body: expect.stringContaining(
      "request text refused by the supplier's firewall",
    ),
  });
  expect(
    providerErrorTranslationKey(
      '{"type":"request_text_firewall_refusal"}',
      403,
    ),
  ).toBe("errors.providerRequestTextFirewall");
  expect(
    activeProviderModelHold(ApiProvider.FREEDOMGPT, "liberty"),
  ).toBeUndefined();
  expect(
    await generateText({ model, prompt: "Say hi", maxRetries: 0 }),
  ).toMatchObject({
    text: "Hi",
  });
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(errorLog).toHaveBeenCalledTimes(1);
});
