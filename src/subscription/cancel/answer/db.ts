/**
 * One row per cancellation a customer asked for, and what they answered. The
 * plan's own row only knows the current state and forgets it when the plan
 * goes on.
 */

import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { chatThreads } from "next-vibe/agent/chat/db";
import { users } from "next-vibe/identity/user/db";

import { subscriptions } from "@/subscription/db";
import {
  BillingIntervalDB,
  CancellationReasonDB,
  CancellationSourceDB,
  SubscriptionPlanDB,
} from "@/subscription/enum";

import type { AskedReason } from "./reasons";

/** One answer to the follow-up. */
export interface FollowUpChoice {
  /** A model id, the name of another AI or a key of the choices. */
  value: string;
  /** What an answer of this model cost the customer, in credits. */
  credits?: number;
}

export const CANCELLATION_ANSWER_VIA = ["page", "mail", "provider"] as const;

export const subscriptionCancellations = pgTable(
  "subscription_cancellations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subscriptionId: uuid("subscription_id")
      .notNull()
      .references(() => subscriptions.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    planId: text("plan_id", { enum: SubscriptionPlanDB }).notNull(),
    billingInterval: text("billing_interval", {
      enum: BillingIntervalDB,
    }).notNull(),
    source: text("source", { enum: CancellationSourceDB }),
    canceledAt: timestamp("canceled_at", { withTimezone: true }).notNull(),
    /** In the order they were picked. */
    reasons: jsonb("reasons").$type<AskedReason[]>().notNull().default([]),
    /** The reason the one further question belonged to. */
    followUpReason: text("follow_up_reason", { enum: CancellationReasonDB }),
    followUpChoices: jsonb("follow_up_choices")
      .$type<FollowUpChoice[]>()
      .notNull()
      .default([]),
    /** The customer's own words. */
    followUpText: text("follow_up_text"),
    /** The one chat they allowed us to read. */
    threadId: uuid("thread_id").references(() => chatThreads.id, {
      onDelete: "set null",
    }),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    answeredVia: text("answered_via", { enum: CANCELLATION_ANSWER_VIA }),
    /** The plan was kept or bought again. */
    closedAt: timestamp("closed_at", { withTimezone: true }),
    /** The operator mail with this answer went out. */
    reportedAt: timestamp("reported_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("uq_subscription_cancellations_open")
      .on(table.subscriptionId)
      .where(sql`${table.closedAt} IS NULL`),
    index("idx_subscription_cancellations_user").on(table.userId),
    index("idx_subscription_cancellations_at").on(table.canceledAt),
  ],
);

export type SubscriptionCancellation =
  typeof subscriptionCancellations.$inferSelect;
