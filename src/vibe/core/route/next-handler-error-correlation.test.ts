import { expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
  REQUEST_ID_HEADER_NAME,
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
  {
    incoming: "fixture-edge-001",
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
    correlation: "fixture-edge-001",
  },
  {
    incoming: "fixture invalid request id",
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
    correlation: expect.stringMatching(/^[a-f0-9-]{36}$/),
  },
  {
    incoming: "fixture-edge-002",
    errorType: ErrorResponseTypes.BAD_REQUEST,
    correlation: null,
  },
])("preserves route error correlation on HTTP $errorType.errorCode", async ({
  incoming,
  errorType,
  correlation,
}) => {
  const locale = "en-US";
  const leadId = "00000000-0000-4000-8000-000000000001";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = serverLogger.createEndpointLogger(false, locale);
  const warn = mock<typeof logger.warn>();
  const error = mock<typeof logger.error>();
  const loggerMock = spyOn(serverLogger, "createEndpointLogger").mockReturnValue(
    { ...logger, info: mock(), warn, error },
  );
  const authMock = spyOn(
    AuthRepository,
    "getAuthMinimalUser",
  ).mockResolvedValue({
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  });
  const handler = mock(() =>
    Promise.resolve(fail({ message: t("errorTypes.internal_error"), errorType })),
  );
  const route = createNextHandler<CreateApiEndpointAny>({
    endpoint: trackingDefinitions.POST,
    handler,
  });

  try {
    const response = await route(
      new NextRequest("https://example.test/api/en-US/leads/tracking", {
        method: "POST",
        headers: {
          cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf; ${LEAD_ID_COOKIE_NAME}=${leadId}`,
          [CSRF_TOKEN_HEADER_NAME]: "fixture-csrf",
          [REQUEST_ID_HEADER_NAME]: incoming,
          "content-type": "application/json",
          "sec-fetch-site": "same-origin",
        },
        body: JSON.stringify({ engagementType: EngagementTypes.WEBSITE_VISIT }),
      }),
      { params: Promise.resolve({ locale }) },
    );
    expect(handler).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(errorType.errorCode);
    expect(response.headers.get(REQUEST_ID_HEADER_NAME)).toEqual(correlation);
    const id = response.headers.get(REQUEST_ID_HEADER_NAME);
    if (id !== null) {
      expect(loggerMock).toHaveBeenCalledWith(false, locale, { requestId: id });
    }
    expect(await response.json()).toMatchObject({ success: false, errorType });
    expect(errorType.errorCode >= 500 ? error : warn).toHaveBeenCalledWith(
      expect.stringMatching(/^API Error:/),
      expect.objectContaining({
        httpFailureDetail: {
          stage: "handler-result",
          denialCode: null,
        },
      }),
    );
  } finally {
    authMock.mockRestore();
    loggerMock.mockRestore();
  }
});
