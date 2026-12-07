import "server-only";

import { and, desc, eq, inArray, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { ledgerEntryStatuses, LineType } from "@/chart-of-accounts/enum";
import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";

import { bankStatementLines, bankStatements } from "./db";
import { nextStatementDay, statementMovement } from "./statement-balances";
import type { StatementBalances, StatementSourceRow } from "./statement-format";

export class BankStatementRepository {
  static async list(
    reader: Pick<typeof db, "select">,
    companyId: string,
    accountId: string,
  ): Promise<(typeof bankStatements.$inferSelect)[]> {
    return reader
      .select()
      .from(bankStatements)
      .where(
        and(
          eq(bankStatements.companyId, companyId),
          eq(bankStatements.accountId, accountId),
        ),
      )
      .orderBy(desc(bankStatements.startDate));
  }

  static async prepare(
    tx: LedgerTransaction,
    companyId: string,
    accountId: string,
    statements: StatementBalances[],
    rows: ReadonlyArray<StatementSourceRow & { transactionId: string }>,
  ): Promise<
    | {
        periods: Array<StatementBalances & { id: string; isNew: boolean }>;
        lineStatementIds: Map<string, string>;
      }
    | { error: "balanceOverlap" | "balanceContinuity" }
  > {
    const stored = await this.list(tx, companyId, accountId);
    const periods: Array<StatementBalances & { id: string; isNew: boolean }> =
      [];
    const lineStatementIds = new Map<string, string>();
    for (const statement of statements) {
      const blocking = [...stored, ...periods].find(
        (period) =>
          statement.startDate <= period.endDate &&
          period.startDate <= statement.endDate,
      );
      const members = rows.filter(
        ({ bookedDate }) =>
          bookedDate >= statement.startDate && bookedDate <= statement.endDate,
      );
      if (blocking) {
        if (
          periods.some(({ id }) => id === blocking.id) ||
          blocking.startDate !== statement.startDate ||
          blocking.endDate !== statement.endDate ||
          blocking.currency !== statement.currency ||
          blocking.openingBalance !== statement.openingBalance ||
          blocking.closingBalance !== statement.closingBalance
        ) {
          return { error: "balanceOverlap" };
        }
        const linked = await tx
          .select({ transactionId: bankStatementLines.transactionId })
          .from(bankStatementLines)
          .where(
            and(
              eq(bankStatementLines.statementId, blocking.id),
              eq(bankStatementLines.companyId, companyId),
              eq(bankStatementLines.accountId, accountId),
            ),
          );
        const existingIds = new Set(
          linked.map(({ transactionId }) => transactionId),
        );
        if (
          existingIds.size !== members.length ||
          !members.every(({ transactionId }) => existingIds.has(transactionId))
        ) {
          return { error: "balanceOverlap" };
        }
      }
      for (const prior of [...stored, ...periods]) {
        if (
          prior.currency === statement.currency &&
          ((nextStatementDay(prior.endDate) === statement.startDate &&
            prior.closingBalance !== statement.openingBalance) ||
            (nextStatementDay(statement.endDate) === prior.startDate &&
              statement.closingBalance !== prior.openingBalance))
        ) {
          return { error: "balanceContinuity" };
        }
      }
      const id = blocking?.id ?? crypto.randomUUID();
      periods.push({ ...statement, id, isNew: !blocking });
      for (const { transactionId } of members) {
        lineStatementIds.set(transactionId, id);
      }
    }
    return { periods, lineStatementIds };
  }

  static async ledgerComparison(
    statement: typeof bankStatements.$inferSelect,
  ): Promise<{
    movement: string;
    ledgerOpening: string;
    ledgerClosing: string;
    openingDifference: string;
    closingDifference: string;
  }> {
    const start = new Date(statement.startDate);
    const end = nextAccountingDay(new Date(statement.endDate));
    const signedAmount = sql`case when ${journalEntryLines.type} = ${LineType.DEBIT}
      then ${journalEntryLines.amount} else -${journalEntryLines.amount} end`;
    const opening = sql`coalesce(sum(${signedAmount}) filter (where ${journalEntries.date} < ${start.toISOString()}::timestamp), 0)`;
    const closing = sql`coalesce(sum(${signedAmount}), 0)`;
    const [balance] = await db
      .select({
        ledgerOpening: sql<string>`round(${opening}, 4)::text`,
        ledgerClosing: sql<string>`round(${closing}, 4)::text`,
        openingDifference: sql<string>`round(${statement.openingBalance}::numeric - ${opening}, 4)::text`,
        closingDifference: sql<string>`round(${statement.closingBalance}::numeric - ${closing}, 4)::text`,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .where(
        and(
          eq(journalEntries.companyId, statement.companyId),
          eq(journalEntryLines.accountId, statement.accountId),
          eq(journalEntryLines.currency, statement.currency),
          inArray(journalEntries.status, ledgerEntryStatuses),
          lt(journalEntries.date, end),
        ),
      );
    return { ...balance, movement: statementMovement(statement) };
  }
}
