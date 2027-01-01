import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes, journalEntryLines } from "@/chart-of-accounts/db";
import { JournalSourceType, LineType } from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import {
  loadSupplierBankNames,
  normalizeBankText,
  type SupplierBankNames,
  supplierOfBankLine,
} from "@/contacts/bank-names";

import { bankStatementLines, bankStatementLineSplits } from "../db";
import { bankUnits } from "./plan";
import { resolveBankLineSettlementAccount } from "./private-settlement";

/** Earlier bookings a counterparty needs before new lines follow them. */
export const LEARNED_BOOKING_MIN_HISTORY = 2;
const LEARNED_BOOKING_HISTORY_WINDOW = 20;
/** Days between the two bank lines of one transfer. */
const OWN_TRANSFER_MAX_DAYS = 4;

export interface LearnedHistoryRow {
  splitCount: number;
  accountSplits: number;
  accountId: string | null;
}

/**
 * The one account every earlier booking of this counterparty went to, or
 * undefined when the history is too short or not unanimous. A line that was
 * matched to a document, split across accounts or booked elsewhere even once
 * keeps every new line in review.
 */
export function learnedAccount(
  history: readonly LearnedHistoryRow[],
): string | undefined {
  if (history.length < LEARNED_BOOKING_MIN_HISTORY) {
    return undefined;
  }
  const accounts = new Set<string>();
  for (const row of history) {
    if (row.splitCount !== 1 || row.accountSplits !== 1 || !row.accountId) {
      return undefined;
    }
    accounts.add(row.accountId);
  }
  return accounts.size === 1 ? [...accounts][0] : undefined;
}

export function normalizeCounterparty(
  value: string | null | undefined,
): string | undefined {
  const name = value?.trim().toLowerCase();
  return name ? name : undefined;
}

/** One spelling per person: banks drop umlauts, case and punctuation. */
function counterpartyKey(value: string | null): string {
  return (value ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]/gu, "");
}

/**
 * The other bank line of a transfer between two accounts of the company: the
 * opposite amount on another account, with the account holder as counterparty
 * on both sides. "open" when it is not booked yet, null when there is none.
 */
async function findOwnTransfer(
  tx: LedgerTransaction,
  line: typeof bankStatementLines.$inferSelect,
): Promise<{ accountId: string | undefined } | "open" | null> {
  const key = counterpartyKey(line.counterparty);
  const others = await tx
    .select({
      counterparty: bankStatementLines.counterparty,
      booked: sql<boolean>`${bankStatementLines.matchedAt} is not null`,
      splitCount: sql<number>`count(${bankStatementLineSplits.id})::int`,
      accountSplits: sql<number>`count(${bankStatementLineSplits.id}) filter (where ${bankStatementLineSplits.targetType} = 'account')::int`,
      accountId: sql<
        string | null
      >`min(${bankStatementLineSplits.accountId}::text)`,
    })
    .from(bankStatementLines)
    .leftJoin(
      bankStatementLineSplits,
      eq(bankStatementLineSplits.bankStatementLineId, bankStatementLines.id),
    )
    .where(
      and(
        eq(bankStatementLines.companyId, line.companyId),
        ne(bankStatementLines.accountId, line.accountId),
        eq(bankStatementLines.currency, line.currency),
        sql`${bankStatementLines.amount} = -(${line.amount}::numeric)`,
        sql`abs(${bankStatementLines.bookedDate} - ${line.bookedDate}::date) <= ${OWN_TRANSFER_MAX_DAYS}`,
      ),
    )
    .groupBy(bankStatementLines.id);
  const sides = others.filter(
    ({ counterparty }) => counterpartyKey(counterparty) === key,
  );
  if (sides.length === 0) {
    return null;
  }
  const booked = sides.filter((side) => side.booked);
  if (booked.length === 0) {
    return "open";
  }
  const accounts = new Set(
    booked.map((side) =>
      side.splitCount === 1 && side.accountSplits === 1 ? side.accountId : null,
    ),
  );
  const [accountId] = accounts;
  return {
    accountId: accounts.size === 1 ? (accountId ?? undefined) : undefined,
  };
}

interface EarlierBooking extends LearnedHistoryRow {
  counterparty: string | null;
  description: string | null;
}

/**
 * Where this counterparty was booked before. Each bank spells a supplier its
 * own way, so a spelling with too little history of its own follows the
 * payments to the same supplier under its other names.
 */
