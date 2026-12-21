import { describe, expect, it } from "bun:test";

import { CreditFundingType, CreditTransactionType } from "../enum";
import { CreditUsageChannel } from "../usage-channel";
import {
  type GuestDebitReceipt,
  guestDebitWalletSetHash,
  isCurrentGuestDebit,
  readGuestDebitReceipt,
} from "./receipt";

const owner = "030e7189-2715-4e31-996c-dd5df2a039aa";
const wallets = [
  { id: "a", leadId: owner },
  { id: "b", leadId: "spender" },
];
const pool = { leadId: owner, walletSetHash: guestDebitWalletSetHash(wallets) };
const periodId = "2026-12";
const debit = {
  id: "original-debit",
  walletId: "a",
  type: CreditTransactionType.USAGE,
  fundingType: CreditFundingType.FREE_ALLOWANCE,
  packId: null,
  freePeriodId: periodId,
  amount: -8.234567,
  metadata: {
    cost: 9,
    freeCreditsUsed: 8.234567,
    packCreditsUsed: 0,
    actorLeadId: "spender",
    publicCapPoolKey: `lead:${owner}`,
    channel: CreditUsageChannel.GUEST,
    guestDebitWalletSetHash: pool.walletSetHash,
  },
} satisfies Parameters<typeof readGuestDebitReceipt>[0];
const receipt: GuestDebitReceipt = {
  ...pool,
  debitId: debit.id,
  walletId: debit.walletId,
  spendingLeadId: "spender",
  amount: 8.234567,
  periodId,
};
const current = {
  activePeriodId: periodId,
  walletPeriodId: periodId,
  originalWalletInPool: true,
  walletUserId: null,
  spendingLeadIsGuest: true,
  walletLeadIsGuest: true,
  relatedPool: false,
  pool,
};

describe("guest free debit reversal eligibility", () => {
  it("uses the exact ledger debit even when a different lead owns the charged wallet", () => {
    expect(readGuestDebitReceipt(debit, "spender")).toEqual(receipt);
    expect(isCurrentGuestDebit(receipt, current)).toBe(true);
    expect(readGuestDebitReceipt(debit, owner)).toBeUndefined();
  });

  it("binds the pool to wallet owners independently of enumeration order", () => {
    expect(guestDebitWalletSetHash(wallets.toReversed())).toBe(
      pool.walletSetHash,
    );
    expect(
      guestDebitWalletSetHash([
        ...wallets.slice(0, 1),
        { id: "b", leadId: "other" },
      ]),
    ).not.toBe(pool.walletSetHash);
  });

  it("requires a recorded original wallet, owner and pool", () => {
    const { guestDebitWalletSetHash: _scope, ...legacyMetadata } = debit.metadata;
    expect(
      readGuestDebitReceipt({ ...debit, metadata: legacyMetadata }, "spender"),
    ).toBeUndefined();
    expect(
      readGuestDebitReceipt(
        {
          ...debit,
          metadata: { ...debit.metadata, publicCapPoolKey: "asn:synthetic" },
        },
        "spender",
      ),
    ).toBeUndefined();
  });

  it("accepts incognito usage only when the original debit was guest-funded", () => {
    const metadata = { ...debit.metadata, channel: CreditUsageChannel.INCOGNITO };
    expect(readGuestDebitReceipt({ ...debit, metadata }, "spender")).toEqual(receipt);
    expect(
      readGuestDebitReceipt(
        { ...debit, metadata: { ...metadata, publicCapUserId: "account" } },
        "spender",
      ),
    ).toBeUndefined();
  });

  it("excludes paid, signup, ineligible-channel and non-exact rows", () => {
    const changes: Partial<Parameters<typeof readGuestDebitReceipt>[0]>[] = [
      { fundingType: CreditFundingType.PURCHASED },
      { amount: -1 },
      { metadata: { ...debit.metadata, packCreditsUsed: 1 } },
      { metadata: { ...debit.metadata, signupCarryover: true } },
      { metadata: { ...debit.metadata, publicCapUserId: "account" } },
      { metadata: { ...debit.metadata, channel: CreditUsageChannel.CLI_MCP } },
    ];
    for (const change of changes) {
      expect(
        readGuestDebitReceipt({ ...debit, ...change }, "spender"),
      ).toBeUndefined();
    }
  });

  it("refuses cutover even before the wallet's monthly reset", () => {
    expect(
      isCurrentGuestDebit(receipt, { ...current, activePeriodId: "2027-01" }),
    ).toBe(false);
    expect(
      isCurrentGuestDebit(receipt, { ...current, walletPeriodId: "2027-01" }),
    ).toBe(false);
  });

  it("refuses a converted spender, a changed owner, or a changed pool", () => {
    for (const change of [
      { spendingLeadIsGuest: false },
      { walletLeadIsGuest: false },
      { originalWalletInPool: false },
      { walletUserId: "account" },
      { relatedPool: true },
      { pool: { ...pool, leadId: "different" } },
      {
        pool: {
          ...pool,
          walletSetHash: guestDebitWalletSetHash([
            { id: "a", leadId: owner },
            { id: "c", leadId: "spender" },
          ]),
        },
      },
    ]) {
      expect(isCurrentGuestDebit(receipt, { ...current, ...change })).toBe(
        false,
      );
    }
  });
});
