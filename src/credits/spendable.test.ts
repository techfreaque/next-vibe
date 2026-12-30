/** Holds of several providers beside one charge: each has its own free price. */

import { describe, expect, it } from "bun:test";

import { ApiProvider, getFreeTierCreditRatio } from "@/vibe/agent/models/models";

import { type HeldCredits, listedSpendable, walletBesideHolds } from "./spendable";

const dear = ApiProvider.OPENROUTER;
const standard = null;

function unheld(
  wallet: { free: number; paid: number },
  holds: readonly HeldCredits[],
  apiProvider: string | null,
): number {
  const provider = apiProvider ?? undefined;
  return listedSpendable(walletBesideHolds(wallet, holds, provider), provider);
}

describe("walletBesideHolds", () => {
  it("leaves a granted hold payable after another provider filled the wallet", () => {
    // HNqWQTh68bJrVdlo: free credits only, 0.066527 held at OpenRouter's price.
    const wallet = { free: 3.52986, paid: 0 };
    const own = { amount: 0.066527, apiProvider: dear };
    const filled = { amount: unheld(wallet, [own], standard), apiProvider: standard };
    expect(filled.amount).toBeGreaterThan(3.8);
    expect(unheld(wallet, [filled], dear)).toBeGreaterThanOrEqual(own.amount);
    expect(unheld(wallet, [own, filled], dear)).toBeLessThan(0.000002);
  });

  it("keeps every admitted hold payable in any order of settlement", () => {
    const wallets = [
      { free: 10, paid: 0 },
      { free: 0, paid: 10 },
      { free: 6, paid: 3 },
      { free: 2, paid: 9 },
    ];
    const desired = [1.3, 2.7, 0.4, 3.1, 5];
    for (const start of wallets) {
      for (let providers = 0; providers < 2 ** desired.length; providers += 1) {
        const admitted: HeldCredits[] = [];
        desired.forEach((amount, index) => {
          const apiProvider = providers & (2 ** index) ? dear : standard;
          const granted = Math.min(amount, unheld(start, admitted, apiProvider));
          if (granted > 0) {
            admitted.push({ amount: granted, apiProvider });
          }
        });
        for (let shift = 0; shift < admitted.length; shift += 1) {
          const queue = [...admitted.slice(shift), ...admitted.slice(0, shift)];
          for (const order of [queue, queue.toReversed()]) {
            let wallet = { ...start };
            order.forEach(({ amount, apiProvider }, index) => {
              expect(
                unheld(wallet, order.slice(index + 1), apiProvider),
              ).toBeGreaterThanOrEqual(amount - 0.0000011);
              // The debit takes free credits first.
              const ratio = getFreeTierCreditRatio(apiProvider ?? undefined);
              const fromFree = Math.min(amount, wallet.free / ratio);
              wallet = {
                free: wallet.free - fromFree * ratio,
                paid: wallet.paid - (amount - fromFree),
              };
            });
          }
        }
      }
    }
  });
});
