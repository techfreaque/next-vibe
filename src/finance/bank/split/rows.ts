import type { BankCandidatesResponse } from "../candidates/definition";
import { fitsLine } from "../shared/evidence";

export type SplitTargetType = "journal_line" | "invoice" | "bill" | "account";

export interface SplitRow {
  key: string;
  targetType: SplitTargetType;
  targetId: string;
  amount: string;
  description: string;
  /** Somebody typed this amount: choosing another bill keeps it. */
  typed?: boolean;
}

type Line = Pick<
  BankCandidatesResponse,
  "statementLine" | "documentCandidates"
>;

const round = (value: number): number => Math.round(value * 10_000) / 10_000;
const text = (value: number): string => (value ? String(round(value)) : "");

/** What the rows leave of the payment; the sign is that of the bank line. */
export function restOf(line: Line, rows: readonly SplitRow[]): number {
  return round(
    rows.reduce(
      (rest, { amount }) => rest - (Number(amount) || 0),
      Number(line.statementLine.amount),
    ),
  );
}

/** What one invoice or bill takes of `room`: all it has open, if that much is there. */
export function amountFor(
  line: Line,
  type: SplitTargetType,
  targetId: string,
  room: number,
): string {
  const paper = line.documentCandidates?.find(
    ({ documentType, id }) => documentType === type && id === targetId,
  );
  if (!paper) {
    return text(room);
  }
  const open = Number(paper.openAmount) * (type === "bill" ? -1 : 1);
  return text(
    Math.sign(open) === Math.sign(room) && Math.abs(open) > Math.abs(room)
      ? room
      : open,
  );
}

/** Money out mostly pays a supplier, money in comes from a customer. */
export function emptyRow(line: Line | undefined, room = 0): SplitRow {
  return {
    key: crypto.randomUUID(),
    targetType:
      Number(line?.statementLine.amount ?? 0) < 0 ? "bill" : "invoice",
    targetId: "",
    amount: text(room),
    description: "",
  };
}

/** The bills somebody came with, otherwise what the page of the line suggests. */
export function firstRows(
  line: Line,
  asked: readonly Partial<SplitRow>[] | undefined,
): SplitRow[] {
  const suggested = line.documentCandidates?.find(({ reasons }) =>
    fitsLine(reasons ?? []),
  );
  const wanted = asked?.some(({ targetId }) => targetId)
    ? asked
    : suggested
      ? [{ targetType: suggested.documentType, targetId: suggested.id }]
      : [{}];
  return wanted.reduce<SplitRow[]>((rows, row) => {
    const next = { ...emptyRow(line), ...row };
    return [
      ...rows,
      {
        ...next,
        description: next.description ?? "",
        amount:
          next.amount ||
          (next.targetId
            ? amountFor(
                line,
                next.targetType,
                next.targetId,
                restOf(line, rows),
              )
            : ""),
      },
    ];
  }, []);
}

export type SplitGap =
  | { reason: "target" | "amount" }
  | { reason: "rest" | "tooMuch"; amount: number };

/** Why the split cannot be saved yet; undefined when it can. */
export function splitGap(
  line: Line,
  rows: readonly SplitRow[],
): SplitGap | undefined {
  if (rows.some(({ targetId }) => !targetId)) {
    return { reason: "target" };
  }
  if (
    rows.some(
      ({ amount }) =>
        !/^-?(?:0|[1-9]\d{0,9})(?:\.\d{1,4})?$/u.test(amount) ||
        Number(amount) === 0,
    )
  ) {
    return { reason: "amount" };
  }
  const rest = restOf(line, rows);
  return rest === 0
    ? undefined
    : {
        reason:
          Math.sign(rest) === Math.sign(Number(line.statementLine.amount))
            ? "rest"
            : "tooMuch",
        amount: Math.abs(rest),
      };
}
