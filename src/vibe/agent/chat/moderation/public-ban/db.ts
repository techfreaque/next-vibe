import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { PublicBanActorDB, PublicBanReasonDB } from "./enum";

export const chatPublicBans = pgTable(
  "chat_public_bans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Keep the audit even if a target or moderator account is deleted.
    subjectId: uuid("subject_id").notNull(),
    accountIds: uuid("account_ids").array().notNull(),
    // Also covers accounts that link to the subject after the ban.
    includeLinkedAccounts: boolean("include_linked_accounts")
      .default(false)
      .notNull(),
    reason: text("reason", { enum: PublicBanReasonDB }).notNull(),
    note: text("note").notNull(),
    until: timestamp("until", { withTimezone: true }),
    bannedAt: timestamp("banned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    bannedById: uuid("banned_by_id").notNull(),
    bannedByRole: text("banned_by_role", { enum: PublicBanActorDB }).notNull(),
    liftedAt: timestamp("lifted_at", { withTimezone: true }),
    liftedById: uuid("lifted_by_id"),
    liftedByRole: text("lifted_by_role", { enum: PublicBanActorDB }),
  },
  (table) => [
    index("chat_public_bans_accounts_idx").using("gin", table.accountIds),
    check(
      "chat_public_bans_has_subject",
      sql`${table.subjectId} = ANY(${table.accountIds})`,
    ),
  ],
);
