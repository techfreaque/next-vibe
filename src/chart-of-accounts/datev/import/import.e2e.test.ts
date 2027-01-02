/** An adviser's booking file enters the books once, with net and tax apart. */

import "server-only";

import { afterAll, expect, it } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  createWorkflowCompany,
  isoDay,
  ok,
  todayUtc,
  type WorkflowCompany,
} from "@/erp-workflows/tests/month-fixture";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import { LineType } from "../../enum";
import vatReturnDefinition from "@/tax/vat-return/definition";

import { BOOKINGS } from "../columns";
import { type ExtfHeader, writeExtf } from "../extf";
import importDefinition from "./definition";

const TIMEOUT = 300_000;
const cleanups: (() => Promise<void>)[] = [];
afterAll(async () => {
  for (const cleanup of cleanups) {
    await cleanup();
  }
}, TIMEOUT);

const today = isoDay(todayUtc());
const ddmm = `${today.slice(8)}${today.slice(5, 7)}`;
const header: ExtfHeader = {
  consultantNumber: 29098,
  clientNumber: 55003,
  yearStart: `${today.slice(0, 4)}-01-01`,
  accountLength: 4,
  chart: "03",
  createdAt: todayUtc(),
  batch: { from: today, to: today, name: "Abschluss" },
};
const bookingFile = (
  rows: Record<number, string>[],
  changed: Partial<ExtfHeader> = {},
): string =>
  Buffer.from(
    writeExtf(
      BOOKINGS,
      { ...header, ...changed },
      rows.map(
        (row) =>
          new Map(
            Object.entries({ 10: ddmm, ...row }).map(([column, value]) => [
              Number(column),
              value,
            ]),
          ),
      ),
    ),
  ).toString("base64");

const importFile = (
  company: WorkflowCompany,
  file: string,
  enter: boolean,
): ReturnType<
  typeof sendTestRequest<typeof importDefinition.POST>
> =>
  sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: importDefinition.POST,
    user: company.admin,
    data: {
      companyId: company.companyId,
      filename: "EXTF_Buchungsstapel.csv",
      file,
      enter,
    },
  });

it(
  "shows the bookings, enters them once and says why a file cannot go in",
  async () => {
    const company = await createWorkflowCompany({
      name: `Adviser file ${crypto.randomUUID().slice(0, 8)}`,
      country: "DE",
      chart: "DE_SKR03",
      cleanups,
    });
    const good = bookingFile([
      // Depreciation, stationery with 19 % in, a service from the EU
      { 1: "531,16", 2: "S", 7: "4832", 8: "320", 14: "Abschreibung Kfz" },
      { 1: "26,87", 2: "H", 7: "1000", 8: "4930", 9: "9", 14: "Büro" },
      { 1: "100,00", 2: "S", 7: "3123", 8: "70001", 14: "Software EU" },
    ]);
    const checked = await ok(
      "check file",
      importFile(company, good, false),
    );
    expect(checked.issues).toEqual([]);
    expect(checked.entered).toBe(false);
    expect(checked.rows.map(({ tax }) => tax)).toEqual([0, 4.29, 19]);
    expect(
      await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, company.companyId)),
    ).toEqual([]);

    const entered = await ok("enter file", importFile(company, good, true));
    expect(entered).toMatchObject({ entered: true, bookingCount: 3 });
    const lines = await db
      .select({
        entry: journalEntries.entryNumber,
        code: accountNodes.code,
        type: journalEntryLines.type,
        amount: journalEntryLines.amount,
      })
      .from(journalEntries)
      .innerJoin(
        journalEntryLines,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(eq(journalEntries.companyId, company.companyId))
      .orderBy(asc(journalEntries.entryNumber), asc(journalEntryLines.sortOrder));
    expect(
      lines.map(
        ({ code, type, amount }) =>
          `${type === LineType.DEBIT ? "S" : "H"} ${code} ${amount}`,
      ),
    ).toEqual([
      "S 4832 531.16",
      "H 0320 531.16",
      "H 1000 26.87",
      "S 4930 22.58",
      "S 1576 4.29",
      "S 3123 100",
      "H 1600 100",
      "S 1577 19",
      "H 1787 19",
    ]);

    // The return adds up invoices: it names the two bookings with tax.
    const vatReturn = await ok(
      "VAT return",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: vatReturnDefinition.GET,
        user: company.admin,
        data: { companyId: company.companyId, period: today.slice(0, 7) },
      }),
    );
    expect(vatReturn.warnings).toContainEqual({
      code: "warnings.taxWithoutDocument",
      count: 2,
    });

    const again = await ok("check again", importFile(company, good, false));
    expect(again.issues.map(({ kind }) => kind)).toEqual(["issueImported"]);
    expect((await importFile(company, good, true)).success).toBe(false);

    const wrong = await ok(
      "check wrong file",
      importFile(
        company,
        bookingFile(
          [
            { 1: "1.0", 2: "S", 7: "4930", 8: "1200" },
            { 1: "10,00", 2: "S", 7: "4999", 8: "1200" },
            { 1: "10,00", 2: "S", 7: "4930", 8: "70001", 9: "501" },
          ],
          { chart: "04" },
        ),
        false,
      ),
    );
    expect(wrong.issues.map(({ kind, values }) => [kind, ...values])).toEqual([
      ["issueChart", "SKR04"],
      ["issueUnreadable", "3"],
      ["issueAccounts", "4999"],
      ["issueKeys", "5 (501)"],
    ]);
    expect(
      (await importFile(company, Buffer.from("a;b\n1;2").toString("base64"), false))
        .success,
    ).toBe(false);
  },
  TIMEOUT,
);
