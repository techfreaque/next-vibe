import { expect, it } from "vitest";

import { InvoiceStatus } from "@/payment/enum";

import { FIELDS } from "../fields";
import { business, companySamples, samplesOf, shortened } from "./app-samples";
import { sumOf } from "./pricing";
import { invoicesFor } from "./settled";

/** One day in each week of a year and a half, in turn another weekday. */
const DAYS = Array.from(
  { length: 78 },
  (ignored, week) => new Date(Date.UTC(2027, 0, 1 + week * 8, 9)),
);

function dayOf(date: Date | string): string {
  return new Date(date).toISOString().slice(0, 10);
}

/** Newest first: a higher number is never older than the one below it. */
function rises(rows: readonly { number: string; date: Date | string }[]): boolean {
  return rows.every(({ number, date }, index) => {
    const next = rows[index + 1];
    return (
      !next ||
      (number.localeCompare(next.number) > 0 && dayOf(date) >= dayOf(next.date))
    );
  });
}

it.each(
  FIELDS.flatMap((field) =>
    (["de-DE", "de-AT", "en-US"] as const).map(
      (locale) => [field, locale] as const,
    ),
  ),
)("the books of %s hold together in %s", (field, locale) => {
  for (const today of DAYS) {
    const own = business(field, locale, today);
    const samples = samplesOf(own);
    const { ledger, place } = own;
    const at = today.toISOString();
    const { invoices } = samples.invoices;
    const { bills } = samples.bills;
    const { lines } = samples.bank;
    const open = invoices.filter(({ status }) => status === InvoiceStatus.OPEN);

    // Every open invoice and bill is owed by, or to, a contact.
    const names = (key: "openBalance" | "payable"): string[] =>
      samples.contacts.partners
        .filter((partner) => partner[key])
        .map(({ name }) => name ?? "")
        .toSorted();
    expect(names("openBalance"), at).toEqual(
      [...new Set(open.map(({ customerName }) => customerName ?? ""))].toSorted(),
    );
    expect(names("payable"), at).toEqual(
      [
        ...new Set(
          bills.flatMap(({ openAmount, supplierName }) =>
            openAmount ? [supplierName ?? ""] : [],
          ),
        ),
      ].toSorted(),
    );

    // What was paid came in or went out through the bank, to the cent.
    const booked = (numbers: readonly (string | null | undefined)[]): number =>
      sumOf(
        lines
          .filter(({ description }) => numbers.includes(description))
          .map(({ amount }) => Number(amount)),
      );
    expect(booked(invoices.map(({ invoiceNumber }) => invoiceNumber)), at).toBe(
      sumOf(invoices.map(({ amountPaid }) => amountPaid)),
    );
    expect(booked(bills.map(({ billNumber }) => billNumber)), at).toBe(
      -sumOf(
        bills.map(({ billTotal, openAmount }) => billTotal - (openAmount ?? 0)),
      ),
    );

    // One transfer waits. Its name and its amount lead to one invoice.
    const waiting = lines.filter(({ isMatched }) => !isMatched);
    expect(waiting, at).toHaveLength(1);
    expect(
      waiting.map((line) => invoicesFor(samples, line)[0]?.reasons),
      at,
    ).toEqual([["amount", "counterparty"]]);

    // The income of the month is what its invoices say, without VAT.
    const inMonth = ledger.sold.filter(
      ({ day }) => day >= ledger.month.from && day <= ledger.month.to,
    );
    expect(samples.reports.totalRevenue, at).toBe(
      sumOf([
        own.books.taxes ?? 0,
        ...inMonth.map(({ sums }) => sums.subtotal),
      ]),
    );
    expect(samples.reports.netProfit, at).toBeGreaterThan(0);
    expect(
      samples.tax.headline.outputVat,
      at,
    ).toBeCloseTo(
      sumOf(inMonth.map(({ sums }) => sums.subtotal)) * place.rate,
      1,
    );

    // The wages in the profit and loss are in the books and paid.
    expect(
      samples.payroll.batches.every(
        ({ status, totalOpen }) => status === "POSTED" && totalOpen === "0.00",
      ),
    ).toBe(true);

    for (const rows of [
      invoices.map((row) => ({
        number: row.invoiceNumber ?? "",
        date: row.invoiceDate,
      })),
      samples.salesOrders.orders.map((row) => ({
        number: row.orderNumber,
        date: row.orderDate,
      })),
      (samples.quotes?.estimates ?? []).map((row) => ({
        number: row.estimateNumber,
        date: row.createdAt,
      })),
      samples.purchasing.result.map((row) => ({
        number: row.poNumber,
        date: row.createdAt,
      })),
      samples.payroll.batches.map((row) => ({
        number: row.batchNumber,
        date: row.payDate,
      })),
    ]) {
      expect(rises(rows), `${at} ${rows[0]?.number ?? ""}`).toBe(true);
    }

    expect(samples.employees.total).toBe(12);
    expect(samples.payroll.batches[0]?.employeeCount).toBe(11);
  }
});

it("counts the whole list where a window shows only its first rows", () => {
  const { employees } = shortened(companySamples("trade", "de-DE"), 3);
  expect(employees.employees).toHaveLength(3);
  expect(employees.total).toBe(12);
});
