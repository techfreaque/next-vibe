import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "./i18n";
import { ThreadMediaRepository } from "./repository";

it("keeps an incognito media list refusal recognizable to internal error reporting", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const result = await ThreadMediaRepository.list(
    { threadId: crypto.randomUUID(), rootFolderId: DefaultFolderId.INCOGNITO },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
    t,
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
    message: t("forbidden"),
  });
  expect(httpFailureSource(result)).toEqual({
    stage: "handler-result",
    denialCode: "thread-media-incognito",
  });
});
