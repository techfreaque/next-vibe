/**
 * A payment provider kept in a file, so that a killed process and the one that
 * carries on see the same refunds and cancellations. Dies on request at one
 * step. Test only.
 */

import { appendFileSync, existsSync, readFileSync } from "node:fs";

import { PaymentProvider } from "../../enum";
import type { ProtectiveRefundProvider } from "./providers";

export const interruptedSteps = [
  "before the payment is read",
  "before the refund is sent",
  "after the refund was made",
  "before the plan is read",
  "before the cancel is sent",
  "after the plan was canceled",
] as const;
export type InterruptedStep = (typeof interruptedSteps)[number];

interface Booking {
  kind: "refund" | "cancel";
  id: string;
  key: string;
}

export function providerBookings(file: string): Booking[] {
  return existsSync(file)
    ? readFileSync(file, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [kind, id, key] = line.split(" ");
          return { kind: kind === "refund" ? kind : "cancel", id, key };
        })
    : [];
}

export function fileProvider(
  file: string,
  dieAt?: InterruptedStep,
): ProtectiveRefundProvider {
  const reach = (step: InterruptedStep): void => {
    if (step === dieAt) {
      process.kill(process.pid, "SIGKILL");
    }
  };
  const booked = (kind: Booking["kind"], id: string): Booking | undefined =>
    providerBookings(file).find((row) => row.kind === kind && row.id === id);
  const book = (kind: Booking["kind"], id: string, key: string): void => {
    // The provider answers a known key with its first booking.
    if (!providerBookings(file).some((row) => row.key === key)) {
      appendFileSync(file, `${kind} ${id} ${key}\n`);
    }
  };
  return {
    async inspectPayment({ id }) {
      reach("before the payment is read");
      return booked("refund", id)
        ? {
            state: "confirmed",
            refund: {
              amountMinor: 1020,
              currency: "EUR",
              receipts: [
                {
                  refundId: `rf_${id}`,
                  amountMinor: 1020,
                  currency: "EUR",
                  refundedAt: "2026-12-10T10:20:00.000Z",
                },
              ],
            },
          }
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund({ providerPaymentId }, key) {
      reach("before the refund is sent");
      book("refund", providerPaymentId, key);
      reach("after the refund was made");
      return "submitted";
    },
    async inspectMembership(...[, id]) {
      reach("before the plan is read");
      return booked("cancel", id) ? "canceled" : "active";
    },
    async cancelMembership(...[, id, key]) {
      reach("before the cancel is sent");
      book("cancel", id, key);
      reach("after the plan was canceled");
      return "canceled";
    },
  };
}
