import { expect, it, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import {
  setHttpGuestAuthReason,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { scopedTranslation } from "../stream/i18n";
import { checkRunRootAccess, checkStreamRootAccess } from "./request-access";

const { t } = scopedTranslation.scopedT(defaultLocale);

function loggerFor(userAgent: string): {
  logger: ReturnType<typeof createEndpointLogger>;
  warn: ReturnType<typeof spyOn>;
  info: ReturnType<typeof spyOn>;
} {
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const request = new NextRequest("https://example.test/api/en-US/ai-run", {
    method: "POST",
    headers: { "user-agent": userAgent, cookie: "lead_id=fixture" },
  });
  setHttpSecurityContext(logger, request.headers, () => ({ method: "POST" }), request);
  return { logger, warn, info };
}

it("counts a guest root refusal for curl and warns for our clients", () => {
  // Prod c1pXGkJ6B9GR4WRe: curl posting ai-run as a guest into PRIVATE.
  const curl = loggerFor("curl/8.22.0");
  expect(
    checkRunRootAccess(
      true,
      DefaultFolderId.PRIVATE,
      undefined,
      undefined,
      Platform.NEXT_API,
      curl.logger,
      t,
    ),
  ).not.toBeNull();
  expect(curl.warn).not.toHaveBeenCalled();
  expect(curl.info).toHaveBeenCalledWith(
    "API request from an HTTP tool like curl rejected",
    expect.objectContaining({ rootFolderId: DefaultFolderId.PRIVATE }),
  );

  const app = loggerFor("okhttp/4.12.0");
  setHttpGuestAuthReason(app.logger, "web-session-invalid");
  expect(
    checkStreamRootAccess(
      true,
      DefaultFolderId.PRIVATE,
      "send",
      app.logger,
      t,
    ),
  ).not.toBeNull();
  expect(app.warn).toHaveBeenCalledWith(
    "[AiStream] Guest stream root refused",
    expect.objectContaining({
      rootFolderId: DefaultFolderId.PRIVATE,
      httpGuestAuthReason: "web-session-invalid",
      refusalDetail: { decision: "guest-persistent-root", authenticationRequired: true },
    }),
  );
});

it.each([
  DefaultFolderId.PRIVATE,
  DefaultFolderId.PUBLIC,
  DefaultFolderId.SHARED,
])("refuses guest access to %s and explains how to continue", (rootFolderId) => {
  const { logger, warn, info } = loggerFor("other-client");
  const refusal = checkStreamRootAccess(true, rootFolderId, "send", logger, t);
  expect(refusal).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
    message: t("route.errors.authenticationRequired"),
  });
  expect(warn).toHaveBeenCalledWith(
    "[AiStream] Guest stream root refused",
    expect.objectContaining({
      rootFolderId,
      refusalDetail: { decision: "guest-persistent-root", authenticationRequired: true },
    }),
  );
  expect(info).not.toHaveBeenCalled();
});
