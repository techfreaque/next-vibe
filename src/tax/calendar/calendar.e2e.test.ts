import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  getAtlasFixture,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { statutoryFilings } from "../filings/db";
import {
  FilingKind,
  FilingMode,
  FilingSource,
  FilingStatus,
} from "../filings/enum";
import { companyTaxRegimes } from "../regime/db";
import { CompanyTaxRegime } from "../regime/enum";
import taxCalendarDefinition from "./definition";
import { scopedTranslation } from "./i18n";

const asOfDate = "2026-04-15";

describe("Tax Obligation Calendar E2E", () => {
  const e2e = useE2E("tax/calendar");

  e2e.it(
    "renders profile-driven statutory deadlines, filing reconciliation, and disclaimer for an ordinary CUSTOMER with ACCOUNTANT role",
    async (fixtures) => {
      const actor = await createE2ECreditUser("tax-calendar-e2e", 0);
      fixtures.cleanup(actor.remove);
      expect(actor.user.roles).toContain(UserRole.CUSTOMER);
      expect(actor.user.roles).not.toContain(UserRole.ADMIN);

      const link = await leadDb.query.userLeadLinks.findFirst({
        where: (lead, { eq: equals }) => equals(lead.userId, actor.user.id),
      });
      expect(link).toBeDefined();
      if (!link) {
        return;
      }

      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "Tax Calendar E2E Fixture Co",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );

      fixtures.cleanup(async () => {
        await db
          .delete(statutoryFilings)
          .where(eq(statutoryFilings.companyId, companyId));
        await db
          .delete(companyTaxRegimes)
          .where(eq(companyTaxRegimes.companyId, companyId));
      });

      await db
        .update(companies)
        .set({ country: "SK", currency: "EUR" })
        .where(eq(companies.id, companyId));

      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, actor.user.id),
          ),
        );

      await db.insert(companyTaxRegimes).values({
        companyId,
        effectiveFrom: "2025-01-01",
        regime: CompanyTaxRegime.STANDARD,
        recordedBy: actor.user.id,
      });

      const filingId = randomUUID();
      await db.insert(statutoryFilings).values({
        id: filingId,
        companyId,
        country: "SK",
        kind: FilingKind.VAT,
        mode: FilingMode.MANUAL,
        status: FilingStatus.CONFIRMED,
        source: FilingSource.REPORT,
        period: "2026-02",
        periodFrom: "2026-02-01",
        periodTo: "2026-02-28",
        formCode: "DPHv25",
        artifactName: "DPH_2026-02.xml",
        artifactMime: "application/xml",
        artifactSha256: "a".repeat(64),
        artifactContents: "<dph/>",
        createdBy: actor.user.id,
        createdPlatform: "e2e",
        downloadedAt: new Date("2026-03-20T10:00:00.000Z"),
        downloadedBy: actor.user.id,
        downloadedPlatform: "e2e",
        resolvedAt: new Date("2026-03-22T12:00:00.000Z"),
        resolvedBy: actor.user.id,
        resolvedPlatform: "e2e",
        receiptReference: "FS-E2E-2026-02",
        receiptReferenceKey: "FS-E2E-2026-02",
        receiptIssuer: "Finančná správa",
        submittedOn: "2026-03-22",
        acknowledgedOn: "2026-03-22",
        receiptName: "receipt.pdf",
        receiptMime: "application/pdf",
        receiptSha256: "b".repeat(64),
        receiptContents: "receipt",
      });

      const { page } = fixtures;
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);

      await page.setViewportSize({ width: 1440, height: 900 });
      await fixtures.open(taxCalendarDefinition.GET, {
        query: { companyId, asOfDate, horizonDays: "120" },
        ready: async () => {
          await page
            .getByText(t("disclaimer"), { exact: false })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      const apiResponse = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/tax/calendar`,
        { companyId, asOfDate, horizonDays: "120" },
        headers,
      );
      expect(apiResponse.ok).toBe(true);
      const parsed = z
        .object({
          success: z.literal(true),
          data: taxCalendarDefinition.GET.responseSchema,
        })
        .parse(await apiResponse.json()).data;

      expect(parsed.country).toBe("SK");
      expect(parsed.summary.filedCount).toBe(1);
      const marVat = parsed.obligations.find(
        (item) => item.kind === "VAT_RETURN" && item.periodLabel === "2026-03",
      );
      expect(marVat?.dueDate).toBe("2026-04-27");
      expect(marVat?.shiftedFromWeekend).toBe(true);
      expect(marVat?.status).toBe("DUE_SOON");

      // Verify visible obligation rows and statuses in DOM
      await page
        .getByText(t("kinds.VAT_RETURN"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(t("statuses.FILED"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(t("statuses.DUE_SOON"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
    },
  );
});
