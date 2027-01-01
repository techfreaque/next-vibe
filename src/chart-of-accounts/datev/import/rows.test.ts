import { describe, expect, it } from "bun:test";

import { accountFunction } from "../accounts";
import { BOOKINGS } from "../columns";
import { readExtf, writeExtf } from "../extf";
import {
  type BookedAccount,
  bookingTax,
  incomingAccount,
  readIncoming,
} from "./rows";

const header = {
  consultantNumber: 29098,
  clientNumber: 55003,
  yearStart: "2026-07-01",
  accountLength: 4,
  chart: "03",
  createdAt: new Date("2027-01-01T10:00:00Z"),
  batch: { from: "2026-07-01", to: "2027-06-30", name: "Abschluss" },
};
const file = (
  ...rows: Record<number, string>[]
): ReturnType<typeof readIncoming> => {
  const read = readExtf(
    writeExtf(
      BOOKINGS,
      header,
      rows.map(
        (row) =>
          new Map(
            Object.entries({
              1: "119,00",
              2: "S",
              7: "4980",
              8: "1200",
              10: "3112",
              ...row,
            }).map(([column, value]) => [Number(column), value]),
          ),
      ),
    ),
  );
  return read && readIncoming(read);
};
const expense: BookedAccount = { personal: false, result: true };
const bank: BookedAccount = { personal: false, result: false };
const person: BookedAccount = { personal: true, result: false };
const skr03 = (account: string, result = true): BookedAccount => ({
  personal: false,
  result,
  automatic: accountFunction("DE_SKR03", account).automatic,
});

describe("rows of an adviser's file", () => {
  it("gives each day the year of the period, also across new year", () => {
    const read = file({ 10: "3112" }, { 10: "102" }, { 10: "3006" });
    expect(read?.rows.map(({ day }) => day)).toEqual([
      "2026-12-31",
      "2027-02-01",
      "2027-06-30",
    ]);
  });

  it("names lines it cannot use", () => {
    const read = file(
      { 1: "1.190,00" },
      { 10: "3102" },
      { 2: "" },
      { 3: "USD" },
      { 3: "USD", 5: "100,00", 6: "EUR" },
    );
    expect(read?.unreadable).toEqual([3, 4, 5]);
    expect(read?.withoutEuro).toEqual([6]);
    expect(read?.rows.map(({ cents }) => cents)).toEqual([10_000]);
  });

  it("tells ledger, customer and supplier accounts apart", () => {
    expect(incomingAccount("85", 4)).toEqual({ kind: "ledger", code: "0085" });
    expect(incomingAccount("10001", 4)).toEqual({ kind: "customer" });
    expect(incomingAccount("70001", 4)).toEqual({ kind: "supplier" });
    expect(incomingAccount("84000", 5)).toEqual({
      kind: "ledger",
      code: "8400",
    });
    expect(incomingAccount("84001", 5)).toEqual({
      kind: "ledger",
      code: "84001",
    });
  });
});

describe("tax of a booking", () => {
  // The keys and sides below are those of DATEV's own sample file.
  it("finds the taxed side for a key", () => {
    expect(
      bookingTax({ cents: 11_900, key: "9" }, bank, expense),
    ).toMatchObject({ base: "contra", side: "purchases", cents: 1900 });
    expect(
      bookingTax({ cents: 119_000, key: "3" }, expense, person),
    ).toMatchObject({ base: "account", side: "sales", cents: 19_000 });
  });

  it("takes the tax out of an automatic account without a key", () => {
    expect(
      bookingTax({ cents: 10_700, key: "" }, skr03("8300"), person),
    ).toMatchObject({ base: "account", rate: 0.07, cents: 700 });
    expect(
      bookingTax({ cents: 3500, key: "20" }, person, skr03("8400")),
    ).toMatchObject({ base: "contra", cents: 559 });
  });

  it("books no tax with key 40, on tax-free and on plain accounts", () => {
    expect(
      bookingTax({ cents: 60_000, key: "40" }, skr03("8400"), skr03("8300")),
    ).toBeNull();
    expect(
      bookingTax({ cents: 100, key: "" }, skr03("8336"), person),
    ).toBeNull();
    expect(bookingTax({ cents: 100, key: "" }, expense, bank)).toBeNull();
  });

  it("adds the tax the company owes itself on top", () => {
    expect(
      bookingTax({ cents: 10_000, key: "" }, skr03("3123"), person),
    ).toMatchObject({ reverseCharge: true, cents: 1900 });
  });

  it("does not guess", () => {
    for (const key of ["501", "6501", "94", "x"]) {
      expect(bookingTax({ cents: 100, key }, expense, person)).toBe("unknown");
    }
    expect(bookingTax({ cents: 100, key: "9" }, bank, bank)).toBe("unknown");
    expect(
      bookingTax({ cents: 100, key: "" }, skr03("8400"), skr03("8300")),
    ).toBe("unknown");
  });
});
