import { and, isNull } from "drizzle-orm";

import { bankStatementLines } from "../db";

/** A bank line that no booking and no person has settled yet. */
export const openBankLine = and(
  isNull(bankStatementLines.matchedJournalLineId),
  isNull(bankStatementLines.matchedAt),
);
