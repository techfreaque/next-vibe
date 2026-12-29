import { describe, expect, it } from "bun:test";

import { AccountSubtype } from "@/chart-of-accounts/enum";

import { resolveAutoBankAccountId } from "./account-picker-logic";

const COMPANY_A = "11111111-1111-4111-8111-111111111111";
const COMPANY_B = "22222222-2222-4222-8222-222222222222";
const COMPANY_C = "33333333-3333-4333-8333-333333333333";
const BANK_A1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const BANK_A2 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const BANK_B1 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const BANK_C1 = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
const BANK_C2 = "cccccccc-cccc-4ccc-8ccc-ccccccccccc2";

const SINGLE_BANK_A = [
  {
    id: "inactive-1",
    companyId: COMPANY_A,
    isActive: false,
    subtype: AccountSubtype.BANK,
  },
  {
    id: "cash-1",
    companyId: COMPANY_A,
    isActive: true,
    subtype: AccountSubtype.CASH,
  },
  {
    id: BANK_A1,
    companyId: COMPANY_A,
    isActive: true,
    subtype: AccountSubtype.BANK,
  },
];

const SINGLE_BANK_B = [
  {
    id: BANK_B1,
    companyId: COMPANY_B,
    isActive: true,
    subtype: AccountSubtype.BANK,
  },
];

const MULTI_BANK_C = [
  {
    id: BANK_C1,
    companyId: COMPANY_C,
    isActive: true,
    subtype: AccountSubtype.BANK,
  },
  {
    id: BANK_C2,
    companyId: COMPANY_C,
    isActive: true,
    subtype: AccountSubtype.BANK,
  },
];

describe("resolveAutoBankAccountId", () => {
  it("auto-selects the unique active BANK account on initial load", () => {
    expect(
      resolveAutoBankAccountId({
        companyId: COMPANY_A,
        bankAccounts: SINGLE_BANK_A,
      }),
    ).toBe(BANK_A1);
  });

  it("never selects the preceding company's cached account when switching to an uncached company", () => {
    // Switching from A -> B while useApiQuery still serves A's placeholderData:
    expect(
      resolveAutoBankAccountId({
        companyId: COMPANY_B,
        accountId: undefined,
        bankAccounts: SINGLE_BANK_A,
        userPickedCompanyId: COMPANY_A,
        autoSelectedCompanyId: COMPANY_A,
      }),
    ).toBeUndefined();

    // Once B's fresh rows arrive, B's unique active BANK account is selected:
    expect(
      resolveAutoBankAccountId({
        companyId: COMPANY_B,
        accountId: undefined,
        bankAccounts: SINGLE_BANK_B,
        userPickedCompanyId: COMPANY_A,
        autoSelectedCompanyId: COMPANY_A,
      }),
    ).toBe(BANK_B1);
  });

  it("requires explicit selection when a company has multiple active BANK accounts", () => {
    expect(
      resolveAutoBankAccountId({
        companyId: COMPANY_C,
        accountId: undefined,
        bankAccounts: MULTI_BANK_C,
      }),
    ).toBeUndefined();
  });

  it("never overwrites an explicit bank override across query refetches", () => {
    expect(
      resolveAutoBankAccountId({
        companyId: COMPANY_A,
        accountId: BANK_A2,
        bankAccounts: [...SINGLE_BANK_A],
        userPickedCompanyId: COMPANY_A,
        autoSelectedCompanyId: COMPANY_A,
      }),
    ).toBeUndefined();

    // Even if accountId transiently clears during refetch for the same company,
    // userPickedCompanyId blocks re-overwriting with BANK_A1.
    expect(
      resolveAutoBankAccountId({
        companyId: COMPANY_A,
        accountId: undefined,
        bankAccounts: [...SINGLE_BANK_A],
        userPickedCompanyId: COMPANY_A,
        autoSelectedCompanyId: COMPANY_A,
      }),
    ).toBeUndefined();
  });
});
