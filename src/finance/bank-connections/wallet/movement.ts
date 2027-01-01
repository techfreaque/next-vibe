import { z } from "zod";

import type { RevolutXTransaction } from "../revolut-x/client";

const decimal = z.string().regex(/^-?\d+(?:\.\d+)?$/u);

/** What the review inbox shows about a wallet movement. Coin amounts keep every decimal. */
export const walletMovementSchema = z.object({
  type: z.enum([
    "buy",
    "sell",
    "receive",
    "send",
    "stake",
    "un_stake",
    "reward",
  ]),
  /** Signed from the wallet's point of view: negative leaves it. */
  amount: decimal,
  currency: z.string(),
  counterAmount: decimal.optional(),
  counterCurrency: z.string().optional(),
  feeAmount: decimal.optional(),
  feeCurrency: z.string().optional(),
  /** Unsigned EUR value: the traded EUR amount, otherwise the day's closing price. */
  euroValue: z.string().optional(),
  euroSource: z.enum(["trade", "close"]).optional(),
  chainId: z.string().optional(),
  network: z.string().optional(),
  address: z.string().optional(),
  description: z.string().optional(),
});
export type WalletMovement = z.infer<typeof walletMovementSchema>;

export function walletMoment(row: RevolutXTransaction): Date {
  return new Date(row.processed_date ?? row.created_date);
}

/** Settlement day in UTC, the day the closing price belongs to. */
export function walletDay(row: RevolutXTransaction): string {
  return walletMoment(row).toISOString().slice(0, 10);
}

/**
 * Normalize one provider transaction, or undefined when the leg that moved the coin is missing.
 * The EUR value is only set for trades against EUR; other movements need a price.
 */
export function walletMovement(
  row: RevolutXTransaction,
): WalletMovement | undefined {
  const outgoing =
    row.type === "send" || row.type === "sell" || row.type === "stake";
  const coin = outgoing ? row.source : row.destination;
  if (!coin) {
    return undefined;
  }
  const trade = row.type === "buy" || row.type === "sell";
  const other = outgoing ? row.destination : row.source;
  const counter = trade ? other : undefined;
  const fee = [row.source, row.destination].find((leg) => leg?.fee);
  const size = coin.amount.replace(/^-/u, "");
  const counterSize = counter?.amount.replace(/^-/u, "");
  const euro =
    coin.currency === "EUR"
      ? size
      : counter?.currency === "EUR"
        ? counterSize
        : undefined;
  return {
    type: row.type,
    amount: outgoing ? `-${size}` : size,
    currency: coin.currency,
    counterAmount: counterSize,
    counterCurrency: counter?.currency,
    feeAmount: fee?.fee,
    feeCurrency: fee?.fee ? (fee.fee_currency ?? fee.currency) : undefined,
    euroValue: euro === undefined ? undefined : Number(euro).toFixed(2),
    euroSource: euro === undefined ? undefined : "trade",
    chainId: row.crypto_transaction_hash,
    network: row.network,
    address: trade ? undefined : other?.account?.crypto_address,
    description: row.description,
  };
}
