/**
 * A supplier bill the owner pays privately (own PostgreSQL database,
 * test-db.sh): one bill in a German small business that owes reverse-charge
 * VAT, one in a Slovak VAT payer that deducts input VAT. The bill counts in
 * the VAT return and for the supplier like any other, and the payment can be
 * undone.
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CoaAccountListRepository } from "@/chart-of-accounts/account/list/repository";
import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  LineType,
} from "@/chart-of-accounts/enum";
import { scopedTranslation as accountingCopy } from "@/chart-of-accounts/i18n";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import type { VatReturnResponseOutput } from "@/tax/vat-return/definition";
import { VatReturnRepository } from "@/tax/vat-return/repository";

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import { BillCreateRepository } from "../../create/repository";
import { BillApproveRepository } from "../approve/repository";
import { BillGetRepository } from "../get/repository";
import { BillReversePaymentRepository } from "../reverse-payment/repository";
import { BillPayRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const key = crypto.randomUUID().slice(0, 8);
const day = new Date("2025-11-11T00:00:00.000Z");

let owner: TestUser;

type Accounts = Record<string, string>;
type Node = Pick<
  typeof accountNodes.$inferInsert,
  "code" | "name" | "type" | "subtype"
>;

async function company(
  country: "DE" | "SK",
  regime: typeof companyTaxRegimes.$inferInsert.regime,
  nodes: Node[],
): Promise<{ companyId: string; accounts: Accounts }> {
  const companyId = crypto.randomUUID();
  await db.insert(companies).values({
    id: companyId,
    name: `Owner payment ${country} ${key}`,
    type: CompanyType.INDIVIDUAL,
    ownerUserId: owner.user.id,
    currency: "EUR",
    country,
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: owner.user.id,
    role: CompanyMemberRole.OWNER,
  });
  await db
    .insert(companyTaxRegimes)
    .values({ companyId, effectiveFrom: "2025-01-01", regime });
  await db.insert(accountingPeriods).values({
    companyId,
    name: "2025",
    startDate: new Date("2025-01-01T00:00:00.000Z"),
    endDate: new Date("2025-12-31T00:00:00.000Z"),
  });
  const rows = await db
    .insert(accountNodes)
    .values(nodes.map((node) => ({ ...node, companyId })))
    .returning({ id: accountNodes.id, code: accountNodes.code });
  return {
    companyId,
    accounts: Object.fromEntries(rows.map(({ code, id }) => [code, id])),
  };
}

const node = (
  code: string,
  name: string,
  type: Node["type"],
  subtype: Node["subtype"],
): Node => ({ code, name, type, subtype });

let german: Awaited<ReturnType<typeof company>>;
let slovak: Awaited<ReturnType<typeof company>>;

async function vatReturn(companyId: string): Promise<VatReturnResponseOutput> {
  const result = await VatReturnRepository.prepare(
    { companyId, period: "2025-Q4" },
    owner.user.id,
    logger,
    defaultLocale,
  );
  return result.success ? result.data : expect.unreachable(result.message);
}

async function approvedBill(input: {
  companyId: string;
  vendorId?: string;
  supplierName: string;
  net: number;
  taxRate: number;
}): Promise<string> {
  const created = await BillCreateRepository.createBill(
    owner.user.id,
    {
      companyId: input.companyId,
      vendorId: input.vendorId,
      supplierName: input.supplierName,
      billNumber: `OWN-${key}`,
      billDate: day,
      currency: "EUR",
      lineItems: [
        {
          description: "Yearly plan",
          quantity: 1,
          unitPrice: input.net,
          taxRate: input.taxRate,
        },
      ],
    },
    logger,
  );
  if (!created.success) {
    return expect.unreachable(created.message);
  }
  const approved = await BillApproveRepository.approveBill(
    owner.user.id,
    { billId: created.data.id },
    logger,
    defaultLocale,
    { expectedStatus: BillStatus.DRAFT, approveNow: true },
  );
  expect(approved).toMatchObject({
    success: true,
    data: { status: BillStatus.APPROVED },
  });
  return created.data.id;
}

const pay = (
  billId: string,
  accountNodeId: string,
): ReturnType<typeof BillPayRepository.payBill> =>
  BillPayRepository.payBill(
    owner.user.id,
    { billId },
    { accountNodeId, paidAt: day },
    logger,
  );

async function bill(
  billId: string,
): Promise<
  Extract<
    Awaited<ReturnType<typeof BillGetRepository.getBill>>,
    { success: true }
  >["data"]
> {
  const result = await BillGetRepository.getBill(
    owner.user.id,
    { billId },
    logger,
  );
  return result.success ? result.data : expect.unreachable(result.message);
}

/** Debit minus credit over all entries of an account, reversals included. */
async function balance(accountId: string): Promise<number> {
  const [row] = await db
    .select({
      value:
        sql<number>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)`.mapWith(
          Number,
        ),
    })
    .from(journalEntryLines)
    .where(eq(journalEntryLines.accountId, accountId));
  return row?.value ?? 0;
}

describe("a supplier bill the owner pays privately", () => {
  beforeAll(async () => {
    const user = await createTestUser(`owner-payment-${key}@example.com`);
    if (!user.success) {
      expect.fail("test user not created");
      return;
    }
    owner = user.data;
    german = await company("DE", CompanyTaxRegime.DE_SMALL_BUSINESS, [
      node("0860", "Gewinnvortrag", AccountType.EQUITY, AccountSubtype.RETAINED_EARNINGS),
      node("1210", "Bank", AccountType.ASSET, AccountSubtype.BANK),
      node("1600", "Verbindlichkeiten", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE),
      node("1787", "Umsatzsteuer § 13b", AccountType.LIABILITY, AccountSubtype.VAT_PAYABLE),
      node("1800", "Privatentnahmen", AccountType.EQUITY, AccountSubtype.OTHER),
      node("1890", "Privateinlagen", AccountType.EQUITY, AccountSubtype.OTHER),
      node("5900", "Fremdleistungen", AccountType.EXPENSE, AccountSubtype.OPEX),
    ]);
    slovak = await company("SK", CompanyTaxRegime.STANDARD, [
      node("221", "Bankové účty", AccountType.ASSET, AccountSubtype.BANK),
      node("321", "Dodávatelia", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE),
      node("343", "Daň z pridanej hodnoty", AccountType.ASSET, AccountSubtype.VAT_RECEIVABLE),
      node("417", "Zákonný rezervný fond z kapitálových vkladov", AccountType.EQUITY, AccountSubtype.OTHER),
      node("491", "Vlastné imanie fyzickej osoby – podnikateľa", AccountType.EQUITY, AccountSubtype.OTHER),
      node("518", "Ostatné služby", AccountType.EXPENSE, AccountSubtype.OPEX),
    ]);
  }, 60_000);

  afterAll(async () => {
    for (const { companyId } of [german, slovak].filter(Boolean)) {
      await db
        .delete(paymentBills)
        .where(eq(paymentBills.companyId, companyId));
      await db
        .delete(journalEntries)
        .where(eq(journalEntries.companyId, companyId));
      await db.delete(companies).where(eq(companies.id, companyId));
    }
    if (owner) {
      await deleteTestUser(owner.user.id);
    }
  });

  it("owes German reverse charge without deduction, and undoing the payment opens the bill again", async () => {
    const { companyId, accounts } = german;
    const [vendor] = await db
      .insert(contactPartners)
      .values({
        companyId,
        name: `US Plan ${key}`,
        country: "US",
        isVendor: true,
        reverseChargeServices: true,
      })
      .returning({ id: contactPartners.id });
    const billId = await approvedBill({
      companyId,
      vendorId: vendor.id,
      supplierName: `US Plan ${key}`,
      net: 162.77,
      taxRate: 0,
    });
    const amounts = async (): Promise<Record<string, number>> =>
      Object.fromEntries(
        (await vatReturn(companyId)).lines.map((line) => [
          line.key ?? line.line,
          line.amount,
        ]),
      );
    const owed = await amounts();
    expect(owed).toMatchObject({ deKz84: 30.93, deKz67: 0, deKz83: 30.93 });

    const choices = await CoaAccountListRepository.listAccounts(
      {
        companyId,
        postableOnly: true,
        subtypes: [AccountSubtype.BANK, AccountSubtype.CASH],
        includeOwnerAccount: true,
      },
      owner.user.id,
      logger,
      defaultLocale,
    );
    expect(
      choices.success &&
        choices.data.accounts.map(({ code }) => code).toSorted(),
    ).toEqual(["1210", "1890"]);

    expect(await pay(billId, accounts["0860"])).toMatchObject({
      success: false,
    });
    expect(await pay(billId, slovak.accounts["491"])).toMatchObject({
      success: false,
    });
    expect(await pay(billId, accounts["1890"])).toMatchObject({
      success: true,
      data: { status: BillStatus.PAID, openAmount: 0 },
    });
    expect(await balance(accounts["1890"])).toBe(-162.77);
    expect(await balance(accounts["1600"])).toBe(0);
    expect(await balance(accounts["1210"])).toBe(0);
    expect(await amounts()).toEqual(owed);

    const paid = await bill(billId);
    expect(paid).toMatchObject({ status: BillStatus.PAID, openAmount: 0 });
    const [payment] = paid.paymentJournals ?? [];
    expect(payment?.accounts).toEqual([
      accountingCopy.scopedT(defaultLocale).t("accountField.ownerPrivate"),
    ]);

    expect(
      await BillReversePaymentRepository.reversePayment(
        billId,
        {
          paymentEntryId: payment?.id ?? "",
          reversalDate: day,
          reason: "Wrong account",
        },
        owner.user.id,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: true });
    expect(await balance(accounts["1890"])).toBe(0);
    expect(await bill(billId)).toMatchObject({
      status: BillStatus.APPROVED,
      openAmount: 162.77,
    });
    expect(await amounts()).toEqual(owed);
  }, 60_000);

  it("deducts Slovak input VAT and books the owner's account of that chart", async () => {
    const { companyId, accounts } = slovak;
    const billId = await approvedBill({
      companyId,
      supplierName: `Dodávateľ ${key}`,
      net: 100,
      taxRate: 0.23,
    });
    expect(await pay(billId, accounts["417"])).toMatchObject({
      success: false,
    });
    expect(await pay(billId, accounts["491"])).toMatchObject({
      success: true,
      data: { status: BillStatus.PAID, openAmount: 0 },
    });
    expect(await balance(accounts["491"])).toBe(-123);
    expect(await balance(accounts["321"])).toBe(0);
    expect((await vatReturn(companyId)).headline).toMatchObject({
      inputVat: 23,
      netDue: -23,
    });
  }, 60_000);
});
