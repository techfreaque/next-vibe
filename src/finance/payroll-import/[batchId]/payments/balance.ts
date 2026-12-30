import { PAYROLL_PERSON_PREFIX } from "../../parser";

interface Payment {
  recipient: string;
  amountCents: number;
}

export function remainingPayrollPayment(
  recipient: string,
  due: number,
  wages: number,
  payments: readonly Payment[],
): number {
  const wageRecipient =
    recipient === "NET_WAGES_PAYABLE" ||
    recipient.startsWith(PAYROLL_PERSON_PREFIX);
  let recipientPaid = 0;
  let wagesPaid = 0;
  for (const payment of payments) {
    if (payment.recipient === recipient) {
      recipientPaid += payment.amountCents;
    }
    if (
      wageRecipient &&
      (payment.recipient === "NET_WAGES_PAYABLE" ||
        payment.recipient.startsWith(PAYROLL_PERSON_PREFIX))
    ) {
      wagesPaid += payment.amountCents;
    }
  }
  return Math.max(
    0,
    Math.min(due - recipientPaid, wageRecipient ? wages - wagesPaid : due),
  );
}
