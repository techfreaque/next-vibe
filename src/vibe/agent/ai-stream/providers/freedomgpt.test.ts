import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { generateText } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { createFreedomGPT } from "./freedomgpt";
import {
  activeProviderModelHold,
  clearProviderModelHold,
} from "./route-stall-breaker";

const modelId = "liberty";

afterEach(() => {
  clearProviderModelHold(ApiProvider.FREEDOMGPT, modelId);
});

it.each([
  {
    body: "<!doctype html><title>Cloudflare access blocked</title>",
    held: true,
  },
  {
    body: JSON.stringify({ error: { message: "Request forbidden" } }),
    held: false,
  },
])("only holds a FreedomGPT route on the edge refusal (held=$held)", async ({ body, held }) => {
  const logger = createEndpointLogger(false, defaultLocale);
  const errorLog = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async () =>
    new Response(body, {
      status: 403,
      headers: { "cf-ray": "a0123456789abcde-FRA", "retry-after": "120" },
    }),
  );
  const provider = createFreedomGPT(
    logger,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  const run = () =>
    generateText({ model: provider.chat(modelId), prompt: "Say hi", maxRetries: 0 });

  await expect(run()).rejects.toMatchObject({ statusCode: 403 });
  const hold = activeProviderModelHold(ApiProvider.FREEDOMGPT, modelId);
  if (held) {
    expect(hold?.code).toBe("edge-forbidden");
    expect((hold?.until ?? 0) - (hold?.heldAt ?? 0)).toBe(120_000);
    await expect(run()).rejects.toMatchObject({
      statusCode: 403,
      responseHeaders: { "x-vibe-provider-failure-logged": "1" },
    });
  } else {
    expect(hold).toBeUndefined();
    await expect(run()).rejects.toMatchObject({ statusCode: 403 });
  }
  expect(fetchFixture).toHaveBeenCalledTimes(held ? 1 : 2);
  expect(errorLog).toHaveBeenCalledTimes(held ? 1 : 2);
});
