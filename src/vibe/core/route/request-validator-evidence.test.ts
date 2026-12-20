import { expect, it, mock } from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import messagesDefinition from "../../agent/chat/threads/[threadId]/messages/definition";
import { createEndpointLogger } from "../../logger/server";
import { setHttpSecurityContext } from "../../logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import { coreEnv } from "../env";
import { Methods } from "../definition/enums";
import { validateHandlerRequestData } from "./request-validator";

const locale = "en-GLOBAL";

it("puts the caller's per-occurrence signals on a validation refusal row", () => {
  // prod Wo8Z9MD1rt73AIiK 2026-12-20: GET threads/None/messages from a
  // script with a Referer that only redirects.
  const app = coreEnv.NEXT_PUBLIC_APP_URL;
  const request = new NextRequest(
    `${app}/api/${locale}/vibe/agent/chat/threads/None/messages`,
    {
      headers: {
        referer: `${app}/${locale}/chat`,
        "accept-language": "en",
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.2 Safari/605.1.15",
      },
    },
  );
  const rows: LoggerMetadata[] = [];
  const base = createEndpointLogger(false, locale);
  const logger: EndpointLogger = {
    ...base,
    error: mock((_message: string, metadata?: LoggerMetadata) => {
      if (metadata !== undefined) {
        rows.push(metadata);
      }
    }),
    info: mock(),
    warn: mock(),
    debug: mock(),
  };
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const result = validateHandlerRequestData(
    {
      requestSchema: z.object({}),
      requestUrlPathParamsSchema: z.object({ threadId: z.uuid() }),
    },
    {
      method: Methods.GET,
      requestData: {},
      urlParameters: { threadId: "None" },
      locale,
      endpointPath: "vibe/agent/chat/threads/[threadId]/messages/GET",
    },
    logger,
    Platform.NEXT_API,
    messagesDefinition.GET,
  );
  expect(result.success).toBe(false);
  const evidence = rows
    .map((row) => (typeof row === "object" && row !== null && !Array.isArray(row) ? Object.entries(row) : []))
    .flat()
    .find(([key]) => key === "occurrenceEvidence")?.[1];
  expect(evidence).toEqual(
    expect.objectContaining({
      ua: "safari",
      redirectOnlyReferer: true,
      acceptLanguage: true,
    }),
  );
});
