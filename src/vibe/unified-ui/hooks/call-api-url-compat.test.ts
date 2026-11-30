import { afterAll, describe, expect, it, spyOn } from "bun:test";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import * as cookies from "next-vibe/ui/lib/cookies";
import * as location from "next-vibe/ui/lib/location";

import {
  CSRF_COOKIE_READABLE_HEADER_NAME,
  CSRF_TOKEN_COOKIE_NAME,
} from "@/env/constants";
import trackingDefinition from "@/leads/tracking/definition";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { coreClientEnv, platform } from "../../core/env-client";
import type { EndpointLogger } from "../../logger/types";

const noopLogger: EndpointLogger = {
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
  vibe: () => undefined,
  debug: () => undefined,
  isDebugEnabled: false,
};

describe("callApi URL.parse compatibility", () => {
  const originalUrlParse = Object.getOwnPropertyDescriptor(URL, "parse");
  const originalFetch = globalThis.fetch;
  const originalIsBrowser = platform.isBrowser;
  const originalAppUrl = coreClientEnv.NEXT_PUBLIC_APP_URL;

  afterAll(() => {
    if (originalUrlParse) {
      Object.defineProperty(URL, "parse", originalUrlParse);
    }
    globalThis.fetch = originalFetch;
    platform.isBrowser = originalIsBrowser;
    coreClientEnv.NEXT_PUBLIC_APP_URL = originalAppUrl;
  });

  it("dispatches same-origin leads/tracking POST without relying on URL.parse", async () => {
    Object.defineProperty(URL, "parse", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    platform.isBrowser = true;
    coreClientEnv.NEXT_PUBLIC_APP_URL = "https://unbottled.ai";
    const cookieSpy = spyOn(cookies, "getRawCookieString").mockReturnValue(
      `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf-token`,
    );
    const originSpy = spyOn(location, "getCurrentOrigin").mockReturnValue(
      "https://unbottled.ai",
    );
    const pathSpy = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/story",
    );
    const seenHeaders: Record<string, string> = {};
    let seenMode: RequestMode | undefined;
    let fetchCalls = 0;
    globalThis.fetch = Object.assign(
      async (
        _input: string | URL | Request,
        init?: RequestInit,
      ): Promise<Response> => {
        fetchCalls++;
        seenMode = init?.mode;
        if (init?.headers && !(init.headers instanceof Headers)) {
          Object.assign(seenHeaders, init.headers);
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: trackingDefinition.POST.examples.responses.default,
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      },
      { preconnect: originalFetch.preconnect },
    );

    try {
      const { callApi } = await import("./call-api");
      const user: JWTPublicPayloadType = {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000001",
        roles: [],
      };
      const result = await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        noopLogger,
        user,
        "en-US",
        {
          engagementType: EngagementTypes.WEBSITE_VISIT,
        },
        undefined,
      );

      expect(result.success).toBe(true);
      expect(fetchCalls).toBe(1);
      expect(seenMode).toBe("same-origin");
      expect(seenHeaders[CSRF_COOKIE_READABLE_HEADER_NAME]).toMatch(/^[01]$/);
    } finally {
      cookieSpy.mockRestore();
      originSpy.mockRestore();
      pathSpy.mockRestore();
    }
  });
});
