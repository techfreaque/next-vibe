/**
 * Mails already recorded for this mailbox: `pending` still wait for a
 * review and are never read again; `billed` already produced a bill and are
 * only read again to retry the processed flag.
 */
export interface RecordedBillUids {
  pending: ReadonlySet<number>;
  billed: ReadonlySet<number>;
}

/**
 * The uids one run reads: new mail first (oldest first), then billed mail
 * whose processed flag is still missing. Without this order a mailbox that
 * refuses the flag fills every run with the same already billed mail and
 * never reaches anything newer.
 */
export function pickBillMailboxUids(
  matches: readonly (readonly number[])[],
  recorded: RecordedBillUids | undefined,
  limit: number,
): number[] {
  const usable = [...new Set(matches.flat())].filter(
    (uid) =>
      Number.isSafeInteger(uid) && uid > 0 && !recorded?.pending.has(uid),
  );
  const billed = (uid: number): number => (recorded?.billed.has(uid) ? 1 : 0);
  return usable
    .toSorted((left, right) => billed(left) - billed(right) || left - right)
    .slice(0, limit);
}
