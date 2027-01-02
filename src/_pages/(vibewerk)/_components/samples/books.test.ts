import { describe, expect, it } from "vitest";

import { EstimateStatus, InvoiceStatus } from "@/payment/enum";

import { FIELDS } from "../fields";
import { TEAM } from "../sample-company/jobs";
import { business, companySamples, firstRows, samplesOf } from "./app-samples";
import { companyTexts } from "./company-texts";
import { numberIn } from "./numbers";
import { sumOf } from "./pricing";
import { documentsFor } from "./settled";
import { withThese } from "./steps";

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
          .filter(
            ({ description, isMatched }) =>
              isMatched && numbers.includes(description),
          )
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

    // What waits at the bank leads to one paper, by its name and its amount.
    const waiting = lines.filter(({ isMatched }) => !isMatched);
    expect(waiting, at).toHaveLength(own.books.cablePaid ? 2 : 1);
    for (const line of waiting) {
      expect(documentsFor(samples, line)[0]?.reasons, at).toEqual([
        "amount",
        "counterparty",
      ]);
    }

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
      samples.tax.headline?.outputVat,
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

    // No two invoices say the same, except for the same contract each month. A
    // town has fixed fees: one day in the hall costs everybody the same.
    const care = own.t("names.lindner");
    const amounts = invoices
      .filter(({ customerName }) => customerName !== care)
      .map(({ amount }) => amount);
    if (!own.books.taxes) {
      expect(amounts.length, at).toBe(new Set(amounts).size);
    }

    // A customer decides while the quote still stands, and not one person alone
    // looks after all of them.
    const { opportunities } = samples.crm;
    for (const { estimateId, expectedCloseDate } of opportunities) {
      const quote = samples.quotes?.estimates.find(({ id }) => id === estimateId);
      if (quote?.validUntil) {
        expect(dayOf(expectedCloseDate ?? "") <= dayOf(quote.validUntil), at).toBe(
          true,
        );
      }
    }
    expect(new Set(opportunities.map(({ ownerName }) => ownerName)).size).toBe(3);

    expect(samples.employees.total).toBe(TEAM[field]);
    expect(samples.payroll.batches[0]?.employeeCount).toBe(
      TEAM[field] - (own.books.taxes ? 0 : 1),
    );
    // Who has something to do works there.
    const staff = samples.employees.employees.map(({ id }) => id);
    for (const { assigneeEmployeeId } of samples.projects.tasks) {
      expect(staff).toContain(assigneeEmployeeId ?? "");
    }
  }
});

it.each(
  FIELDS.flatMap((field) =>
    (["de-DE", "de-AT", "en-US", "en-GLOBAL", "pl-PL", "fr-FR", "sk-SK", "pt-BR", "hi-IN", "id-ID"] as const).map(
      (locale) => [field, locale] as const,
    ),
  ),
)("the tax on the papers of %s is the tax on their sum in %s", (field, locale) => {
  const own = business(field, locale);
  const { place, ledger } = own;
  for (const { sums, number } of [...ledger.sold, ...ledger.bought]) {
    expect(sums.taxAmount, String(number)).toBe(
      Math.round(sums.subtotal * place.rate * 100) / 100,
    );
    expect(sumOf(sums.lines.map(({ gross }) => gross)), String(number)).toBe(
      sums.total,
    );
    expect(
      sumOf(sums.lines.map(({ taxAmount }) => taxAmount)),
      String(number),
    ).toBe(sums.taxAmount);
  }
  if (locale === "en-US") {
    expect(place.rate).toBe(0);
  }
  // An agreed price follows the tax of the country.
  const second = samplesOf(own).quotes?.estimates.find(
    ({ estimateNumber }) => numberIn(own, "quote", estimateNumber) === 330,
  );
  const net = (second?.total ?? 0) / (1 + place.rate);
  expect(net).toBeCloseTo(own.books.requests.second / 1.19, -1.1);
});

/** Every country whose towns and phone numbers the samples know. */
const PLACES = [
  "de-DE",
  "de-AT",
  "en-US",
  "en-GLOBAL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "pl-PL",
  "sk-SK",
  "pt-BR",
  "hi-IN",
  "id-ID",
] as const;
const COMMON = ["de-DE", "en-GLOBAL", "hi-IN"] as const;

