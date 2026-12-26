import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { messengerEnv } from "../../../env";
import { CampaignType } from "../../../accounts/enum";
import { scopedTranslation } from "./i18n";
import { SmtpRepository } from "./repository";

describe("SmtpRepository.sendEmail never-contact list", () => {
  it("refuses a listed recipient or cc before any account lookup", async () => {
    messengerEnv.MAIL_NEVER_CONTACT = "blocked@example.com";
    try {
      const logger = createEndpointLogger(false, defaultLocale);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const user = {
        isPublic: false as const,
        id: "00000000-0000-4000-8000-000000000002",
        leadId: "00000000-0000-4000-8000-000000000003",
        roles: [UserRole.ADMIN],
      };
      for (const recipients of [
        { to: "Blocked@example.com" },
        { to: "ok@example.com", ccEmail: "blocked@example.com" },
      ]) {
        const result = await SmtpRepository.sendEmail(
          {
            ...recipients,
            subject: "Hi",
            html: "<p>Hi</p>",
            senderName: "Ops",
            selectionCriteria: {
              campaignType: CampaignType.SYSTEM,
              emailJourneyVariant: null,
              emailCampaignStage: null,
              country: "DE",
              language: "de",
            },
          },
          user,
          t,
          logger,
        );
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
        }
      }
    } finally {
      messengerEnv.MAIL_NEVER_CONTACT = undefined;
    }
  });
});
