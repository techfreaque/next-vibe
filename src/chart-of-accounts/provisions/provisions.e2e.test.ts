import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  PeriodStatus,
} from "../enum";
import provisionActionDef from "./[provisionId]/action/definition";
import provisionsCreateDef from "./create/definition";
import { accountingProvisionEvents, accountingProvisions } from "./db";
import { scopedTranslation as provisionsTranslation } from "./i18n";
import provisionsListDef from "./list/definition";
import provisionDef from "./[provisionId]/definition";
import badDebtDef from "./bad-debt/definition";

async function createCustomer(
  fixtures: E2EFixtures,
  tag: string,
): Promise<JwtPrivatePayloadType | undefined> {
  const account = await createTestUser(fixtures.uniqueEmail(tag));
  expect(account.success).toBe(true);
  if (!account.success) {
    return undefined;
  }
  fixtures.cleanup(async () => deleteTestUser(account.data.user.id));
  expect(account.data.user.roles).toContain(UserRole.CUSTOMER);
  expect(account.data.user.roles).not.toContain(UserRole.ADMIN);
  return account.data.user;
}

describe("E2E: accountant manages provisions & impairment allowances register with GL posting", () => {
  const e2e = useE2E("chart-of-accounts/provisions");

  e2e.it(
    "creates, posts, partially utilizes, and releases a provision as ordinary CUSTOMER ACCOUNTANT, verifies DB GL rows and browser UI, and enforces RBAC isolation",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "prv-accountant");
      const viewer = await createCustomer(fixtures, "prv-viewer");
      if (!accountant || !viewer) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Provisions Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Provisions Co",
        accountant,
      );

      const expenseAccId = crypto.randomUUID();
      const provisionAccId = crypto.randomUUID();
      const arWriteOffAccId = crypto.randomUUID();
      const periodJanId = crypto.randomUUID();

      fixtures.cleanup(async () => {
        await db
          .delete(accountingProvisionEvents)
          .where(eq(accountingProvisionEvents.companyId, companyId));
        await db
          .delete(accountingProvisions)
          .where(eq(accountingProvisions.companyId, companyId));
      });

      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, accountant.id),
          ),
        );
      await db.insert(companyMembers).values({
        companyId,
        userId: viewer.id,
        role: CompanyMemberRole.VIEWER,
      });

      await db.insert(accountNodes).values([
        {
          id: expenseAccId,
          companyId,
          code: "547",
          name: "Bad Debt Allowance Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
          isActive: true,
          isPostable: true,
        },
        {
          id: provisionAccId,
          companyId,
          code: "391",
          name: "Allowance for Doubtful Receivables",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCRUED_LIABILITY,
          isActive: true,
          isPostable: true,
        },
        {
          id: arWriteOffAccId,
          companyId,
          code: "311",
          name: "Trade Receivables",
          type: AccountType.ASSET,
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
          isActive: true,
          isPostable: true,
        },
      ]);

      await db.insert(accountingPeriods).values({
        id: periodJanId,
        companyId,
        name: "January 2026",
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-01-31T23:59:59.000Z"),
        status: PeriodStatus.OPEN,
      });

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t } = provisionsTranslation.scopedT(E2E_LOCALE);

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      // 1. Create a draft provision via authenticated API
      const createRes = await postAtlas(
        fixtures,
        "chart-of-accounts/provisions/create",
        {
          companyId,
          kind: "BAD_DEBT_ALLOWANCE",
          title: "E2E Overdue AR Allowance",
          description: "50% bad-debt allowance on aged receivable",
          basisSummary: "AR aging > 180 days at 50%",
          counterpartyName: "E2E Late Customer GmbH",
          sourceDocumentRef: "AR-E2E-2026-01",
          currency: "EUR",
          originalAmountCents: 100_000,
          expenseAccountId: expenseAccId,
          provisionAccountId: provisionAccId,
          effectiveDate: "2026-01-15",
          reviewDate: "2026-06-30",
        },
      );
      expect(createRes.ok).toBe(true);
      const createdPayload = z
        .object({
          data: z.object({
            id: z.uuid(),
            provisionNumber: z.string(),
            status: z.string(),
            remainingAmountCents: z.number(),
          }),
        })
        .parse(await createRes.json());
      expect(createdPayload.data.provisionNumber).toBe("PRV-2026-0001");
      expect(createdPayload.data.status).toBe("DRAFT");
      expect(createdPayload.data.remainingAmountCents).toBe(100_000);

      const provisionId = createdPayload.data.id;

      // 2. Open provisions list UI and the draft with its Post button
      await fixtures.open(provisionsListDef.GET, {
        query: { companyId },
        ready: () => page.getByText("PRV-2026-0001").first().waitFor(),
      });
      await page.getByText("E2E Overdue AR Allowance").first().waitFor();
      await page
        .getByRole("button", { name: t("list.createAction"), exact: true })
        .first()
        .waitFor();
      await fixtures.open(provisionDef.GET, {
        query: { "arg.provisionId": provisionId },
        ready: () =>
          page
            .getByRole("button", { name: t("list.actionPost"), exact: true })
            .first()
            .waitFor(),
      });

      // 3. POST the provision to the general ledger & verify balanced GL rows
      const postRes = await postAtlas(
        fixtures,
        `chart-of-accounts/provisions/${provisionId}/action`,
        {
          companyId,
          eventType: "POST",
          eventDate: "2026-01-20",
          amountCents: 100_000,
          idempotencyKey: `e2e-post-${provisionId}`,
        },
      );
      expect(postRes.ok).toBe(true);
      const postPayload = z
        .object({
          data: z.object({
            journalEntryId: z.uuid(),
            journalEntryNumber: z.string(),
            status: z.string(),
            remainingAmountCents: z.number(),
          }),
        })
        .parse(await postRes.json());
      expect(postPayload.data.status).toBe("POSTED");
      expect(postPayload.data.remainingAmountCents).toBe(100_000);

      const [postJe] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, postPayload.data.journalEntryId));
      expect(postJe?.status).toBe(JournalEntryStatus.POSTED);
      const postLegs = await db
        .select()
        .from(journalEntryLines)
        .where(
          eq(journalEntryLines.journalEntryId, postPayload.data.journalEntryId),
        );
      expect(postLegs).toHaveLength(2);

      // 4. Partial UTILIZE 60_000 + remaining RELEASE 40_000
      const utilizeRes = await postAtlas(
        fixtures,
        `chart-of-accounts/provisions/${provisionId}/action`,
        {
          companyId,
          eventType: "UTILIZE",
          eventDate: "2026-01-25",
          amountCents: 60_000,
          counterAccountId: arWriteOffAccId,
          notes: "Partial receivable write-off",
          idempotencyKey: `e2e-utilize-${provisionId}`,
        },
      );
      expect(utilizeRes.ok).toBe(true);
      const utilizePayload = z
        .object({
          data: z.object({
            status: z.string(),
            remainingAmountCents: z.number(),
          }),
        })
        .parse(await utilizeRes.json());
      expect(utilizePayload.data.status).toBe("PARTIALLY_RELEASED");
      expect(utilizePayload.data.remainingAmountCents).toBe(40_000);

      const releaseRes = await postAtlas(
        fixtures,
        `chart-of-accounts/provisions/${provisionId}/action`,
        {
          companyId,
          eventType: "RELEASE",
          eventDate: "2026-01-28",
          amountCents: 40_000,
          notes: "Remaining allowance released",
          idempotencyKey: `e2e-release-${provisionId}`,
        },
      );
      expect(releaseRes.ok).toBe(true);
      const releasePayload = z
        .object({
          data: z.object({
            status: z.string(),
            remainingAmountCents: z.number(),
          }),
        })
        .parse(await releaseRes.json());
      expect(releasePayload.data.status).toBe("RELEASED");
      expect(releasePayload.data.remainingAmountCents).toBe(0);

      // 5. Open the record with its history, the suggestion, create and action in a real browser
      await fixtures.open(provisionDef.GET, {
        query: { "arg.provisionId": provisionId },
        ready: () =>
          page.getByText(t("eventType.UTILIZE")).first().waitFor(),
      });
      await fixtures.open(badDebtDef.GET, {
        query: { companyId },
        ready: () => page.getByText(t("badDebt.empty")).first().waitFor(),
      });

      await fixtures.open(provisionsCreateDef.POST, {
        query: { companyId },
        ready: () =>
          page
            .getByRole("button", { name: t("create.submitAction"), exact: true })
            .waitFor(),
      });

      await fixtures.open(provisionActionDef.POST, {
        query: { "arg.provisionId": provisionId, companyId },
        ready: () =>
          page
            .getByRole("button", { name: t("action.submitAction"), exact: true })
            .waitFor(),
      });

      // 6. Verify VIEWER can read list (200) but is denied create (403), and foreign tenant gets 403
      const viewerHeaders = await authAtlas(fixtures, viewer);
      const viewerListRes = await getAtlasFixture(
        `${api}/chart-of-accounts/provisions/list`,
        { companyId },
        viewerHeaders,
      );
      expect(viewerListRes.status).toBe(200);

      const viewerCreateRes = await postAtlas(
        fixtures,
        "chart-of-accounts/provisions/create",
        {
          companyId,
          kind: "OTHER_PROVISION",
          title: "Viewer forbidden",
          basisSummary: "Should fail",
          originalAmountCents: 10_000,
          expenseAccountId: expenseAccId,
          provisionAccountId: provisionAccId,
          effectiveDate: "2026-01-20",
        },
      );
      expect(viewerCreateRes.status).toBe(403);

      const foreignListRes = await getAtlasFixture(
        `${api}/chart-of-accounts/provisions/list`,
        { companyId: foreign.companyId },
        headers,
      );
      expect(foreignListRes.status).toBe(403);
    },
  );
});
