/**
 * A tax audit of a German company: checks, data with index.xml and the draft
 * of the process documentation. Runs on PostgreSQL through the endpoints.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  createPartner,
  issueInvoice,
} from "@/chart-of-accounts/tests/sales-steps";
import {
  createWorkflowCompany,
  ok,
  todayUtc,
  type WorkflowCompany,
} from "@/erp-workflows/tests/month-fixture";
import { paymentInvoices } from "@/payment/db";

import definition from "./definition";
import exportDefinition from "./export/definition";

const TIMEOUT = 300_000;
const cleanups: (() => Promise<void>)[] = [];
const year = todayUtc().getUTCFullYear();

afterAll(async () => {
  for (const cleanup of cleanups) {
    await cleanup();
  }
}, TIMEOUT);

const overview = (company: WorkflowCompany) =>
  ok(
    "audit overview",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: definition.GET,
      user: company.admin,
      data: { companyId: company.companyId, year },
    }),
  );
const create = (
  company: WorkflowCompany,
  part: "data" | "documentation",
) =>
  sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: exportDefinition.POST,
    user: company.admin,
    data: { companyId: company.companyId, year, part },
  });

describe("tax audit", () => {
  it(
    "finds a missing number and hands over the books of the year",
    async () => {
      const company = await createWorkflowCompany({
        name: `Audit ${crypto.randomUUID().slice(0, 8)}`,
        country: "DE",
        chart: "DE_SKR03",
        cleanups,
      });
      const partnerId = await createPartner(company);
      for (const unitPrice of [100, 200, 300]) {
        await issueInvoice(company, partnerId, [{ unitPrice, taxRate: 0.19 }]);
      }
      const before = await overview(company);
      expect(before.supported).toBe(true);
      expect(
        before.checks.filter(({ fix, count }) => fix && count > 0),
      ).toEqual([]);

      // Somebody changed the number of the last invoice outside the app.
      const numbers = await db
        .select({
          id: paymentInvoices.id,
          sequence: paymentInvoices.invoiceSequenceNumber,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.companyId, company.companyId))
        .orderBy(paymentInvoices.invoiceSequenceNumber);
      const last = numbers.at(-1);
      expect(numbers).toHaveLength(3);
      await db
        .update(paymentInvoices)
        .set({ invoiceSequenceNumber: (last?.sequence ?? 0) + 1 })
        .where(eq(paymentInvoices.id, last?.id ?? ""));
      const after = await overview(company);
      expect(after.checks.find(({ kind }) => kind === "invoiceGaps")).toEqual({
        kind: "invoiceGaps",
        count: 1,
        values: [String(last?.sequence)],
        fix: true,
      });

      const data = await ok("audit data", create(company, "data"));
      const rows = new Map(data.tables.map((table) => [table.name, table.rows]));
      expect(rows.get("Ausgangsrechnungen")).toBe(3);
      // Receivable, revenue and tax of three invoices.
      expect(rows.get("Buchungen")).toBe(9);
      const files = Buffer.from(data.contents, "base64").toString("utf8");
      expect(files).toContain('<!DOCTYPE DataSet SYSTEM "gdpdu-01-09-2004.dtd">');
      expect(files).toContain("119,00");

      const draft = await ok("draft", create(company, "documentation"));
      const text = Buffer.from(draft.contents, "base64").toString("ascii");
      expect(text.startsWith("{\\rtf1")).toBe(true);
      expect(text).toContain("SKR03");
      expect(text).toContain("[Bitte erg\\u228?nzen: ");
    },
    TIMEOUT,
  );

  it(
    "says so where the tax office uses another format",
    async () => {
      const company = await createWorkflowCompany({
        name: `Audit AT ${crypto.randomUUID().slice(0, 8)}`,
        country: "AT",
        cleanups,
      });
      expect((await overview(company)).supported).toBe(false);
      expect((await create(company, "data")).success).toBe(false);
    },
    TIMEOUT,
  );
});
