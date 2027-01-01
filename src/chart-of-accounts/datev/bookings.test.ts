import { describe, expect, test } from "bun:test";

import { DATEV_AUTOMATIC } from "../templates/datev";
import { type EntryBookings, entryBookings, type LedgerLine } from "./bookings";

const auto = (account: string, cents: number): LedgerLine => ({
  account,
  cents,
  automatic: DATEV_AUTOMATIC.DE_SKR03.get(account),
});
const plain = (account: string, cents: number): LedgerLine => ({
  account,
  cents,
});
const person = (account: string, cents: number): LedgerLine => ({
  account,
  cents,
  personal: true,
});
const out = (account: string, cents: number, rate?: number): LedgerLine => ({
  account,
  cents,
  tax: { side: "sales", rate },
});
const input = (account: string, cents: number, rate?: number): LedgerLine => ({
  account,
  cents,
  tax: { side: "purchases", rate },
});
const short = ({ rows }: EntryBookings): string[] =>
  rows.map(
    ({ cents, side, account, contra, key }) =>
      `${cents} ${side} ${account} ${contra}${key && ` key ${key}`}`,
  );

describe("bookings from a journal entry", () => {
  test("a sale with two rates becomes two gross rows on automatic accounts", () => {
    const entry = entryBookings([
      person("10001", 288_810),
      auto("8400", -240_000),
      auto("8300", -3000),
      out("1776", -45_600, 0.19),
      out("1771", -210, 0.07),
    ]);
    expect(short(entry)).toEqual([
      "285600 H 8400 10001",
      "3210 H 8300 10001",
    ]);
    expect(entry).toMatchObject({ roundingCents: 0, separateTax: false });
  });

  test("a purchase with two rates gets the input tax keys", () => {
    expect(
      short(
        entryBookings([
          plain("4900", 32_050),
          plain("4930", 5000),
          input("1576", 6090, 0.19),
          input("1571", 350, 0.07),
          person("70001", -43_490),
        ]),
      ),
    ).toEqual(["38140 S 4900 70001 key 9", "5350 S 4930 70001 key 8"]);
  });

  test("a discount takes its tax with it, the payment has none", () => {
    expect(
      short(
        entryBookings([
          plain("1200", 10_486),
          plain("8730", 200),
          out("1771", 14, 0.07),
          person("10001", -10_700),
        ]),
      ),
    ).toEqual(["10486 S 1200 10001", "214 S 8730 10001 key 2"]);
  });

  test("a tax account for all rates is matched by the amount", () => {
    expect(
      short(
        entryBookings([
          person("10001", 11_900),
          plain("8200", -10_000),
          out("1770", -1900),
        ]),
      ),
    ).toEqual(["11900 H 8200 10001 key 3"]);
  });

  test("tax that fits no rate goes over line by line, without automatic tax", () => {
    const entry = entryBookings([
      person("10001", 288_810),
      auto("8400", -243_000),
      out("1770", -45_810),
    ]);
    expect(short(entry)).toEqual([
      "243000 H 8400 10001 key 40",
      "45810 H 1770 10001",
    ]);
    expect(entry.separateTax).toBe(true);
  });

  test("an untaxed amount on an automatic account gets key 40", () => {
    expect(
      short(
        entryBookings([person("10001", 10_000), auto("8400", -10_000)]),
      ),
    ).toEqual(["10000 H 8400 10001 key 40"]);
  });

  test("cents from rounding stay in the total and are counted", () => {
    const entry = entryBookings([
      person("10001", 1192),
      auto("8400", -1000),
      out("1776", -192, 0.19),
    ]);
    expect(short(entry)).toEqual(["1192 H 8400 10001"]);
    expect(entry.roundingCents).toBe(2);
  });

  test("an entry with several debits and credits is paired up", () => {
    const entry = entryBookings([
      plain("4100", 300_000),
      plain("4130", 60_000),
      plain("1740", -200_000),
      plain("1741", -100_000),
      plain("1742", -60_000),
    ]);
    expect(short(entry)).toEqual([
      "200000 S 4100 1740",
      "100000 S 4100 1741",
      "60000 S 4130 1742",
    ]);
  });

  test("a payment to the tax office has no tax of its own", () => {
    expect(
      short(
        entryBookings([out("1780", 45_600), plain("1200", -45_600)]),
      ),
    ).toEqual(["45600 S 1780 1200"]);
  });

  test("the rows of random entries always add up to the entry", () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const net19 = (seed * 7919) % 90_000;
      const net7 = (seed * 104_729) % 40_000;
      const tax19 = Math.round(net19 * 0.19) + (seed % 3) - 1;
      const tax7 = Math.round(net7 * 0.07);
      const lines = [
        person("10001", net19 + net7 + tax19 + tax7),
        auto("8400", -net19),
        auto("8300", -net7),
        out("1776", -tax19, 0.19),
        out("1771", -tax7, 0.07),
      ];
      const { rows } = entryBookings(lines);
      const total = rows.reduce(
        (sum, { cents, side }) => sum + (side === "H" ? cents : -cents),
        0,
      );
      expect(total).toBe(lines[0]?.cents ?? 0);
    }
  });
});
