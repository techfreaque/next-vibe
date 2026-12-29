import { index, jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";

import type { BillDuplicateReport } from "../shared/duplicate-types";

export const billDuplicateReviewQueue = pgTable(
  "bill_duplicate_review_queue",
  {
    companyId: uuid("company_id")
      .primaryKey()
      .references(() => companies.id, { onDelete: "cascade" }),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull().defaultNow(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    report: jsonb("report").$type<BillDuplicateReport>(),
  },
  (table) => [
    index("bill_duplicate_review_due_idx").on(table.dueAt, table.companyId),
  ],
);
