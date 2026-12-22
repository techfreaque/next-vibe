import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CampaignType } from "../../../accounts/enum";
import { scopedTranslation } from "./i18n";
import { SmtpRepository } from "./repository";

describe("SMTP account lookup failure classification", () => {
  afterEach(() => {
    // Restore any db.select spies between tests.
  });

  it("returns DATABASE_ERROR instead of NOT_FOUND when the account lookup query fails (prod oiuJbySjOLZGj-c0)", async () => {
    const selectSpy = spyOn(db, "select").mockImplementation(() => {
      throw new Error("timeout exceeded when trying to connect");
    });
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    try {
      const result = await SmtpRepository.sendEmail(
        {
          to: "recipient@example.test",
          toName: "Recipient",
          senderName: "System",
          subject: "Test",
          html: "<p>Test</p>",
          text: "Test",
          selectionCriteria: {
            campaignType: CampaignType.SYSTEM,
            emailJourneyVariant: null,
            emailCampaignStage: null,
            country: "GLOBAL",
            language: "en",
          },
        },
        {
          isPublic: false,
          id: "00000000-0000-4000-8000-000000000001",
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [UserRole.ADMIN],
        },
        t,
        logger,
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType.errorKey).toBe(
          ErrorResponseTypes.DATABASE_ERROR.errorKey,
        );
        expect(result.message).toContain(
          "timeout exceeded when trying to connect",
        );
      }
    } finally {
      selectSpy.mockRestore();
    }
  });
});
