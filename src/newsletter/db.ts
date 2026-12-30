/**
 * Newsletter Database Schema
 * Newsletter subscription management
 */

import { isNull, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { LanguagesArr } from "next-vibe/core/i18n/core/config";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { companies } from "@/companies/db";

import {
  NewsletterSubscriptionStatus,
  NewsletterSubscriptionStatusDB,
} from "./enum";

/**
 * Newsletter subscriptions table schema
 * Stores newsletter subscription information
 */
export const newsletterSubscriptions = pgTable(
  "newsletter_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").references(() => companies.id, {
      onDelete: "restrict",
    }),
    email: text("email").notNull().unique(),
    language: text("language", { enum: LanguagesArr }),
    name: text("name"),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    // Lead that claimed this subscription. The free-credit newsletter bonus lands
    // on the pool that contains this lead (one email -> one lead -> one pool).
    leadId: uuid("lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    status: text("status", { enum: NewsletterSubscriptionStatusDB })
      .notNull()
      .default(NewsletterSubscriptionStatus.SUBSCRIBED),
    preferences: jsonb("preferences").default("[]"),
    subscriptionDate: timestamp("subscription_date", { withTimezone: true })
      .notNull()
      .defaultNow(),
    unsubscribedDate: timestamp("unsubscribed_date", { withTimezone: true }),
    lastEmailSentDate: timestamp("last_email_sent_date", {
      withTimezone: true,
    }),
    bounceCount: text("bounce_count").default("0"),
    source: text("source").default("website"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    // Double opt-in: token mailed in the welcome email; confirmedAt set when clicked.
    // Newsletter delivery does not wait on it - only the free-credit bonus does.
    confirmationToken: text("confirmation_token").unique(),
    marketingConsent: boolean("marketing_consent").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("newsletter_subscriptions_platform_email_idx")
      .on(table.email)
      .where(isNull(table.companyId)),
    uniqueIndex("newsletter_subscriptions_company_email_idx")
      .on(table.companyId, sql`lower(btrim(${table.email}))`)
      .where(sql`${table.companyId} is not null`),
    check(
      "newsletter_subscriptions_company_readers",
      sql`${table.companyId} is null or (${table.userId} is null and ${table.leadId} is null and ${table.confirmationToken} is null)`,
    ),
    // Free-credit bonus lookup: "does this pool own a confirmed subscription?"
    index("idx_newsletter_subscriptions_lead_id").on(table.leadId),
    index("idx_newsletter_subscriptions_user_id").on(table.userId),
  ],
);

/**
 * Newsletter campaigns table schema
 * Stores information about newsletter campaigns
 */
export const newsletterCampaigns = pgTable("newsletter_campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id").references(() => companies.id, {
    onDelete: "restrict",
  }),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at"),
  scheduledFor: timestamp("scheduled_for"),
  recipientCount: text("recipient_count").default("0"),
  openCount: text("open_count").default("0"),
  clickCount: text("click_count").default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** Older rows and platform subscriptions belong to the unbottled.ai newsletter. */
export const platformNewsletterSubscription = isNull(
  newsletterSubscriptions.companyId,
);

/**
 * Newsletter campaign events table schema
 * Tracks events related to newsletter campaigns (opens, clicks, etc.)
 */
export const newsletterEvents = pgTable("newsletter_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  subscriptionId: uuid("subscription_id")
    .notNull()
    .references(() => newsletterSubscriptions.id),
  campaignId: uuid("campaign_id").references(() => newsletterCampaigns.id),
  eventType: text("event_type").notNull(), // open, click, bounce, complaint, etc.
  eventData: jsonb("event_data"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Schemas for validation with Zod
export const selectNewsletterSubscriptionSchema = createSelectSchema(
  newsletterSubscriptions,
);
export const insertNewsletterSubscriptionSchema = createInsertSchema(
  newsletterSubscriptions,
);
export const selectNewsletterCampaignSchema =
  createSelectSchema(newsletterCampaigns);
export const insertNewsletterCampaignSchema =
  createInsertSchema(newsletterCampaigns);
export const selectNewsletterEventSchema = createSelectSchema(newsletterEvents);
export const insertNewsletterEventSchema = createInsertSchema(newsletterEvents);

// Type definitions
export type NewsletterSubscription = z.infer<
  typeof selectNewsletterSubscriptionSchema
>;
export type NewNewsletterSubscription = z.infer<
  typeof insertNewsletterSubscriptionSchema
>;
export type NewsletterCampaign = z.infer<typeof selectNewsletterCampaignSchema>;
export type NewNewsletterCampaign = z.infer<
  typeof insertNewsletterCampaignSchema
>;
export type NewsletterEvent = z.infer<typeof selectNewsletterEventSchema>;
export type NewNewsletterEvent = z.infer<typeof insertNewsletterEventSchema>;
