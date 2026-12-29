/**
 * Visitor facts: one small row per lead with everything the acquisition report
 * counts. The report opened in 10 to 13 seconds because it worked these values
 * out from the wide source tables for every visitor and every number.
 * `VisitorFactsRepository` fills it; nothing else writes here.
 */

import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";

import { BotFamilyDB } from "../enum";

export const visitorFacts = pgTable(
  "visitor_facts",
  {
    leadId: uuid("lead_id")
      .primaryKey()
      .references(() => leads.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull(),
    country: text("country"),
    localeCountry: text("locale_country"),
    browserLanguage: text("browser_language"),
    browserLanguages: text("browser_languages"),
    device: text("device"),
    browser: text("browser"),
    os: text("os"),
    botFamily: text("bot_family", { enum: BotFamilyDB }).notNull(),
    ipPrefix: text("ip_prefix"),
    uaFingerprint: text("ua_fp"),
    channelType: text("channel_type"),
    channel: text("channel"),
    source: text("source"),
    medium: text("medium"),
    campaign: text("campaign"),
    referrerHost: text("referrer_host"),
    landingPath: text("landing_path"),
    refCode: text("ref_code"),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    emailVerified: boolean("email_verified").notNull(),
    signedUpAt: timestamp("signed_up_at"),
    firstChatAt: timestamp("first_chat_at"),
    leadFirstChatAt: timestamp("lead_first_chat_at"),
    firstPaidAt: timestamp("first_paid_at"),
  },
  (table) => [
    index("idx_visitor_facts_created_at").on(table.createdAt),
    index("idx_visitor_facts_user_id").on(table.userId),
  ],
);
