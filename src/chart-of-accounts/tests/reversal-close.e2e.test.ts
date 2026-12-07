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

import { accountingPeriods, accountNodes, journalEntries, journalEntryLines } from "../db";
import { AccountSubtype, AccountType, JournalEntryStatus, LineType, PeriodStatus } from "../enum";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { scopedTranslation as ledgerTranslation } from "../i18n";
import journalPost from "../journal/[entryId]/post/definition";
import { accountingPeriodCloseReceipts } from "../period/[periodId]/close/db";
import periodClose from "../period/[periodId]/close/definition";
import { scopedTranslation as closeTranslation } from "../period/[periodId]/close/i18n";
import periodDetails from "../period/[periodId]/get/definition";
import {
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
  saveWorkflowScreenshots,
} from "./atlas-workflow-fixture";

describe("Journal reversal and month close", () => {
  const e2e = useE2E("accounting/reversal-close");
  e2e.it(
    "posts one reversal during concurrent retries and closes the month idempotently",
    async (fixtures) => {
      const actor = await createE2ECreditUser("period-close", 0);
      fixtures.cleanup(actor.remove);
      expect(actor.user.roles).toContain(UserRole.CUSTOMER);
      expect(actor.user.roles).not.toContain(UserRole.ADMIN);
      const leadLink = await leadDb.query.userLeadLinks.findFirst({
        where: (link, { eq: equals }) => equals(link.userId, actor.user.id),
      });
      expect(
        leadLink,
        "Resolve the disposable customer's signup lead before creating the test session",
      ).toBeDefined();
      if (!leadLink) {
        return;
      }
      const { companyId, headers } = await prepareAtlasCompany(fixtures, "E2E Reversal Company", {
        ...actor.user,
        leadId: leadLink.leadId,
      });
      fixtures.cleanup(async () => {
        await db
          .delete(accountingPeriodCloseReceipts)
          .where(eq(accountingPeriodCloseReceipts.companyId, companyId));
      });
      const member = and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, actor.user.id),
      );
      await db.update(companyMembers).set({ role: CompanyMemberRole.ADMIN }).where(member);
      const { t } = closeTranslation.scopedT(E2E_LOCALE);
      const { t: ledgerT } = ledgerTranslation.scopedT(E2E_LOCALE);
      const { page, capture } = fixtures;
      const origin = new URL(fixtures.baseUrl);
      const apiUrl = (route: string): string => `${origin.origin}/api/${E2E_LOCALE}/${route}`;
      const fixtureRequest = async (
        stage: string,
        method: "GET" | "POST",
        route: string,
        expected?: number | "success",
        body?: z.infer<ReturnType<typeof z.json>>,
      ): Promise<Response | undefined> => {
        const path = route.replaceAll(/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/gu, "[id]");
        const label = `${stage} (${method} /${path})`;
        const startedAt = Date.now();
        const response = await (async (): Promise<Response> => {
          if (method === "GET") {
            return await getAtlasFixture(apiUrl(route), {}, headers);
          }
          return await postAtlas(fixtures, route, body ?? {});
        })().catch((error) => {
          const kind = error instanceof Error ? error.name : "request error";
          expect(false, `${label} failed after ${Date.now() - startedAt}ms (${kind})`).toBe(true);
          return undefined;
        });
        if (typeof expected === "number") {
          expect(response?.status, label).toBe(expected);
        } else if (expected === "success") {
          expect(
            response?.ok,
            `${label} returned HTTP ${response?.status ?? "unavailable"}`,
          ).toBe(true);
        }
        return response;
      };
      const fixturePost = (
        stage: string,
        route: string,
        body: z.infer<ReturnType<typeof z.json>>,
        expected?: number | "success",
      ): Promise<Response | undefined> => fixtureRequest(stage, "POST", route, expected, body);
      const period = randomUUID();
      const nextPeriod = randomUUID();
      const cash = randomUUID();
      const revenue = randomUUID();
      await db.insert(accountingPeriods).values([
        {
          id: period,
          companyId,
          name: "October 2026",
          startDate: new Date("2026-10-01"),
          endDate: new Date("2026-10-31"),
        },
        {
          id: nextPeriod,
          companyId,
          name: "November 2026",
          startDate: new Date("2026-11-01"),
          endDate: new Date("2026-11-30"),
        },
      ]);
      await db.insert(accountNodes).values([
        {
          id: cash,
          companyId,
          code: "1100",
          name: "Bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: revenue,
          companyId,
          code: "4100",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
        },
      ]);
      const date = "2026-10-20";
      const journal = {
        companyId,
        periodId: period,
        date,
        description: "E2E monthly correction",
        lines: [
          {
            accountId: cash,
            type: LineType.DEBIT,
            amount: 125.0134,
            currency: "EUR",
          },
          {
            accountId: revenue,
            type: LineType.CREDIT,
            amount: 125.0134,
            currency: "EUR",
          },
        ],
      };
      const scopedRead = await fixtureRequest(
        "Verify the customer's company-admin period access",
        "GET",
        `chart-of-accounts/period/${period}/get`,
        "success",
      );
      const scopedData = z
        .object({
          success: z.literal(true),
          data: z.object({
            result: z.object({
              companyId: z.uuid(),
              closeReview: z.object({ canLock: z.literal(true) }),
            }),
          }),
        })
        .safeParse(await scopedRead?.json());
      expect(
        scopedData.success && scopedData.data.data.result.companyId === companyId,
        "Browser cookies must authorize the selected company as a close admin",
      ).toBe(true);
      const created = await fixturePost(
        "Create synthetic draft",
        "chart-of-accounts/journal/create",
        journal,
        "success",
      );
      if (!created) {
        return;
      }
      const {
        data: { id: entryId, entryNumber },
      } = z
        .object({
          success: z.literal(true),
          data: z.object({ id: z.uuid(), entryNumber: z.string() }),
        })
        .parse(await created.json());
      const [preview] = await db
        .select({ updatedAt: accountingPeriods.updatedAt })
        .from(accountingPeriods)
        .where(eq(accountingPeriods.id, period));
      const evidence = "October accrual review fixture";
      const close = (
        stage: string,
        expected: number | "success",
        revision = preview.updatedAt.toISOString(),
      ) =>
        fixturePost(
          stage,
          `chart-of-accounts/period/${period}/close`,
          { revision, accrualEvidence: evidence },
          expected,
        );
      await db.update(companyMembers).set({ role: CompanyMemberRole.VIEWER }).where(member);
      await close("Deny close for company viewer", 403);
      await db.update(companyMembers).set({ role: CompanyMemberRole.ADMIN }).where(member);
      await close(
        "Reject stale close revision",
        409,
        new Date(preview.updatedAt.getTime() - 1).toISOString(),
      );
      await close("Reject close with an open draft", 409);

      const openChecklist = async (): Promise<void> => {
        await fixtures.open(periodDetails.GET, {
          query: { periodId: period },
          ready: async () => {
            await page
              .getByRole("button", { name: t("checklist.title"), exact: true })
              .last()
              .waitFor();
          },
        });
        await page
          .getByRole("button", { name: t("checklist.title"), exact: true })
          .last()
          .click();
      };
      await openChecklist();
      await page.getByText(t("checklist.blocked"), { exact: true }).last().waitFor();
      await page
        .getByRole("button", {
          name: t("checklist.openRecord", { reference: entryNumber }),
          exact: true,
        })
        .last()
        .click();
      await page
        .getByRole("button", { name: ledgerT("journalEntryGet.widget.postButton"), exact: true })
        .last()
        .click();
      const posted = await capture(journalPost.POST, () =>
        page.getByTestId("endpoint-submit").filter({ visible: true }).last().click(),
      );
      expect(posted.response).toMatchObject({ success: true, data: { posted: true } });
      await openChecklist();
      await page
        .getByRole("button", { name: t("checklist.refresh"), exact: true })
        .last()
        .click();
      await page
        .getByRole("textbox", { name: t("checklist.accrualEvidence"), exact: true })
        .last()
        .fill(evidence);
      const locked = await capture(periodClose.POST, () =>
        page
          .getByRole("button", { name: t("checklist.lockButton"), exact: true })
          .last()
          .click(),
      );
      expect(locked.response).toMatchObject({ success: true, data: { closed: true } });
      await close("Retry the recorded lock", "success");
      const receipts = await db
        .select()
        .from(accountingPeriodCloseReceipts)
        .where(eq(accountingPeriodCloseReceipts.periodId, period));
      expect(receipts).toHaveLength(1);
      expect(receipts[0]).toMatchObject({
        closedByUserId: actor.user.id,
        accrualEvidence: evidence,
      });

      const postedLines = () =>
        db
          .select({
            entryId: journalEntries.id,
            amount: journalEntryLines.amount,
            type: journalEntryLines.type,
          })
          .from(journalEntries)
          .innerJoin(journalEntryLines, eq(journalEntryLines.journalEntryId, journalEntries.id))
          .where(and(eq(journalEntries.companyId, companyId), eq(journalEntries.periodId, period)));
      const beforeLateAttempt = await postedLines();
      expect(beforeLateAttempt).toHaveLength(2);
      expect(beforeLateAttempt).toEqual(
        expect.arrayContaining([
          { entryId, amount: 125.0134, type: LineType.DEBIT },
          { entryId, amount: 125.0134, type: LineType.CREDIT },
        ]),
      );
      await fixturePost(
        "Refuse late journal in the closed period",
        "chart-of-accounts/journal/create",
        journal,
        409,
      );
      expect(await postedLines()).toEqual(beforeLateAttempt);

      const reverse = (stage: string, reversalDate: string, expected?: number) =>
        fixturePost(
          stage,
          `chart-of-accounts/journal/${entryId}/reverse`,
          { reversalDate },
          expected,
        );
      await reverse("Refuse reversal dated in the closed period", date, 409);
      const responses = await Promise.all([
        reverse("Post reversal in the next period", "2026-11-06"),
        reverse("Retry reversal in the next period", "2026-11-06"),
      ]);
      expect(responses.some((response) => response?.ok)).toBe(true);
      const reversals = await db
        .select()
        .from(journalEntries)
        .where(
          and(eq(journalEntries.companyId, companyId), eq(journalEntries.reversalOfId, entryId)),
        );
      expect(reversals).toHaveLength(1);
      const [reversal] = reversals;
      expect(reversal?.periodId).toBe(nextPeriod);
      expect(reversal?.date.toISOString().slice(0, 10)).toBe("2026-11-06");
      const [original] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, entryId));
      expect(original?.status).toBe(JournalEntryStatus.REVERSED);
      expect(original?.reversedById).toBe(reversal?.id);
      if (reversal) {
        const rows = await db
          .select()
          .from(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, reversal.id));
        expect(rows).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              accountId: revenue,
              type: LineType.DEBIT,
              amount: 125.0134,
            }),
            expect.objectContaining({
              accountId: cash,
              type: LineType.CREDIT,
              amount: 125.0134,
            }),
          ]),
        );
      }
      const [closed] = await db
        .select()
        .from(accountingPeriods)
        .where(eq(accountingPeriods.id, period));
      expect(closed?.status).toBe(PeriodStatus.CLOSED);
      expect(closed?.closedByUserId).toBe(actor.user.id);
      expect(closed?.closedAt).toEqual(receipts[0]?.closedAt);
      await fixtures.open(periodDetails.GET, {
        query: { periodId: period },
        ready: async () => {
          await fixtures.page.getByText("October 2026", { exact: true }).first().waitFor();
        },
      });
      await page.getByText(t("checklist.receipt"), { exact: true }).last().waitFor();
      await page.getByText(t("checklist.actor"), { exact: true }).last().waitFor();
      await page.getByText(evidence, { exact: true }).last().waitFor();
      await saveWorkflowScreenshots(fixtures, "ledger-month-closed");
    },
  );
});
