/**
 * An HTTP client that hangs up aborts the handler's context signal, except
 * for `outlivesClient` endpoints (paid upstream work): those finish and bill.
 */
import { expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";
import trackingDefinitions from "@/leads/tracking/definition";

import { AuthRepository } from "../../identity/auth/repository";
import { EngagementTypes } from "../../identity/lead/enum";
import { UserPermissionRole } from "../../identity/roles/enum";
import * as serverLogger from "../../logger/server";
import { scopedTranslation } from "../i18n/shared";
import { createNextHandler } from "./next-handler";
import { ErrorResponseTypes, fail } from "./response.schema";

it.each([
  { outlivesClient: false, handlerSignalAborted: true },
  { outlivesClient: true, handlerSignalAborted: false },
])(
  "client close aborts the handler signal unless the endpoint outlives the client ($outlivesClient)",
  async ({ outlivesClient, handlerSignalAborted }) => {
    const locale = "en-US";
    const leadId = "00000000-0000-4000-8000-000000000001";
    const client = new AbortController();
    const { t } = scopedTranslation.scopedT(locale);
    const logger = serverLogger.createEndpointLogger(false, locale);
    const loggerMock = spyOn(serverLogger, "createEndpointLogger").mockReturnValue(
      { ...logger, info: mock(), warn: mock(), error: mock() },
    );
    const authMock = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
    );
    let seen: boolean | undefined;
    const endpoint: CreateApiEndpointAny = outlivesClient
      ? { ...trackingDefinitions.POST, outlivesClient: true }
      : trackingDefinitions.POST;
    const route = createNextHandler<CreateApiEndpointAny>({
      endpoint,
      handler: async ({ toolExecutionContext }) => {
        // The caller hangs up while the work is in flight.
        client.abort();
        await new Promise((resolve) => setTimeout(resolve, 10));
        seen = toolExecutionContext.abortSignal.aborted;
        return fail({
          message: t("errorTypes.internal_error"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      },
    });
    try {
      await route(
        new NextRequest("https://example.test/api/en-US/leads/tracking", {
          method: "POST",
          signal: client.signal,
          headers: {
            cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf; ${LEAD_ID_COOKIE_NAME}=${leadId}`,
            [CSRF_TOKEN_HEADER_NAME]: "fixture-csrf",
            "content-type": "application/json",
            "sec-fetch-site": "same-origin",
          },
          body: JSON.stringify({ engagementType: EngagementTypes.WEBSITE_VISIT }),
        }),
        { params: Promise.resolve({ locale }) },
      );
      expect(seen).toBe(handlerSignalAborted);
    } finally {
      authMock.mockRestore();
      loggerMock.mockRestore();
    }
  },
);
