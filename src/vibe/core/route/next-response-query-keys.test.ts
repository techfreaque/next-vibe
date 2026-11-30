import { describe, expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import {
  CSRF_COOKIE_READABLE_HEADER_NAME,
  CSRF_REJECTED_HEADER_NAME,
  CSRF_TOKEN_COOKIE_NAME,
} from "@/env/constants";
import trackingDefinitions from "@/leads/tracking/definition";
import summaryDefinitions from "@/users/summary/definition";

import {
  SECURITY_REJECTION_MESSAGE,
  setHttpSecurityContext,
} from "../../logger/security-event";
import * as serverLogger from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { Methods } from "../definition/enums";
import { createNextHandler } from "./next-handler";

import { describeRequestForLog, queryKeysForLog } from "./next-response";
import { validateHandlerRequestData } from "./request-validator";
import { success } from "./response.schema";

describe("queryKeysForLog", () => {
  it("keeps key names, never values", () => {
    const keys = queryKeysForLog(
      new URLSearchParams(
        "__proto__[user]=secret&token=abc&token=def&page=2",
      ),
    );
    expect(keys).toEqual(["__proto__[user]", "token", "page"]);
    expect(keys.join(" ")).not.toContain("secret");
  });

  it("bounds count and length", () => {
    const params = new URLSearchParams();
    for (let i = 0; i < 50; i++) {
      params.append(`k${String(i)}${"x".repeat(200)}`, "v");
    }
    const keys = queryKeysForLog(params);
    expect(keys).toHaveLength(30);
    expect(keys.every((key) => key.length <= 80)).toBe(true);
  });
});

it("links a rejected request schema to the HTTP caller without recording values", () => {
  const locale = "en-US";
  const error = mock(() => undefined);
  const logger = { ...serverLogger.createEndpointLogger(false, locale), error };
  const request = new NextRequest(
    "https://example.test/api/en-US/users/summary?page=-1&token=fixture-secret",
    {
      headers: {
        authorization: "Bearer fixture-credential",
        "sec-fetch-site": "same-origin",
        "user-agent": "fixture curl/1.0",
      },
    },
  );
  setHttpSecurityContext(logger, request.headers, () =>
    describeRequestForLog(request),
  );

  const result = validateHandlerRequestData(
    {
      requestSchema: z.object({ page: z.number().positive() }),
      requestUrlPathParamsSchema: z.object({}),
    },
    {
      method: Methods.GET,
      requestData: { page: -1 },
      urlParameters: {},
      locale,
      endpointPath: "users/summary/GET",
    },
    logger,
    Platform.NEXT_API,
    summaryDefinitions.GET,
  );

  expect(result.success).toBe(false);
  expect(error).toHaveBeenCalledWith(
    "Validation error details",
    expect.objectContaining({
      httpValidationDetail: expect.objectContaining({
        auth: "bearer",
        client: "script",
        fetchSite: "same-origin",
        queryKeys: ["page", "token"],
      }),
    }),
  );
  expect(error).toHaveBeenCalledWith(
    "Request validation failed",
    expect.objectContaining({
      httpValidationDetail: expect.objectContaining({
        auth: "bearer",
        queryKeys: ["page", "token"],
      }),
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("fixture-secret");
  expect(JSON.stringify(error.mock.calls)).not.toContain("fixture-credential");
});

it("answers a request with an unsafe key once and skips the endpoint handler", async () => {
  const locale = "en-US";
  const logger = serverLogger.createEndpointLogger(false, locale);
  const warn = mock(() => undefined);
  const error = mock(() => undefined);
  const impl = spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    error,
  });
  const handler = mock(() => Promise.resolve(
    success(summaryDefinitions.GET.examples.responses.default),
  ));
  const route = createNextHandler<CreateApiEndpointAny>({
    endpoint: summaryDefinitions.GET,
    handler,
  });
  try {
    const request = new NextRequest(
      "https://example.test/api/en-US/users/summary?constructor=private-value",
      { headers: { "x-forwarded-for": "192.0.2.23" } },
    );
    const response = await route(request, { params: Promise.resolve({ locale }) });
    expect(response.status).toBe(400);
    expect(handler).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(SECURITY_REJECTION_MESSAGE, {
      securityRejectionDetail: {
        endpoint: summaryDefinitions.GET.path.join("/"),
        reason: "unsafe-request-key",
        keys: ["constructor"],
        ip: "192.0.2.23",
      },
    });
  } finally {
    impl.mockRestore();
  }
});

it.each([
  { claim: "1", reported: true },
  { claim: "0", reported: false },
  { claim: "fixture-unrecognized-claim", reported: null },
])(
  "logs only canonical tracking cookie-read evidence on a CSRF rejection",
  async ({ claim, reported }) => {
    const locale = "en-US";
    const logger = serverLogger.createEndpointLogger(false, locale);
    const warn = mock(() => undefined);
    const impl = spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
      ...logger,
      warn,
    });
    const handler = mock(() =>
      Promise.resolve(
        success(trackingDefinitions.POST.examples.responses.default),
      ),
    );
    const route = createNextHandler<CreateApiEndpointAny>({
      endpoint: trackingDefinitions.POST,
      handler,
    });
    try {
      const request = new NextRequest(
        "https://example.test/api/en-US/leads/tracking",
        {
          method: "POST",
          headers: {
            cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture-private-cookie`,
            [CSRF_COOKIE_READABLE_HEADER_NAME]: claim,
          },
        },
      );
      const response = await route(request, {
        params: Promise.resolve({ locale }),
      });
      expect(response.status).toBe(403);
      expect(response.headers.get(CSRF_REJECTED_HEADER_NAME)).toBe(
        "csrf_header_missing",
      );
      expect(handler).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledWith(
        "[CSRF] Mutating request rejected",
        expect.objectContaining({
          reason: "csrf_header_missing",
          hasCsrfHeader: false,
          csrfCookieCount: 1,
          csrfClientReportedCookieReadable: reported,
        }),
      );
      const logs = JSON.stringify(warn.mock.calls);
      expect(logs).not.toContain("fixture-private-cookie");
      expect(logs).not.toContain("fixture-unrecognized-claim");
    } finally {
      impl.mockRestore();
    }
  },
);
