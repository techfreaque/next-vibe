/** A report answers the same for a company named by id and for the only one. */
import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import statutory from "./statutory-statements/definition";
import { StatutoryStatementsRepository } from "./statutory-statements/repository";
import taxReport from "./tax-report/definition";
import { TaxReportRepository } from "./tax-report/repository";

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
let viewer: TestUser | undefined;

beforeAll(async () => {
  const created = await createTestUser(
    `report-access-${companyId}@example.com`,
  );
  if (!created.success) {
    return;
  }
  viewer = created.data;
  await db.insert(companies).values({
    id: companyId,
    ownerUserId: viewer.user.id,
    name: "Report access test",
    type: CompanyType.B2B,
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: viewer.user.id,
    role: CompanyMemberRole.BOOKS_VIEWER,
  });
}, 60_000);

afterAll(async () => {
  await db.delete(companies).where(eq(companies.id, companyId));
  if (viewer) {
    await deleteTestUser(viewer.user.id);
  }
}, 60_000);

it("refuses a books viewer with and without the company id", async () => {
  if (!viewer) {
    expect.unreachable("could not create the test account");
    return;
  }
  for (const id of [companyId, undefined]) {
    const results = [
      await TaxReportRepository.getTaxReport(
        taxReport.GET.requestSchema.parse({ companyId: id }),
        logger,
        viewer.user,
        defaultLocale,
      ),
      await StatutoryStatementsRepository.getStatements(
        statutory.GET.requestSchema.parse({ companyId: id }),
        logger,
        viewer.user,
        defaultLocale,
      ),
    ];
    for (const result of results) {
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
  }
});
