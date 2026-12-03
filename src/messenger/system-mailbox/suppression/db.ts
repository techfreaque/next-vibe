import { sql } from "drizzle-orm";
import { check, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

export const systemMailboxSuppressionRules = pgTable(
  "system_mailbox_suppression_rules",
  {
    digest: text("digest").primaryKey(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    check(
      "system_mailbox_suppression_digest_format",
      sql`${table.digest} ~ '^[0-9a-f]{64}$'`,
    ),
  ],
);

export const selectSystemMailboxSuppressionRuleSchema = createSelectSchema(
  systemMailboxSuppressionRules,
);
export const insertSystemMailboxSuppressionRuleSchema = createInsertSchema(
  systemMailboxSuppressionRules,
);

export type SystemMailboxSuppressionRule = z.infer<
  typeof selectSystemMailboxSuppressionRuleSchema
>;
export type NewSystemMailboxSuppressionRule = z.infer<
  typeof insertSystemMailboxSuppressionRuleSchema
>;
