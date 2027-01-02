import { describe, expect, it } from "vitest";

import type { NestedValue } from "next-vibe/core/i18n/core/shared-translation-utils";

import { InvoiceStatus } from "@/payment/enum";

import { FIELDS } from "../fields";
import { companySamples } from "./app-samples";
import { sampleCalendar } from "./calendar";
import { translations as de } from "./i18n/de";
import { translations as en } from "./i18n/en";

/** Every day of three years, so that weekends, month ends and a leap day are in. */
const DAYS = Array.from(
  { length: 3 * 366 },
  (ignored, index) => new Date(Date.UTC(2027, 0, 1 + index, 9)),
);

describe("the sample data", () => {
  it.each(FIELDS)("of %s fits every day it is looked at", (field) => {
    const wrong = DAYS.flatMap((today) => {
      const samples = companySamples(field, "de-DE", today);
      const { daysUntil } = sampleCalendar(today);
      const until = (date: Date | string | null | undefined): number =>
        daysUntil((date ? new Date(date) : today).toISOString().slice(0, 10));
      const past = [
        ...samples.invoices.invoices.map(({ invoiceDate }) => invoiceDate),
        ...samples.bills.bills.map(({ billDate }) => billDate),
        ...samples.bank.lines.map(({ bookedDate }) => bookedDate),
        ...samples.salesOrders.orders.map(({ orderDate }) => orderDate),
        ...samples.purchasing.result.map(({ createdAt }) => createdAt),
        ...samples.expenses.reports.map(
          ({ firstExpenseDate }) => firstExpenseDate,
        ),
        ...samples.documents.attachments.map(({ createdAt }) => createdAt),
        ...samples.notifications.notifications.map(
          ({ createdAt }) => createdAt,
        ),
        ...(samples.timesheets?.entries.map(({ entryDate }) => entryDate) ?? []),
        ...samples.employees.employees.map(({ startDate }) => startDate),
        samples.reports.toResponse,
        samples.tax.periodTo,
      ];
      const ahead = [
        ...samples.bills.bills.flatMap(({ openAmount, dueDate }) =>
          (openAmount ?? 0) > 0 ? [dueDate] : [],
        ),
        ...samples.crm.opportunities.map(
          ({ nextActivityDate }) => nextActivityDate,
        ),
        ...samples.projects.tasks.flatMap(({ overdue, dueDate }) =>
          overdue ? [] : [dueDate],
        ),
        ...(samples.timeOff?.requests.map(({ startDate }) => startDate) ?? []),
        ...(samples.replenishment?.rows.map(({ expectedDate }) => expectedDate) ??
          []),
        ...samples.contracts.contracts.map(
          ({ noticeDeadline }) => noticeDeadline,
        ),
      ];
      const late = samples.invoices.invoices.filter(
        ({ status, dueDate }) =>
          status === InvoiceStatus.OPEN && until(dueDate) < 0,
      );
      const forgotten = samples.projects.tasks.filter(({ overdue }) => overdue);
      return past.every((date) => until(date) < 0) &&
        forgotten.length === 1 &&
        until(forgotten[0]?.dueDate) < 0 &&
        ahead.every((date) => until(date) > 0) &&
        late.length === 1 &&
        late[0]?.isOverdue === true
        ? []
        : [today.toISOString()];
    });
    expect(wrong).toEqual([]);
  });

  it("has nothing on a weekend or on New Year that an office does on a working day", () => {
    const weekend = DAYS.flatMap((today) => {
      const { day } = sampleCalendar(today);
      return [-3, -1, 1, 3].map((offset) => new Date(day(offset)));
    }).filter(
      (date) =>
        [0, 6].includes(date.getUTCDay()) ||
        date.toISOString().slice(5, 10) === "01-01",
    );
    expect(weekend).toEqual([]);
  });

  it("names only what the shared texts have too", () => {
    const paths = (value: NestedValue, path: string[] = []): string[] =>
      typeof value === "object" && !Array.isArray(value)
        ? Object.entries(value).flatMap(([key, child]) =>
            paths(child, [...path, key]),
          )
        : [path.join(".")];
    for (const { companies, ...shared } of [de, en]) {
      const known = new Set(paths(shared));
      const unknown = Object.values(companies).flatMap((texts) =>
        paths(texts).filter(
          (path) => !known.has(path) && !path.startsWith("areas."),
        ),
      );
      expect(unknown).toEqual([]);
    }
  });
});
