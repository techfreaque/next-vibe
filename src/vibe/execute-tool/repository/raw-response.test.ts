/**
 * An endpoint that answers in raw HTTP cannot be a tool result: the caller is
 * refused with its own address, not with a 500 (prod 2027-01-02: v1-models).
 */

import "server-only";

import { describe, expect, it } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";

import { defaultLocale } from "../../core/i18n/core/config";
import type { GenericHandlerBase } from "../../core/route/handler";
import {
  createStreamingResponse,
  ErrorResponseTypes,
} from "../../core/route/response.schema";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { RouteExecutionExecutor } from "./core";

describe("executeGenericHandler with a raw response", () => {
  it("names the HTTP address and answers 400", async () => {
    const handler: GenericHandlerBase = async () =>
      createStreamingResponse(new Response('{"object":"list"}'));

    const result = await RouteExecutionExecutor.executeGenericHandler({
      toolName: "v1-models",
      data: {},
      user: {
        id: "11111111-1111-4111-8111-111111111111",
        leadId: "22222222-2222-4222-8222-222222222222",
        isPublic: false,
        roles: [UserPermissionRole.ADMIN],
      },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      preloadedHandler: handler,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.BAD_REQUEST);
      expect(result.message).toContain(`/api/${defaultLocale}/v1/models`);
    }
  });
});
