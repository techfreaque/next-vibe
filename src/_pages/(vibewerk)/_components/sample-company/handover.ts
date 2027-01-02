import { accountFunction } from "@/chart-of-accounts/datev/accounts";
import {
  type DatevBooking,
  entryBookings,
  type LedgerLine,
} from "@/chart-of-accounts/datev/bookings";
import type { CollectedEntry } from "@/chart-of-accounts/datev/collect";
import {
  bookingCount,
  DIVERSE,
  type Handover,
  handoverZip,
} from "@/chart-of-accounts/datev/handover";
import { skr03Nodes } from "@/chart-of-accounts/templates/datev";
import { PartnerKind } from "@/contacts/enum";

import { batchNumber, billId, lastWages } from "../samples/app-samples";
import type { Bought, Sold } from "../samples/ledger";
import { numbered } from "../samples/numbers";
import { samplePlace } from "../samples/place";
import { cents } from "../samples/pricing";
import type { SampleCompany } from "./company";

const CHART = "DE_SKR03";
const BANK = "1200";
const SALES_TAX = "1776";
const INPUT_TAX = "1576";
const NET_WAGES = "1740";
const WAGE_TAXES = "1742";

type Account = Handover["collected"]["accounts"][number];
type Partner = Handover["collected"]["partners"][number];

/** A paper of the month as plain text: what it is for, and its sums. */
function paper(
  { t, records }: SampleCompany,
  partner: string,
  number: string,
  { day, sums }: Pick<Sold | Bought, "day" | "sums">,
): Uint8Array {
  return new TextEncoder().encode(
    [
      `${number}, ${day}`,
      `${records.settings.name} / ${partner}`,
      "",
      ...sums.lines.map(
        ({ quantity, description, net }) =>
          `${String(quantity)} x ${description}: ${net.toFixed(2)}`,
      ),
      "",
      `${t("paper.net")}: ${sums.subtotal.toFixed(2)}`,
      `${t("paper.tax")}: ${sums.taxAmount.toFixed(2)}`,
      `${t("paper.total")}: ${sums.total.toFixed(2)} ${samplePlace("de-DE").currency}`,
      "",
    ].join("\r\n"),
  );
}

/**
 * The last month of a sample company as its tax adviser gets it. The bookings
 * and the files come from the program itself, only the records are invented.
 */
