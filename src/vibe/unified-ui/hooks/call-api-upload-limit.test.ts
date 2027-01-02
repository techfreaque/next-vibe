import { describe, expect, it } from "bun:test";
import uploadDefinitions from "next-vibe/agent/cortex/write/upload/definition";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { MAX_UPLOAD_BYTES } from "../../core/route/body-limit";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import type { EndpointLogger } from "../../logger/types";
import { callApi } from "./call-api";

const upload: CreateApiEndpointAny = uploadDefinitions.POST;

describe("callApi upload limit", () => {
  it("refuses files no server would take without sending or reporting them", async () => {
    const reported: string[] = [];
    const logger: EndpointLogger = {
      info: () => undefined,
      warn: (message) => void reported.push(message),
      error: (message) => void reported.push(message),
      vibe: () => undefined,
      debug: () => undefined,
      isDebugEnabled: false,
    };
    const user: JwtPayloadType = {
      isPublic: false,
      id: "00000000-0000-4000-8000-000000000002",
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [],
    };
    let fetchCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = Object.assign(
      async (): Promise<Response> => {
        fetchCalls++;
        return new Response(null, { status: 413 });
      },
      { preconnect: originalFetch.preconnect },
    );
    try {
      const result = await callApi(
        upload,
        logger,
        user,
        "en-GLOBAL",
        {
          folder: "/documents",
          file: new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], "big.bin"),
        },
        undefined,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType).toBe(ErrorResponseTypes.INVALID_PAYLOAD_ERROR);
        expect(result.message).toContain("Upload too big");
      }
      expect(fetchCalls).toBe(0);
      expect(reported).toEqual([]);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
