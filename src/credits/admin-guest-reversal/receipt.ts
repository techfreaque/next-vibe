import { createHash } from "node:crypto";

import { z } from "zod";

import type { CreditTransactionMetadata } from "../db";
import {
  CreditFundingType,
  type CreditFundingTypeValue,
  CreditTransactionType,
  type CreditTransactionTypeValue,
} from "../enum";
import { toLedgerCredits } from "../precision";
import {
  CreditUsageChannel,
  type CreditUsageChannelValue,
} from "../usage-channel";

export interface GuestDebitPool {
  /** Oldest lead's wallet identifies the guest pool for holds and monthly grants. */
  leadId: string;
  /** Digest of the wallets and their owners sharing this allowance. */
  walletSetHash: string;
}

export interface GuestDebitReceipt extends GuestDebitPool {
  debitId: string;
  walletId: string;
  spendingLeadId: string;
  periodId: string;
  amount: number;
}

const guestDebitPoolKeySchema = z.templateLiteral(["lead:", z.uuid()]);
const walletSetHashSchema = z.string().regex(/^[0-9a-f]{64}$/);

export function guestDebitWalletSetHash(
  wallets: readonly { id: string; leadId: string | null }[],
): string {
  return createHash("sha256")
    .update(
      wallets
        .map(({ id, leadId }) => `${id}:${leadId ?? ""}`)
        .toSorted()
        .join(","),
    )
    .digest("hex");
}

export function isGuestDebitChannel(
  channel: typeof CreditUsageChannelValue | undefined,
): channel is
  | typeof CreditUsageChannel.GUEST
  | typeof CreditUsageChannel.INCOGNITO {
  return (
    channel === CreditUsageChannel.GUEST ||
    channel === CreditUsageChannel.INCOGNITO
  );
}

export function readGuestDebitReceipt(
  debit: {
    id: string;
    walletId: string;
    type: CreditTransactionTypeValue;
    fundingType: typeof CreditFundingTypeValue | null;
    packId: string | null;
    freePeriodId: string | null;
    amount: number;
    metadata: CreditTransactionMetadata & { guestDebitWalletSetHash?: string };
  },
  spendingLeadId: string,
): GuestDebitReceipt | undefined {
  const { metadata, freePeriodId } = debit;
  const amount = -debit.amount;
  if (
    debit.type !== CreditTransactionType.USAGE ||
    debit.fundingType !== CreditFundingType.FREE_ALLOWANCE ||
    debit.packId !== null ||
    freePeriodId === null ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    toLedgerCredits(amount) !== amount ||
    !("freeCreditsUsed" in metadata) ||
    metadata.freeCreditsUsed !== amount ||
    metadata.packCreditsUsed !== 0 ||
    metadata.signupCarryover ||
    metadata.publicCapUserId ||
    metadata.actorLeadId !== spendingLeadId ||
    !isGuestDebitChannel(metadata.channel)
  ) {
    return undefined;
  }
  const { data: poolKey } = guestDebitPoolKeySchema.safeParse(
    metadata.publicCapPoolKey,
  );
  const { data: walletSetHash } = walletSetHashSchema.safeParse(
    metadata.guestDebitWalletSetHash,
  );
  if (!poolKey || !walletSetHash) {
    return undefined;
  }
  return {
    debitId: debit.id,
    walletId: debit.walletId,
    leadId: poolKey.slice("lead:".length),
    walletSetHash,
    spendingLeadId,
    periodId: freePeriodId,
    amount,
  };
}

export function isCurrentGuestDebit(
  receipt: GuestDebitReceipt,
  current: {
    activePeriodId: string;
    walletPeriodId: string;
    originalWalletInPool: boolean;
    walletUserId: string | null;
    spendingLeadIsGuest: boolean;
    walletLeadIsGuest: boolean;
    relatedPool: boolean;
    pool: GuestDebitPool;
  },
): boolean {
  return (
    receipt.periodId === current.activePeriodId &&
    receipt.periodId === current.walletPeriodId &&
    current.originalWalletInPool &&
    current.walletUserId === null &&
    current.spendingLeadIsGuest &&
    current.walletLeadIsGuest &&
    !current.relatedPool &&
    receipt.leadId === current.pool.leadId &&
    receipt.walletSetHash === current.pool.walletSetHash
  );
}
