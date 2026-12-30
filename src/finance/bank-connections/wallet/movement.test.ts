import { describe, expect, it } from "bun:test";

import { transactionSchema } from "../revolut-x/client";
import examples from "../revolut-x/transaction-examples.json";
import { walletDay, walletMovement } from "./movement";

const send = transactionSchema.parse(
  examples.TransactionDetailsExternalSendExample,
);
const buy = transactionSchema.parse(examples.TransactionDetailsExample);

describe("wallet movements", () => {
  it("signs a send by the amount debited and keeps fee, address and chain id", () => {
    expect(walletDay(send)).toBe("2023-11-14");
    expect(walletMovement(send)).toMatchObject({
      type: "send",
      amount: "-0.5001",
      currency: "BTC",
      feeAmount: "0.0001",
      feeCurrency: "BTC",
      chainId: send.crypto_transaction_hash,
      address: send.destination?.account?.crypto_address,
      euroValue: undefined,
    });
  });

  it("uses the traded EUR amount as value and leaves other currencies unpriced", () => {
    const sell = {
      ...buy,
      type: "sell" as const,
      source: { amount: "0.123456789012", currency: "SOL" },
      destination: { amount: "30.06", currency: "EUR" },
    };
    expect(walletMovement(sell)).toMatchObject({
      amount: "-0.123456789012",
      currency: "SOL",
      counterAmount: "30.06",
      counterCurrency: "EUR",
      euroValue: "30.06",
      euroSource: "trade",
    });
    expect(walletMovement(buy)).toMatchObject({
      amount: "0.01",
      counterCurrency: "USD",
      euroValue: undefined,
    });
  });

  it("reports a missing coin leg instead of guessing", () => {
    expect(walletMovement({ ...send, source: undefined })).toBeUndefined();
  });
});
