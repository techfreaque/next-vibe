/**
 * X: the connected account, our own posts and replies, what people wrote to
 * us, and what each request to X cost.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { XPostState, XPostStateDB } from "./enum";

/** One row: an instance posts as one account. */
export const xAccount = pgTable(
  "x_account",
  {
    id: integer("id").primaryKey().default(1),
    userId: text("user_id"),
    handle: text("handle"),
    /** Access and refresh token. X replaces both on every refresh. */
    tokensEncrypted: text("tokens_encrypted"),
    tokensExpireAt: timestamp("tokens_expire_at", { withTimezone: true }),
    connectedAt: timestamp("connected_at", { withTimezone: true }),
    /** The sign-in that is under way: hash of its state, and its verifier. */
    pendingState: text("pending_state"),
    pendingVerifier: text("pending_verifier"),
    pendingUntil: timestamp("pending_until", { withTimezone: true }),
    postsReadAt: timestamp("posts_read_at", { withTimezone: true }),
    repliesReadAt: timestamp("replies_read_at", { withTimezone: true }),
  },
  (table) => [check("x_account_single", sql`${table.id} = 1`)],
);

/** Posts by strangers that mention us or answer us. */
export const xMentions = pgTable(
  "x_mentions",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id").notNull(),
    authorId: text("author_id").notNull(),
    authorHandle: text("author_handle").notNull(),
    authorName: text("author_name").notNull(),
    text: text("text").notNull(),
    language: text("language"),
    writtenAt: timestamp("written_at", { withTimezone: true }).notNull(),
    /** They asked us to stop. X requires that we never answer them again. */
    optOut: boolean("opt_out").notNull().default(false),
    /** Read and closed without an answer. */
    doneAt: timestamp("done_at", { withTimezone: true }),
  },
  (table) => [
    index("x_mentions_conversation_idx").on(table.conversationId),
    index("x_mentions_author_idx").on(table.authorId),
    index("x_mentions_written_idx").on(table.writtenAt),
  ],
);

export const xPosts = pgTable(
  "x_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** What makes the post unique: the same key is never sent twice. */
    key: text("key").notNull().unique(),
    text: text("text").notNull(),
    link: text("link"),
    image: text("image"),
    replyToId: text("reply_to_id").references(() => xMentions.id),
    state: text("state", { enum: XPostStateDB })
      .notNull()
      .default(XPostState.DRAFT),
    xId: text("x_id").unique(),
    conversationId: text("conversation_id"),
    failure: text("failure"),
    views: integer("views"),
    likes: integer("likes"),
    replies: integer("replies"),
    reposts: integer("reposts"),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("x_posts_created_idx").on(table.createdAt),
    index("x_posts_reply_idx").on(table.replyToId),
  ],
);

export const xCharges = pgTable(
  "x_charges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    /** Millionths of a US dollar, by X's price list. */
    microUsd: integer("micro_usd").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("x_charges_created_idx").on(table.createdAt)],
);

export type XPost = typeof xPosts.$inferSelect;
export type XMention = typeof xMentions.$inferSelect;