export function sampleHandover(
  company: SampleCompany,
  settings: { consultantNumber: number; clientNumber: number; length: number },
): {
  filename: string;
  bytes: Uint8Array;
  counts: {
    bookingCount: number;
    partnerCount: number;
    documentCount: number;
  };
} {
  const { books, ledger, locale, records, shop, t } = company;
  const { month } = ledger;
  const { accounts: own } = samplePlace(locale);
  const inside = ({ day }: { day: string }): boolean =>
    day >= month.from && day <= month.to;
  const accounts = new Map<string, Account>();
  const partners = new Map<string, Partner>();
  const entries: CollectedEntry[] = [];
  const documents: Handover["documents"][number][] = [];

  const official = new Map(skr03Nodes.map(({ code, name }) => [code, name]));
  const line = (account: string, amount: number, name?: string): LedgerLine => {
    accounts.set(account, {
      id: account,
      code: account,
      name: name ?? official.get(account) ?? account,
      datevAccount: account,
      personal: false,
    });
    return {
      account,
      cents: Math.round(amount * 100),
      ...accountFunction(CHART, account),
    };
  };
  /** The account of one customer or supplier. */
  const person = (
    name: string,
    side: Partner["side"],
    amount: number,
  ): LedgerLine => {
    const partnerId =
      records.contacts.partners.find((row) => row.name === name)?.partnerId ??
      name;
    const number =
      partners.get(partnerId)?.number ??
      DIVERSE[side] +
        [...partners.values()].filter((row) => row.side === side).length +
        1;
    partners.set(partnerId, { partnerId, side, number });
    return {
      account: String(number),
      cents: Math.round(amount * 100),
      personal: true,
    };
  };
  const book = (
    day: string,
    text: string,
    documentNumber: string,
    lines: LedgerLine[],
    record?: CollectedEntry["record"],
  ): void => {
    const number = numbered(
      t,
      "entry",
      String(entries.length + 1).padStart(4, "0"),
    );
    const {
      rows,
      separateTax,
    }: { rows: DatevBooking[]; separateTax: boolean } = entryBookings(lines);
    entries.push({
      id: number,
      number,
      day,
      text,
      documentNumber,
      record: record ?? { kind: "entry", id: number },
      documentOfEntry: record !== undefined,
      vatNumber: null,
      rows,
      separateTax,
    });
  };

  // A town sells rents and fees what others call jobs and maintenance.
  const revenueOf = (part: Sold["part"]): [code: string, name: string] => {
    const key = books.taxes && part === "jobs" ? "service" : part;
    const index = (["jobs", "service", "parts"] as const).indexOf(key);
    return [own.revenue[index] ?? "", t(`revenue.${key}`)];
  };
  const [material, wages, vans, office] = own.costs;
  const costOf = ({ supplier }: Bought): [code: string, name: string] =>
    supplier === "leasing"
      ? [vans, t("costs.vans")]
      : supplier === "netz"
        ? [office, t("costs.office")]
        : [material, t("costs.material")];

  for (const sale of ledger.sold.filter(inside)) {
    const number = numbered(t, "invoice", sale.number);
    const name = t(`names.${sale.customer}`);
    const { subtotal, taxAmount, total } = sale.sums;
    const [code, title] = revenueOf(sale.part);
    const id =
      records.invoices.invoices.find(
        ({ invoiceNumber }) => invoiceNumber === number,
      )?.id ?? number;
    book(
      sale.day,
      name,
      number,
      [
        person(name, "customer", total),
        line(code, -subtotal, title),
        line(SALES_TAX, -taxAmount),
      ],
      { kind: "invoice", id },
    );
    documents.push({
      id,
      filename: `${number}.txt`,
      bytes: paper(company, name, number, sale),
    });
  }
  // The program says that a paper is missing for one bill: the newest.
  const bills = ledger.bought.filter(inside);
  for (const [index, bill] of bills.entries()) {
    const name = t(`names.${bill.supplier}`);
    const { subtotal, taxAmount, total } = bill.sums;
    const [code, title] = costOf(bill);
    const id = billId(ledger, bill.number);
    book(
      bill.day,
      name,
      bill.number,
      [
        person(name, "supplier", -total),
        line(code, subtotal, title),
        line(INPUT_TAX, taxAmount),
      ],
      { kind: "bill", id },
    );
    if (index > 0) {
      documents.push({
        id,
        filename: `${bill.number}.txt`,
        bytes: paper(company, name, bill.number, bill),
      });
    }
  }

  const { costs: wageCosts, net } = lastWages();
  book(month.to, t("costs.wages"), batchNumber(t, month.to), [
    line(wages, wageCosts, t("costs.wages")),
    line(NET_WAGES, -net),
    line(WAGE_TAXES, -cents(wageCosts - net)),
  ]);

  const names = new Set(records.contacts.partners.map(({ name }) => name));
  for (const {
    bookedDate,
    amount,
    counterparty,
    description,
    isMatched,
  } of records.bank.lines.toReversed()) {
    const money = Number(amount);
    const name = counterparty ?? "";
    if (!isMatched || !inside({ day: bookedDate })) {
      continue;
    }
    const text = [name, description].filter(Boolean).join(", ");
    const other = (): LedgerLine[] => {
      if (names.has(name)) {
        return [person(name, money > 0 ? "customer" : "supplier", -money)];
      }
      if (name === t("costs.wages")) {
        return [line(NET_WAGES, -money)];
      }
      if (money > 0) {
        return [line(own.revenue[0], -money, t("revenue.jobs"))];
      }
      const costs = cents(-money / (1 + shop.rate));
      return [
        line(vans, costs, t("costs.vans")),
        line(INPUT_TAX, cents(-money - costs)),
      ];
    };
    book(bookedDate, text, description ?? "", [
      line(BANK, money, t("account")),
      ...other(),
    ]);
  }

  const { filename, bytes } = handoverZip({
    company: {
      id: company.companyId,
      name: records.settings.name,
      currency: samplePlace(locale).currency,
      yearStartMonth: 1,
      chart: { key: CHART, first: false },
      consultantNumber: settings.consultantNumber,
      clientNumber: settings.clientNumber,
      accountLength: settings.length,
    },
    range: { ...month, yearStart: `${month.from.slice(0, 4)}-01-01` },
    collected: {
      entries: entries.toSorted((a, b) => a.day.localeCompare(b.day)),
      accounts: [...accounts.values()],
      partners: [...partners.values()],
    },
    partners: records.contacts.partners.map((partner) => ({
      id: partner.partnerId ?? "",
      kind: partner.kind ?? PartnerKind.COMPANY,
      name: partner.name ?? "",
      firstName: null,
      lastName: null,
      code: partner.code ?? null,
      vatNumber: null,
      street: null,
      addition: null,
      postalCode: null,
      city: partner.city ?? null,
      country: partner.country ?? null,
      phone: partner.phone ?? null,
      email: partner.email ?? null,
      iban: null,
      bic: null,
    })),
    documents,
    createdAt: new Date(),
    note: t("paper.note"),
  });
  return {
    filename,
    bytes,
    counts: {
      bookingCount: bookingCount(entries),
      partnerCount: partners.size,
      documentCount: documents.length,
    },
  };
}
