import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { StatementNoteStatus, StatementNoteStatusDB } from "./enum";
import type { ProfitDispositionResolution } from "./model";

export const financialStatementNotes = pgTable(
  "financial_statement_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    fiscalYear: integer("fiscal_year").notNull(),
    status: text("status", { enum: StatementNoteStatusDB })
      .notNull()
      .default(StatementNoteStatus.DRAFT),
    accountingPoliciesSummary: text("accounting_policies_summary")
      .notNull()
      .default(""),
    goingConcernNote: text("going_concern_note").notNull().default(""),
    subsequentEventsNote: text("subsequent_events_note"),
    contingentLiabilitiesNote: text("contingent_liabilities_note"),
    profitDispositionResolution: jsonb(
      "profit_disposition_resolution",
    ).$type<ProfitDispositionResolution | null>(),
    revision: integer("revision").notNull().default(1),
    updatedByUserId: uuid("updated_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("financial_statement_notes_company_year_unique").on(
      table.companyId,
      table.fiscalYear,
    ),
    index("financial_statement_notes_company_idx").on(table.companyId),
    check(
      "financial_statement_notes_revision_positive",
      sql`${table.revision} > 0`,
    ),
    check(
      "financial_statement_notes_year_valid",
      sql`${table.fiscalYear} BETWEEN 1900 AND 9999`,
    ),
  ],
);

export type FinancialStatementNoteRow =
  typeof financialStatementNotes.$inferSelect;
export type NewFinancialStatementNoteRow =
  typeof financialStatementNotes.$inferInsert;
