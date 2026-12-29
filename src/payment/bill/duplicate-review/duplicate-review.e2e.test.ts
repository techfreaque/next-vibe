import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import type { Response as PlaywrightResponse } from "playwright";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers, companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { scopedTranslation as contactCopy } from "@/contacts/i18n";
import { scopedTranslation as financeCopy } from "@/finance/i18n";
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";
import { SupplierEvidenceRepository } from "@/finance/supplier-evidence/repository";

import { paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import { scopedTranslation as approvalCopy } from "../[billId]/approve/i18n";
import detail from "../[billId]/get/definition";
import { scopedTranslation as detailCopy } from "../[billId]/get/i18n";
import { scopedTranslation as createCopy } from "../create/i18n";
import list from "../list/definition";
import { scopedTranslation as listCopy } from "../list/i18n";
import { contactPartners } from "@/contacts/db";

const supplier = "E2E Cedar Supply";
const manualReference = "DUP-90421";
const otherReference = "DUP - 90421";
const expenseName = "E2E supplies expense";
const taxName = "E2E recoverable VAT";
const payableName = "E2E supplier payable";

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

describe("E2E: accountant reviews cross-source supplier bill duplicates", () => {
  const e2e = useE2E("payment/bill/duplicate-review");

  e2e.it(
    "books a manual bill, sees the supplier-evidence match and cannot post it twice",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "ap-accountant");
      const viewer = await createCustomer(fixtures, "ap-viewer");
      if (!accountant || !viewer) {
        return;
      }
      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E foreign company",
        viewer,
      );
      const foreignDraft = await postAtlas(fixtures, "payment/bill/create", {
        companyId: foreign.companyId,
        supplierName: supplier,
        billNumber: manualReference,
        currency: "EUR",
      });
      expect(foreignDraft.status).toBe(200);
      const foreignBillId = z
        .object({ data: z.object({ id: z.uuid() }) })
        .parse(await foreignDraft.json()).data.id;
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E duplicate review company",
        accountant,
      );
      fixtures.cleanup(async () => {
        await db
          .delete(supplierEvidenceRecords)
          .where(eq(supplierEvidenceRecords.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
        await db
          .delete(contactPartners)
          .where(eq(contactPartners.companyId, companyId));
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
      await db
        .update(companies)
        .set({ country: "SK" })
        .where(eq(companies.id, companyId));

      const expenseId = crypto.randomUUID();
      const taxId = crypto.randomUUID();
      const payableId = crypto.randomUUID();
      const vendorId = crypto.randomUUID();
      await db.insert(accountNodes).values([
        {
          id: expenseId,
          companyId,
          code: "5000",
          name: expenseName,
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
        {
          id: taxId,
          companyId,
          code: "1300",
          name: taxName,
          type: AccountType.ASSET,
          subtype: AccountSubtype.VAT_RECEIVABLE,
        },
        {
          id: payableId,
          companyId,
          code: "3100",
          name: payableName,
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
        },
      ]);
      await db
        .insert(contactPartners)
        .values({ isVendor: true, id: vendorId, companyId, name: supplier });
      const date = new Date();
      await db.insert(accountingPeriods).values({
        companyId,
        name: "Synthetic current window",
        startDate: new Date(date.getTime() - 86_400_000),
        endDate: new Date(date.getTime() + 86_400_000),
      });

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t: tList } = listCopy.scopedT(E2E_LOCALE);
      const { t: tDetail } = detailCopy.scopedT(E2E_LOCALE);
      const { t: tApproval } = approvalCopy.scopedT(E2E_LOCALE);
      const { t: tCreate } = createCopy.scopedT(E2E_LOCALE);
      const { t: tContact } = contactCopy.scopedT(E2E_LOCALE);
      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });
      const button = (label: string) =>
        page.getByRole("button", { name: label, exact: true });
      const createManual = async (): Promise<string> => {
        if (process.env["BILL_DUPLICATE_HTTP_ONLY"] === "1") {
          const response = await postAtlas(fixtures, "payment/bill/create", {
            companyId,
            supplierName: supplier,
            billNumber: manualReference,
            currency: "EUR",
            lineItems: [
              {
                description: "Synthetic maintenance materials",
                quantity: 1,
                unitPrice: 100,
                taxRate: 0.23,
              },
            ],
          });
          expect(response.status).toBe(200);
          return z
            .object({ data: z.object({ id: z.uuid() }) })
            .parse(await response.json()).data.id;
        }

        await fixtures.open(list.GET, {
          query: { companyId },
          ready: () => button(tList("widget.newBill")).waitFor(),
        });
        await button(tList("widget.newBill")).click();
        await button(tContact("widget.pickSupplier")).click();
        await page.getByRole("option", { name: supplier }).click();
        await page
          .locator('[data-field="billNumber"] input')
          .fill(manualReference);
        await page
          .getByLabel(tCreate("post.widget.item"), { exact: true })
          .fill("Synthetic maintenance materials");
        await page
          .getByLabel(tCreate("post.widget.unitPrice"), { exact: true })
          .fill("100");
        const vat = page.getByLabel(tCreate("post.widget.taxRate"), {
          exact: true,
        });
        if ((await vat.getAttribute("role")) === "combobox") {
          await vat.click();
          await page
            .getByRole("option", { name: tCreate("post.widget.manualTaxRate") })
            .click();
        }
        await page.locator("input").and(vat).fill("23");
        let createdId: string | undefined;
        const captureCreated = (response: PlaywrightResponse): void => {
          if (
            response.request().method() === "POST" &&
            new URL(response.url()).pathname.endsWith("/payment/bill/create")
          ) {
            void response
              .text()
              .then((text) => {
                const parsed = z
                  .object({ data: z.object({ id: z.uuid() }) })
                  .safeParse(JSON.parse(text));
                if (parsed.success) {
                  createdId = parsed.data.data.id;
                }
              })
              .catch(() => {});
          }
        };
        page.on("response", captureCreated);
        const created = page.waitForResponse(
          (response) =>
            response.request().method() === "POST" &&
            new URL(response.url()).pathname.endsWith("/payment/bill/create"),
        );
        await button(tCreate("post.widget.submit")).click();
        const createdResponse = await created;
        expect(createdResponse.ok()).toBe(true);
        if (!createdId) {
          const text = await createdResponse.text().catch(() => "");
          if (text) {
            const parsed = z
              .object({ data: z.object({ id: z.uuid() }) })
              .safeParse(JSON.parse(text));
            if (parsed.success) {
              createdId = parsed.data.data.id;
            }
          }
        }
        page.off("response", captureCreated);
        if (createdId) {
          return createdId;
        }
        await page.waitForURL(/[?&]arg\.billId=/u, { timeout: 15_000 });
        const fromUrl = new URL(page.url()).searchParams.get("arg.billId");
        return z.uuid().parse(fromUrl);
      };
      const billId = await createManual();

      const record = await SupplierEvidenceRepository.record(
        {
          companyId,
          vendorId,
          operation: "bill",
          externalReference: otherReference,
          currency: "EUR",
          grossAmount: "123.00",
          taxAmount: "23.00",
          date: date.toISOString().slice(0, 10),
          description: "Synthetic supplier intake",
          debitAccountId: expenseId,
          dryRun: false,
        },
        accountant.id,
        financeCopy.scopedT(E2E_LOCALE).t,
        createEndpointLogger(false, E2E_LOCALE),
      );
      expect(record.success).toBe(true);
      const secondId = record.success ? record.data.result.billId : undefined;
      expect(secondId).toBeTruthy();
      if (!secondId) {
        return;
      }

      const changeBillStatus = async (
        id: string,
        action: string,
        confirm: string,
      ): Promise<number> => {
        await button(action).click();
        const response = page.waitForResponse(
          (event) =>
            event.request().method() === "POST" &&
            new URL(event.url()).pathname.endsWith(
              `/payment/bill/${id}/approve`,
            ),
        );
        await page
          .getByRole("dialog")
          .last()
          .getByRole("button", { name: confirm, exact: true })
          .click();
        return (await response).status();
      };

      const report = (
        scope: string,
        auth: Record<string, string>,
      ): Promise<Response> =>
        getAtlasFixture(
          `${api}/payment/bill/list`,
          { companyId: scope, duplicateReview: "true" },
          auth,
        );

      if (process.env["BILL_DUPLICATE_HTTP_ONLY"] === "1") {
        const advance = (
          id: string,
          expectedStatus: typeof BillStatus.DRAFT | typeof BillStatus.RECEIVED,
        ): Promise<Response> =>
          postAtlas(fixtures, `payment/bill/${id}/approve`, { expectedStatus });
        const before = await getAtlasFixture(
          `${api}/payment/bill/${billId}/get`,
          {},
          headers,
        );
        expect(before.status).toBe(200);
        const detailSchema = z.object({ data: detail.GET.responseSchema });
        const { duplicateCandidates } = detailSchema.parse(
          await before.json(),
        ).data;
        expect(duplicateCandidates).toMatchObject([
          {
            exact: true,
            second: { id: secondId, source: "supplierEvidence" },
            evidence: { reference: true },
          },
        ]);
        expect((await advance(billId, BillStatus.DRAFT)).status).toBe(200);
        expect((await advance(billId, BillStatus.DRAFT)).status).toBe(409);
        expect((await advance(billId, BillStatus.RECEIVED)).status).toBe(200);
        const review = await report(companyId, headers);
        expect(review.status).toBe(200);
        const reportSchema = z.object({ data: list.GET.responseSchema });
        const pairs = reportSchema.parse(await review.json()).data
          .duplicateReport?.pairs;
        expect(pairs).toHaveLength(1);
        expect([pairs?.[0]?.first.id, pairs?.[0]?.second.id]).toEqual(
          expect.arrayContaining([billId, secondId]),
        );
        expect((await advance(secondId, BillStatus.DRAFT)).status).toBe(200);
        expect((await advance(secondId, BillStatus.RECEIVED)).status).toBe(409);
        expect((await advance(foreignBillId, BillStatus.DRAFT)).status).toBe(
          403,
        );
      } else {
        await fixtures.open(detail.GET, {
          query: { billId },
          ready: () => button(tDetail("widget.approveBill")).waitFor(),
        });
        await page
          .getByText(tList("duplicates.sameReference"), { exact: true })
          .waitFor();
        await button(otherReference).waitFor();
        expect(
          await changeBillStatus(
            billId,
            tDetail("widget.approveBill"),
            tApproval("post.widget.submit"),
          ),
        ).toBe(200);
        await button(tDetail("widget.approveBill")).waitFor({
          state: "hidden",
        });
        await page
          .getByText(tDetail("widget.approvalJournal"), { exact: true })
          .waitFor();

        await fixtures.open(list.GET, {
          query: { companyId },
          ready: () =>
            page
              .locator("[data-control-panel-page-actions]")
              .filter({ visible: true })
              .first()
              .waitFor(),
        });
        await page
          .locator("[data-control-panel-page-actions]")
          .filter({ visible: true })
          .first()
          .click();
        await page
          .getByRole("menuitem", {
            name: tList("duplicates.report"),
            exact: true,
          })
          .click();
        await page
          .getByText(tList("duplicates.matches"), { exact: true })
          .waitFor();
        await page
          .getByText(tList("duplicates.sameReference"), { exact: true })
          .waitFor();
        await button(manualReference).waitFor();
        await button(otherReference).click();
        expect(
          await changeBillStatus(
            secondId,
            tDetail("widget.approveBill"),
            tApproval("post.widget.submit"),
          ),
        ).toBe(409);
        await page
          .getByText(tList("duplicates.postedConflict"), { exact: true })
          .waitFor();
      }

      const lines = await db
        .select({
          accountId: journalEntryLines.accountId,
          amount: journalEntryLines.amount,
          type: journalEntryLines.type,
        })
        .from(journalEntries)
        .innerJoin(
          journalEntryLines,
          eq(journalEntryLines.journalEntryId, journalEntries.id),
        )
        .where(
          and(
            eq(journalEntries.companyId, companyId),
            eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
          ),
        );
      expect(lines).toHaveLength(3);
      expect(lines).toEqual(
        expect.arrayContaining([
          { accountId: expenseId, amount: 100, type: LineType.DEBIT },
          { accountId: taxId, amount: 23, type: LineType.DEBIT },
          { accountId: payableId, amount: 123, type: LineType.CREDIT },
        ]),
      );
      expect(
        lines.reduce(
          (balance, line) =>
            balance +
            (line.type === LineType.DEBIT ? line.amount : -line.amount),
          0,
        ),
      ).toBe(0);
      const [blocked] = await db
        .select({
          status: paymentBills.status,
          journalEntryId: paymentBills.journalEntryId,
        })
        .from(paymentBills)
        .where(eq(paymentBills.id, secondId));
      expect(blocked).toEqual({
        // Over HTTP it was marked received first; the refused one-step
        // approval leaves the draft untouched.
        status:
          process.env["BILL_DUPLICATE_HTTP_ONLY"] === "1"
            ? BillStatus.RECEIVED
            : BillStatus.DRAFT,
        journalEntryId: null,
      });

      const resubmit = await postAtlas(fixtures, "payment/bill/create", {
        companyId,
        supplierName: supplier.toLowerCase(),
        billNumber: " dup - 90421 ",
        currency: "EUR",
        lineItems: [
          {
            description: "Synthetic maintenance materials",
            quantity: 1,
            unitPrice: 100,
            taxRate: 0.23,
          },
        ],
      });
      expect(resubmit.status).toBe(409);
      expect((await report(foreign.companyId, headers)).status).toBe(403);
      expect(
        (
          await getAtlasFixture(
            `${api}/payment/bill/${foreignBillId}/get`,
            {},
            headers,
          )
        ).status,
      ).toBe(403);
      const viewerHeaders = await authAtlas(fixtures, viewer);
      expect((await report(companyId, viewerHeaders)).status).toBe(403);
      const readOnly = await getAtlasFixture(
        `${api}/payment/bill/${billId}/get`,
        {},
        viewerHeaders,
      );
      expect(readOnly.status).toBe(200);
      expect(
        z
          .object({
            data: z.object({
              canManage: z.boolean(),
              duplicateCandidates: z.json().optional(),
            }),
          })
          .parse(await readOnly.json()).data,
      ).toEqual({ canManage: false });
      expect(
        (
          await postAtlas(fixtures, `payment/bill/${secondId}/approve`, {
            expectedStatus: BillStatus.RECEIVED,
          })
        ).status,
      ).toBe(403);
      expect(
        (
          await postAtlas(fixtures, "payment/bill/create", {
            companyId,
            supplierName: supplier,
            currency: "EUR",
          })
        ).status,
      ).toBe(403);
    },
  );
});
