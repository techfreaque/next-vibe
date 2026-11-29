import { describe, expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { NextRequest } from "next-vibe/ui/lib/request";

import summaryDefinitions from "@/users/summary/definition";

import { SECURITY_REJECTION_MESSAGE } from "../../logger/security-event";
import * as serverLogger from "../../logger/server";
import { createNextHandler } from "./next-handler";

import { queryKeysForLog } from "./next-response";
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
