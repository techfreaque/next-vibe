import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ContactSubject } from "./enum";
import { scopedTranslation } from "./i18n";
import { ContactRepository } from "./repository";

it.each([
  [true, "contact-missing-shared-thread"],
  [false, "contact-empty-message"],
] as const)(
  "identifies a contact refusal with shareThread=%s",
  async (shareThread, denialCode) => {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await ContactRepository.submitContactForm(
      {
        name: "Test User",
        email: "fixture@example.test",
        subject: ContactSubject.HELP_SUPPORT,
        message: "",
        shareThread,
      },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
      t,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode,
    });
  },
);
