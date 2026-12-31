export function outstandingSaleAmount(
  total: number,
  payments: readonly { amount: number; change: number | null }[],
): number {
  const received = payments.reduce(
    (sum, payment) =>
      sum +
      Math.round(payment.amount * 10_000) -
      Math.round((payment.change ?? 0) * 10_000),
    0,
  );
  return Math.max(0, Math.round(total * 10_000) - received) / 10_000;
}

export function cashChangeDue(
  tendered: number,
  total: number,
  payments: readonly { amount: number; change: number | null }[],
): number {
  const outstanding = Math.round(
    outstandingSaleAmount(total, payments) * 10_000,
  );
  return Math.max(0, Math.round(tendered * 10_000) - outstanding) / 10_000;
}
