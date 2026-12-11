import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import {
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { financeProviderSnapshots } from "../../db";
import { ProviderSources } from "../../enum";
import { supplierEvidenceRecords, supplierProviderBindings } from "../db";
import definitions, { type AutomationOutput } from "./definition";
import { contactPartners } from "@/contacts/db";

describe("Supplier cost automation", () => {
  const e2e = useE2E("finance/supplier-costs");

  e2e.it(
    "previews history without writes and posts reviewed received bills once",
    async (fixtures) => {
      const { companyId, userId } = await prepareAtlasCompany(
        fixtures,
        "Supplier cost automation fixture",
      );
      const vendorId = randomUUID();
      const expenseId = randomUUID();
      const date = "2026-04-04";
      const day = new Date(date);
      const bound = await db
        .select({ provider: supplierProviderBindings.provider })
        .from(supplierProviderBindings);
      const provider = ProviderSources.find(
        (source) => !bound.some((row) => row.provider === source),
      );
      expect(provider).toBeDefined();
      if (!provider) {
        return;
      }

      fixtures.cleanup(async () => {
        await db
          .delete(supplierEvidenceRecords)
          .where(eq(supplierEvidenceRecords.companyId, companyId));
        await db
          .delete(supplierProviderBindings)
          .where(eq(supplierProviderBindings.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
        await db
          .delete(contactPartners)
          .where(eq(contactPartners.id, vendorId));
        await db
          .delete(financeProviderSnapshots)
          .where(
            and(
              eq(financeProviderSnapshots.provider, provider),
              eq(financeProviderSnapshots.bucketAt, day),
            ),
          );
      });
      await db.insert(contactPartners).values({
        isVendor: true,
        id: vendorId,
        companyId,
        name: "Automation fixture supplier",
      });
      await db.insert(supplierProviderBindings).values({
        provider,
        vendorId,
        companyId,
        configuredByUserId: userId,
      });
      await db.insert(financeProviderSnapshots).values({
        provider,
        bucketAt: day,
        capturedAt: day,
        spendUsd: 99,
        spendEvidence: "usage-estimate",
      });
      await db.insert(accountingPeriods).values({
        companyId,
        name: "April",
        startDate: new Date("2026-04-01"),
        endDate: new Date("2026-04-30"),
      });
      await db.insert(accountNodes).values([
        {
          id: expenseId,
          companyId,
          code: "6200",
          name: "Provider costs",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
        {
          companyId,
          code: "2200",
          name: "Accounts payable",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
        },
      ]);
      const source = await postAtlas(fixtures, "finance/supplier-evidence", {
        companyId,
        vendorId,
        operation: "bill",
        externalReference: `FIXTURE-${vendorId}`,
        date,
        grossAmount: "9.50",
        taxAmount: "0",
        currency: "EUR",
        description: "Fixture provider invoice",
        debitAccountId: expenseId,
        dryRun: false,
      });
      expect(source.status).toBe(200);
      const {
        data: {
          result: { id: evidenceId, billId },
        },
      } = z
        .object({
          data: z.object({
            result: z.object({ id: z.uuid(), billId: z.uuid() }),
          }),
        })
        .parse(await source.json());

      const run = async (
        data: z.infer<ReturnType<typeof z.json>>,
      ): Promise<AutomationOutput["summary"]> => {
        const response = await postAtlas(
          fixtures,
          "finance/supplier-evidence/automation",
          data,
        );
        expect(response.status).toBe(200);
        return z
          .object({ data: definitions.POST.responseSchema })
          .parse(await response.json()).data.summary;
      };
      const readJournals = (): Promise<
        (typeof journalEntries.$inferSelect)[]
      > =>
        db
          .select()
          .from(journalEntries)
          .where(eq(journalEntries.companyId, companyId));
      const request = {
        companyId,
        scanMailbox: false,
        reviewedBills: JSON.stringify([
          { billId, evidenceId, reverseCharge: null },
        ]),
      };
      const draft = await run({ ...request, dryRun: false });
      expect(draft.approvals.blocked).toBe(1);
      expect(await readJournals()).toHaveLength(0);

      expect(
        (
          await postAtlas(fixtures, `payment/bill/${billId}/approve`, {
            expectedStatus: BillStatus.DRAFT,
          })
        ).status,
      ).toBe(200);
      const history = await run({
        ...request,
        dryRun: true,
        from: date,
        through: date,
      });
      expect(history).toMatchObject({
        dryRun: true,
        providerBindings: 1,
        monitoringReadings: 1,
        providerDocuments: 1,
        prepaidFunding: 0,
        processorFeeSources: 0,
        mailbox: { status: "disabled" },
        approvals: { eligible: 1, posted: 0, replayed: 0, blocked: 0 },
      });
      expect(await readJournals()).toHaveLength(0);
      const invalid = await postAtlas(
        fixtures,
        "finance/supplier-evidence/automation",
        {
          ...request,
          dryRun: false,
          scanMailbox: true,
          from: date,
          through: date,
        },
      );
      expect(invalid.ok).toBe(false);

      const runs = await Promise.all([
        run({ ...request, dryRun: false, from: date, through: date }),
        run({ ...request, dryRun: false, from: date, through: date }),
      ]);
      expect(runs.map(({ approvals }) => approvals.posted).toSorted()).toEqual([
        0, 1,
      ]);
      expect(
        runs.map(({ approvals }) => approvals.replayed).toSorted(),
      ).toEqual([0, 1]);
      expect(await readJournals()).toMatchObject([
        { sourceId: billId, sourceType: JournalSourceType.AP_BILL },
      ]);
      const [bill] = await db
        .select()
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      expect(bill?.status).toBe(BillStatus.APPROVED);
    },
  );
});
