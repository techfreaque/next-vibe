/**
 * Intercompany elimination arithmetic, pure. Amounts are integer cents in
 * each company's functional currency, debit positive.
 */

export interface LinkBalance {
  companyId: string;
  partnerCompanyId: string;
  currency: string;
  /** Net intercompany position towards the partner: receivable minus payable. */
  netCents: number;
}

export type PairStatus = "matched" | "mismatch" | "linkMissing" | "currency";

export interface PairResult {
  companyId: string;
  partnerCompanyId: string;
  currency: string;
  companyNetCents: number;
  partnerNetCents: number | null;
  differenceCents: number | null;
  status: PairStatus;
}

/**
 * One row per company pair with a link on at least one side. Both views of
 * the same balance must cancel out: A's receivable from B is B's payable to
 * A. The pair is listed once, from the company with the smaller id.
 */
export function pairPositions(balances: readonly LinkBalance[]): PairResult[] {
  const byKey = new Map(
    balances.map((row) => [`${row.companyId}|${row.partnerCompanyId}`, row]),
  );
  const seen = new Set<string>();
  const rows: PairResult[] = [];
  for (const row of balances) {
    const [first, second] = [row.companyId, row.partnerCompanyId].toSorted();
    const pairKey = `${first}|${second}`;
    if (seen.has(pairKey)) {
      continue;
    }
    seen.add(pairKey);
    const left = byKey.get(`${first}|${second}`);
    const right = byKey.get(`${second}|${first}`);
    const anchor = left ?? row;
    const other = left ? right : undefined;
    if (!other) {
      rows.push({
        companyId: anchor.companyId,
        partnerCompanyId: anchor.partnerCompanyId,
        currency: anchor.currency,
        companyNetCents: anchor.netCents,
        partnerNetCents: null,
        differenceCents: null,
        status: "linkMissing",
      });
      continue;
    }
    if (other.currency !== anchor.currency) {
      rows.push({
        companyId: anchor.companyId,
        partnerCompanyId: anchor.partnerCompanyId,
        currency: anchor.currency,
        companyNetCents: anchor.netCents,
        partnerNetCents: other.netCents,
        differenceCents: null,
        status: "currency",
      });
      continue;
    }
    const difference = anchor.netCents + other.netCents;
    rows.push({
      companyId: anchor.companyId,
      partnerCompanyId: anchor.partnerCompanyId,
      currency: anchor.currency,
      companyNetCents: anchor.netCents,
      partnerNetCents: other.netCents,
      differenceCents: difference,
      status: difference === 0 ? "matched" : "mismatch",
    });
  }
  return rows;
}

export interface AccountBalance {
  companyId: string;
  accountId: string;
  /** Debit-positive balance in cents. */
  balanceCents: number;
}

export interface EliminationLine {
  companyId: string;
  accountId: string;
  debitCents: number;
  creditCents: number;
}

/** Consolidation lines that bring every intercompany account to zero. */
export function balanceEliminations(
  balances: readonly AccountBalance[],
): EliminationLine[] {
  return balances
    .filter((row) => row.balanceCents !== 0)
    .map((row) => ({
      companyId: row.companyId,
      accountId: row.accountId,
      debitCents: row.balanceCents < 0 ? -row.balanceCents : 0,
      creditCents: row.balanceCents > 0 ? row.balanceCents : 0,
    }));
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}