async function learnedTarget(
  tx: LedgerTransaction,
  line: typeof bankStatementLines.$inferSelect,
  name: string,
  outgoing: boolean,
  suppliers: readonly SupplierBankNames[],
): Promise<string | undefined> {
  const earlier = async (belongs: SQL | undefined): Promise<EarlierBooking[]> =>
    await tx
      .select({
        counterparty: bankStatementLines.counterparty,
        description: bankStatementLines.description,
        splitCount: sql<number>`count(${bankStatementLineSplits.id})::int`,
        accountSplits: sql<number>`count(${bankStatementLineSplits.id}) filter (where ${bankStatementLineSplits.targetType} = 'account')::int`,
        accountId: sql<
          string | null
        >`min(${bankStatementLineSplits.accountId}::text)`,
      })
      .from(bankStatementLines)
      .leftJoin(
        bankStatementLineSplits,
        eq(bankStatementLineSplits.bankStatementLineId, bankStatementLines.id),
      )
      .where(
        and(
          eq(bankStatementLines.companyId, line.companyId),
          ne(bankStatementLines.id, line.id),
          isNotNull(bankStatementLines.matchedAt),
          belongs,
          outgoing
            ? lt(bankStatementLines.amount, "0")
            : gt(bankStatementLines.amount, "0"),
        ),
      )
      .groupBy(bankStatementLines.id)
      .orderBy(desc(bankStatementLines.bookedDate))
      .limit(LEARNED_BOOKING_HISTORY_WINDOW);

  const sameSpelling = await earlier(
    sql`lower(btrim(${bankStatementLines.counterparty})) = ${name}`,
  );
  if (sameSpelling.length >= LEARNED_BOOKING_MIN_HISTORY) {
    return learnedAccount(sameSpelling);
  }
  const supplier = supplierOfBankLine(suppliers, line);
  if (!supplier) {
    return undefined;
  }
  const text = sql`lower(concat_ws(' ', ${bankStatementLines.counterparty}, ${bankStatementLines.description}))`;
  const sameSupplier = await earlier(
    or(
      ...supplier.names.map(
        (known) => sql`position(${normalizeBankText(known)} in ${text}) > 0`,
      ),
    ),
  );
  return learnedAccount(
    sameSupplier.filter(
      (row) => supplierOfBankLine(suppliers, row)?.id === supplier.id,
    ),
  );
}

/**
 * Books newly imported bank lines the way the company booked the same
 * counterparty before: same direction, one account, at least two earlier
 * bookings and no exception. Runs after document matching, so open invoices
 * and bills always win. The second line of a transfer between two own accounts
 * follows its first line instead, so the transfer closes on one account.
 */
export async function bookLearnedCounterparties(
  tx: LedgerTransaction,
  scope: {
    companyId: string;
    accountId: string;
    userId: string;
    transactionIds: string[];
    logger: EndpointLogger;
  },
): Promise<number> {
  if (scope.transactionIds.length === 0) {
    return 0;
  }
  const lines = await tx
    .select()
    .from(bankStatementLines)
    .where(
      and(
        eq(bankStatementLines.companyId, scope.companyId),
        eq(bankStatementLines.accountId, scope.accountId),
        inArray(bankStatementLines.transactionId, scope.transactionIds),
        isNull(bankStatementLines.matchedJournalLineId),
        isNull(bankStatementLines.matchedAt),
        isNull(bankStatementLines.adjustmentJournalEntryId),
      ),
    )
    .orderBy(bankStatementLines.bookedDate, bankStatementLines.id)
    .for("update");

  const suppliers = await loadSupplierBankNames(tx, scope.companyId);
  let booked = 0;
  for (const line of lines) {
    const name = normalizeCounterparty(line.counterparty);
    const units = bankUnits(line.amount);
    if (!name || !units || units === BigInt(0)) {
      continue;
    }
    const outgoing = units < BigInt(0);
    const transfer = await findOwnTransfer(tx, line);
    const targetId =
      transfer === null || transfer === "open"
        ? await learnedTarget(tx, line, name, outgoing, suppliers)
        : transfer.accountId;
    if (!targetId || targetId === line.accountId) {
      continue;
    }
    const settlement = await resolveBankLineSettlementAccount(
      tx,
      scope.companyId,
      line.accountId,
      outgoing,
    );
    if (!settlement || targetId === settlement.accountId) {
      continue;
    }
    const [target] = await tx
      .select()
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.id, targetId),
          eq(accountNodes.companyId, scope.companyId),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      )
      .limit(1);
    if (!target) {
      continue;
    }
    const amount = Math.abs(Number(units)) / 10_000;
    const entryId = await postJournalEntry(
      {
        companyId: scope.companyId,
        date: new Date(`${line.bookedDate}T00:00:00Z`),
        description: `Bank split reconciliation: ${line.transactionId}`,
        sourceType: JournalSourceType.BANK_RECONCILIATION,
        sourceId: line.id,
        postedByUserId: scope.userId,
        lines: [
          {
            accountNodeId: settlement.accountId,
            subtype: settlement.subtype,
            type: outgoing ? LineType.CREDIT : LineType.DEBIT,
            amount,
            currency: line.currency,
            description: `Bank split ${line.transactionId}`,
          },
          {
            accountNodeId: target.id,
            subtype: target.subtype,
            type: outgoing ? LineType.DEBIT : LineType.CREDIT,
            amount,
            currency: line.currency,
            description: target.name,
          },
        ],
        logger: scope.logger,
      },
      tx,
    );
    if (!entryId) {
      continue;
    }
    const [bankLeg] = await tx
      .select({ id: journalEntryLines.id })
      .from(journalEntryLines)
      .where(
        and(
          eq(journalEntryLines.journalEntryId, entryId),
          eq(journalEntryLines.accountId, settlement.accountId),
        ),
      )
      .limit(1);
    await tx.insert(bankStatementLineSplits).values({
      bankStatementLineId: line.id,
      companyId: scope.companyId,
      targetType: "account",
      accountId: target.id,
      amount: line.amount,
      createdJournalEntryId: entryId,
      createdByUserId: scope.userId,
    });
    await tx
      .update(bankStatementLines)
      .set({
        matchedAt: new Date(),
        matchedByUserId: scope.userId,
        matchedJournalLineId: bankLeg?.id ?? null,
        adjustmentJournalEntryId: bankLeg ? null : entryId,
        matchKind: "split",
      })
      .where(eq(bankStatementLines.id, line.id));
    booked++;
  }
  return booked;
}