describe("the four companies", () => {
  it.each(PLACES)("share no customer and no number in %s", (locale) => {
    const all = FIELDS.map((field) => companySamples(field, locale));
    const seen = (of: (samples: (typeof all)[number]) => unknown[]): void => {
      const values = all.flatMap((samples) => [...new Set(of(samples))]);
      expect(values).toHaveLength(new Set(values).size);
    };
    seen(({ contacts: { partners } }) =>
      partners.filter(({ isCustomer }) => isCustomer).map(({ name }) => name),
    );
    seen(({ contacts: { partners } }) =>
      partners.filter(({ isCustomer }) => isCustomer).map(({ email }) => email),
    );
    seen(({ employees: { employees } }) => employees.map(({ name }) => name));
    seen(({ invoices: { invoices } }) =>
      invoices.map(({ invoiceNumber }) => invoiceNumber),
    );
    seen(({ salesOrders: { orders } }) =>
      orders.map(({ orderNumber }) => orderNumber),
    );
    seen(({ quotes }) =>
      (quotes?.estimates ?? []).map(({ estimateNumber }) => estimateNumber),
    );
    seen(({ purchasing: { result } }) => result.map(({ poNumber }) => poNumber));
    seen(({ bills: { bills } }) =>
      bills
        .filter(({ supplierName }) =>
          (["kabel", "licht", "kraemer"] as const).some(
            (key) => supplierName === companyTexts("trade", locale)(`names.${key}`),
          ),
        )
        .map(({ billNumber }) => billNumber),
    );
  });

  it("have another team, stock and pace each", () => {
    const all = FIELDS.map((field) => companySamples(field, "de-DE"));
    const different = (values: readonly string[]): void =>
      expect(new Set(values).size).toBe(FIELDS.length);
    different(all.map(({ employees }) => String(employees.total)));
    different(all.map(({ payroll }) => payroll.batches[0]?.totalGross ?? ""));
    for (const index of [0, 1, 2, 3, 4]) {
      different(
        all.map(({ inventory: { stockLevels } }) => {
          const level = stockLevels[index];
          return `${level?.quantityOnHand} ${level?.quantityReserved} ${level?.reorderPoint}`;
        }),
      );
    }
    different(
      all.map(({ quotes, salesOrders: { orders } }) => {
        const quote = quotes?.estimates.find(
          ({ status }) => status === EstimateStatus.ACCEPTED,
        );
        return `${dayOf(quote?.createdAt ?? "")} ${dayOf(orders[0]?.orderDate ?? "")}`;
      }),
    );
  });

  it.each(PLACES)("have the code of each town in %s", (locale) => {
    const codes = new Map<string, string>();
    const numbers = FIELDS.flatMap((field) =>
      companySamples(field, locale).contacts.partners.map(
        ({ city, phone, isCustomer, name }) => ({
          city: city ?? "",
          phone: phone ?? "",
          who: isCustomer ? `${field} ${name ?? ""}` : (name ?? ""),
        }),
      ),
    );
    for (const { city, phone } of numbers) {
      const code = phone.split(" ")[1] ?? "";
      expect(codes.get(city) ?? code, city).toBe(code);
      codes.set(city, code);
    }
    // London is the code of nobody here, and Germans have no British number.
    expect(numbers.every(({ phone }) => !phone.startsWith("+44 20"))).toBe(true);
    if (locale === "de-DE") {
      expect(Object.fromEntries(codes)).toMatchObject({
        Hamburg: "40",
        Köln: "221",
        München: "89",
        Frankfurt: "69",
      });
    }
  });

  it.each(COMMON)("send nobody to a closed school in %s", (locale) => {
    const closed: readonly (readonly [string, string])[] = [
      // Christmas, carnival, Easter, Whitsun, summer and autumn in Bavaria.
      ["2026-12-24", "2027-01-08"],
      ["2027-02-08", "2027-02-12"],
      ["2027-03-22", "2027-04-02"],
      ["2027-05-18", "2027-05-28"],
      ["2027-08-02", "2027-09-13"],
      ["2027-11-02", "2027-11-05"],
    ];
    for (let day = 0; day < 365; day += 1) {
      const t = companyTexts("trade", locale);
      const { requests = [] } =
        companySamples("trade", locale, new Date(Date.UTC(2027, 0, 1 + day, 9)))
          .timeOff ?? {};
      for (const { typeName, startDate, endDate } of requests) {
        if (typeName === t("timeOff.school")) {
          expect(
            closed.filter(([from, to]) => startDate <= to && endDate >= from),
            startDate,
          ).toEqual([]);
        }
      }
    }
  });

  it("the lamp of the town comes before somebody has to put it up", () => {
    for (const today of DAYS) {
      const samples = companySamples("townHall", "de-DE", today);
      const t = companyTexts("townHall", "de-DE");
      const order = samples.purchasing.result.find(
        ({ vendorName }) => vendorName === t("names.licht"),
      );
      const task = samples.projects.tasks.find(
        ({ title }) => title === t("tasks.cabinet"),
      );
      const bill = samples.bills.bills.find(
        ({ supplierName }) => supplierName === t("names.licht"),
      );
      expect(
        dayOf(order?.expectedDeliveryDate ?? "") < (task?.dueDate ?? ""),
        today.toISOString(),
      ).toBe(true);
      expect(bill?.billTotal).toBe(order?.total);
    }
  });
});

it("books the telephone on the account of the telephone", () => {
  const { reports } = companySamples("trade", "de-DE");
  expect(reports.expenses.find(({ name }) => name.includes("Telefon"))?.code).toBe(
    "4920",
  );
});

it.each(FIELDS)("%s: nobody needs longer for a job than it is big", (field) => {
  const { tasks } = companySamples(field, "de-DE").projects;
  for (const { title, plannedHours, loggedHours } of tasks) {
    expect(loggedHours, title).toBeLessThanOrEqual(plannedHours ?? 0);
  }
});

it("keeps the records a text names and counts pages as long as the window", () => {
  const all = companySamples("trade", "de-DE");
  const { invoices } = all.invoices;
  const named = withThese(invoices, 3, ({ isOverdue }) => isOverdue);
  const { invoices: shown, quotes, employees } = firstRows(
    { ...all, invoices: { ...all.invoices, invoices: named } },
    3,
  );
  expect(shown.invoices).toEqual([
    ...invoices.slice(0, 2),
    ...invoices.filter(({ isOverdue }) => isOverdue),
  ]);
  expect(shown).toMatchObject({
    total: all.invoices.total,
    pageSizeApplied: 3,
    pageCount: Math.ceil(all.invoices.total / 3),
  });
  expect(quotes?.pageCount).toBe(Math.ceil((all.quotes?.total ?? 0) / 3));
  // The line below counts the whole list, not what the window shows of it.
  expect(employees.employees).toHaveLength(3);
  expect(employees.total).toBe(12);
});
