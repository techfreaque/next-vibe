import { expect, it, mock } from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { coreEnv } from "../env";
import { scopedTranslation } from "../i18n/shared";
import { wrapErrorResponse } from "./next-response";
import { ErrorResponseTypes, fail } from "./response.schema";

const locale = "en-GLOBAL";
const { t } = scopedTranslation.scopedT(locale);

function aiStreamPost(headers: Record<string, string>): NextRequest {
  return new NextRequest(
    new URL(`https://example.test/api/${locale}/vibe/agent/ai-stream/stream`),
    {
      method: "POST",
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
        origin: "https://example.test",
        "sec-fetch-site": "same-origin",
        ...headers,
      },
    },
  );
}

function quietLogger(): EndpointLogger {
  const logger = createEndpointLogger(false, locale);
  return { ...logger, warn: mock(), info: mock(), debug: mock() };
}

const refusal = fail({
  message: t("errorTypes.invalid_input_error"),
  errorType: ErrorResponseTypes.VALIDATION_ERROR,
});

it("adds the public API pointer to a scripted cookie API refusal", async () => {
  // prod SUePp5Awm-r560eM: Sec-Fetch-Site without Sec-Fetch-Mode, no
  // Accept-Language, no build header.
  const response = wrapErrorResponse(
    refusal,
    quietLogger(),
    locale,
    null,
    aiStreamPost({}),
  );
  expect(response.status).toBe(400);
  const body: { message: string } = await response.json();
  expect(body.message).toContain(t("errorTypes.invalid_input_error"));
  expect(body.message).toContain("/docs/api");
  // The reader's language, not the language of this answer.
  expect(body.message).not.toContain(`/${locale}/docs/api`);
  expect(body.message).not.toContain("/tools");
});

it("keeps the plain refusal for a browser-shaped caller", async () => {
  const response = wrapErrorResponse(
    refusal,
    quietLogger(),
    locale,
    null,
    aiStreamPost({
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
      "accept-language": "en-US,en;q=0.9",
    }),
  );
  const body: { message: string } = await response.json();
  expect(body.message).toBe(t("errorTypes.invalid_input_error"));
});

it("counts a guest script refusal and keeps its HTTP status and message", async () => {
  const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const logger = quietLogger();
  const request = new NextRequest(`${origin}/api/${locale}/vibe/execute-tool`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${BEARER_LEAD_ID_SEPARATOR}${crypto.randomUUID()}`,
      origin,
      referer: `${origin}/${locale}/chat`,
      "user-agent": "Mozilla/5.0",
    },
  });
  const response = wrapErrorResponse(refusal, logger, locale, null, request);

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    message: t("errorTypes.invalid_input_error"),
  });
  expect(logger.warn).not.toHaveBeenCalled();
  expect(logger.info).toHaveBeenCalledWith(
    OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
    expect.objectContaining({ errorCode: 400 }),
  );
});
