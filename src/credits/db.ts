/**
 * Credits Database Schema
 * Drizzle ORM schema definitions for credit system
 *
 * wallet-based architecture:
 * - credit_wallets: Single wallet per user or lead
 * - credit_packs: Purchased/subscription credit packs
 * - credit_transactions: Immutable audit log
 */

import { relations, sql } from "drizzle-orm";
import {
  customType,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { createRelationalDb } from "next-vibe/database/relational";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { CREDIT_DECIMAL_PLACES } from "@/credits/precision";

import { paymentTransactions } from "../payment/db";
import type { LedgerTurnTiming } from "../vibe/agent/ai-stream/repository/timing/turn-timing-schema";
import type { ImageUpscaleModelId } from "../vibe/agent/media/image-upscale/models";
import type { SoundEffectModelId } from "../vibe/agent/media/sound-effects/models";
import type { VoiceCloneModelId } from "../vibe/agent/media/text-to-speech/voices/clone-models";
import type { VideoUpscaleModelId } from "../vibe/agent/media/video-upscale/pricing";
import type {
  AnyModelId,
  ApiProvider,
  EmbeddingModelId,
} from "../vibe/agent/models/models";
import { CreditRevokeReasonDB } from "./admin-revoke/enum";
import type { ChargeWaiver } from "./charge-waiver";
import {
  CreditFundingTypeDB,
  CreditGrantReasonDB,
  CreditGrantSurfaceDB,
  CreditPackTypeDB,
  CreditTransactionTypeDB,
} from "./enum";
import type { ToolChargeAttribution } from "./tool-cost-providers";
import type { CreditUsageAttribution } from "./usage-channel";

/**
 * Custom numeric type that returns numbers instead of strings
 * Database: numeric(16, 6) - supports up to 9,999,999,999 credits
 * TypeScript: number - for calculations and type safety
 */
const numericNumber = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return `numeric(16, ${CREDIT_DECIMAL_PLACES})`;
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

/**
 * Typed Metadata for Credit Transactions
 * Each transaction type has specific metadata requirements
 */
export interface FreeGrantMetadata {
  reason: "initial_grant" | "admin_grant" | "monthly_reset" | "allowance_topup";
  freeCreditsRemaining: number;
  totalPoolFreeCredits?: number;
  /**
   * Set on every grant made under the current free tiers (see
   * FREE_GRANT_TIER_VERSION). Grants without it predate the 2026-11 tier cut.
   */
  tierVersion?: number;
  /** Pool tier when granted: "guest" | "account" | "accountNewsletter" */
  tier?: string;
  /**
   * Idempotency key, unique across transactions (uq_transactions_grant_key):
   * free:<pool>:<YYYY-MM>:<monthly|initial|topup-<cap>|recorded>
   */
  grantKey?: string;
  /**
   * Credits actually added to the wallets. A tier top-up's row states the full
   * tier step; linked devices may already hold part of it (history nets it out).
   */
  creditedAmount?: number;
}

export interface FreeResetMetadata {
  previousFreeCredits: number;
  newFreeCredits: number;
  daysSinceLastReset: number;
  previousPeriodStart?: string;
  newPeriodStart?: string;
  /**
   * Why the free credits were zeroed outside a monthly reset, e.g.
   * "anti_farming_revoke" (admin cleanup of a signup farm, 2026-11-27).
   */
  reason?: string;
  /** Account whose pool was revoked */
  userId?: string;
  /** Idempotency key (uq_transactions_grant_key) */
  grantKey?: string;
}

export interface PurchaseMetadata {
  /** Durable receipt for a paid invoice or support feedback grant (uq_transactions_grant_key). */
  grantKey?: string;
  bonusGrant?: true;
  /** Support ticket whose shipped work earned this grant. */
  supportTicketId?: string;
  sessionId?: string;
  /** Set (instead of sessionId) on a duplicate grant neutralised by the uq_packs_session_id migration */
  duplicateOfSessionId?: string;
  stripePaymentIntentId?: string;
  packQuantity?: number;
  totalPaid?: number;
  currency?: string;
}

export interface SubscriptionMetadata {
  subscriptionId: string;
  periodStart?: string;
  periodEnd?: string;
}

/**
 * How a model-usage charge was priced:
 * - upstream_cost: the provider's REAL per-step cost (OpenRouter usage.cost) x markup
 * - mixed: upstream cost for most steps, listed token price for steps that
 *   reported no cost (stream cut, provider omitted it)
 * - token_price: all steps were estimated from token counts and tariffs
 */
export type UsageBillingBasis = "upstream_cost" | "mixed" | "token_price";

export type UsageRequestType =
  | "chat-turn"
  | "headless-turn"
  | "cron-turn"
  | "compacting"
  | "gap-fill-bridge"
  | "describe-image"
  | "describe-video"
  | "describe-audio"
  | "v1";

/** Unmarked-up cost evidence for one HTTP attempt within a ledger debit. */
export interface UsageProviderRequest {
  id: string | null;
  host: string | null;
  usd: number;
  /** Position within one SDK call. Greater than one denotes a transport resend. */
  attempt: number;
  billingBasis:
    | "reported-cost"
    | "host-tariff"
    | "estimate"
    | "no-charge-evidence";
  status: number | null;
  endedBy:
    | "body"
    | "body-error"
    | "cancelled"
    | "transport-error"
    | "settlement";
  toolOutput: boolean;
  abortReason?: string;
  readErrorName?: string;
  upstreamModel?: string;
  startedAt?: number;
  endedAt?: number;
  settlementMultiplier?: number;
  /** Tokens and USD-per-million rates used to price this attempt. */
  tokens?: {
    input: number;
    output: number;
    reportedInput: number | null;
    reportedOutput: number | null;
    reportedTotal: number | null;
    reasoning: number | null;
    cacheRead: number;
    cacheWrite: number;
    estimatedInput: boolean;
    estimatedOutput: boolean;
  };
  tariff?: {
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
  };
}

/** Upstream cost of a model-usage charge, stored for finance reconciliation. */
export interface UsageUpstreamCost {
  /** Real upstream cost in USD reported by the provider (no markup). */
  upstreamCostUsd: number;
  /** Listed-token-price USD for steps that reported no real cost (no markup). */
  fallbackCostUsd: number;
  /** Upstream endpoint that served the last step (e.g. "Parasail"). */
  upstreamProvider: string | null;
  billingBasis: UsageBillingBasis;
  /**
   * Part of the cost of a request that was cut off which the person does not
   * pay for (USD, no markup, inside the two costs above): the provider billed
   * or is likely to bill more than a finished answer with the same text.
   */
  cutOffCarriedUsd?: number;
  /**
   * Part of the cost (USD, no markup, inside the two costs above) that lies
   * over the price shown for the model: we sent the request to a dearer host
   * and the person pays the shown price (ai-stream/providers/routing/shown-price.ts).
   */
  shownPriceCarriedUsd?: number;
  /**
   * Why nobody pays this charge. The ledger row has amount 0, the full cost
   * and this reason; the cost is ours (`absorbedCostUsd`).
   */
  waived?: ChargeWaiver;
  requestType?: UsageRequestType;
  providerRequests?: UsageProviderRequest[];
  /** Gab quota credits reported for each request in this charge. */
  gabQuotaCredits?: number[];
  /**
   * Chat turn debit: per-attempt route and first-output timing of the turn.
   * Incognito turns store no message, so this is their only latency record.
   */
  turnTiming?: LedgerTurnTiming;
  /**
   * Chat turn debit: the live turn meter at settlement next to what the turn
   * is charged, and the turn's credit limit (loop/turn-meter.ts).
   */
  turnMeter?: {
    turnCreditsUsed: number;
    turnCreditsCharged: number;
    turnCreditLimit: number | null;
    includesEarlierTurns?: true;
  };
}

export interface UsageAttribution {
  modelId:
    | AnyModelId
    | EmbeddingModelId
    | VoiceCloneModelId
    | SoundEffectModelId
    | ImageUpscaleModelId
    | VideoUpscaleModelId
    | ToolChargeAttribution["modelId"];
  /** API that billed the instance, as distinct from an API's upstream endpoint. */
  apiProvider: ApiProvider | ToolChargeAttribution["apiProvider"];
  /** Provider request/job/generation ID for matching provider dashboard charges. */
  providerJobId?: string;
  /** All provider request/job IDs when one ledger debit spans multiple calls (e.g. multi-step chat, multi-chunk STT). */
  providerJobIds?: string[];
}

export interface UsageCacheTokens {
  cachedInputTokens: number;
  cacheWriteTokens: number;
}

interface UsageChargeMetadata
  extends Partial<UsageUpstreamCost>, Partial<UsageCacheTokens> {
  cost: number;
  /**
   * Listed credits nobody paid, repeated on each row of the charge: the pool
   * could not cover them, or the whole charge was waived (`waived`).
   */
  uncollectedCredits?: number;
  /**
   * ISO time of the debit when the database was away at delivery. The row's
   * createdAt is the delivery (kept-charge.ts).
   */
  bookedLateAt?: string;
  /** This row's share of the supplier cost absorbed by the platform. */
  absorbedCostUsd?: number;
  /** Reported USD, or the full reported plus catalog-priced cost for Venice. */
  upstreamCostUsd?: number;
  /** Catalog-priced part of upstreamCostUsd, already included in that total. */
  estimatedUpstreamCostUsd?: number;
  apiProvider?: UsageAttribution["apiProvider"];
  messageId?: string;
  /** Client thread UUID for usage incurred within an incognito chat. */
  threadId?: string;
  freeCreditsUsed?: number;
  packCreditsUsed?: number;
  /**
   * Lead (device) that spent the credits. Free credits are drawn from whichever
   * pool wallet holds them, so walletId alone does not say who used them.
   */
  actorLeadId?: string;
  /** Pool and account ids at the time this free debit counted toward the public cap. */
  publicCapPoolKey?: string;
  /** Digest of the wallet IDs and owners sharing this standalone guest allowance. */
  guestDebitWalletSetHash?: string;
  publicCapUserId?: string;
  /** Shared allowance keys and the simulated or enforced covered portion of this debit. */
  clusterPrefix?: string | null;
  clusterFingerprint?: string | null;
  clusterCredits?: number;
  /** Guest spend from the signup IP before signup, counted once against the account */
  signupCarryover?: boolean;
  /** ISO time up to which guest spend at the IP was carried (the account's createdAt) */
  carriedUntil?: string;
  /** Idempotency key (uq_transactions_grant_key), e.g. free:user:<id>:signup-carryover */
  grantKey?: string;
  /** Provider request/job/generation IDs when one debit spans multiple upstream calls. */
  providerJobIds?: string[];
}

export type UsageMetadata = UsageChargeMetadata &
  Partial<CreditUsageAttribution>;

export interface ExpiryMetadata {
  sessionId?: string;
  expiredPackId: string;
  expiredAmount: number;
  packType?: "subscription" | "permanent" | "bonus" | "earned";
  originalAmount: number;
  expiresAt?: string | null;
  expiredAt?: string | null;
}

export interface RefundMetadata {
  reason: string;
  originalTransactionId?: string;
  adminId?: string;
  /** Clawback: credits this revocation was meant to remove */
  revokedCredits?: number;
  /** Clawback: part of revokedCredits already spent — could not be removed (flag for review) */
  unrecoveredCredits?: number;
  /** Admin revoke-credits: why the credits were taken back (CreditRevokeReason) */
  revokeReason?: string;
  /** Admin revoke-credits: free-text context from the admin (refund id, ticket) */
  note?: string;
}

export interface TransferMetadata {
  fromLeadWallet: string;
  fromLeadId: string;
  mergedFreeCredits: number;
  mergedPackCredits?: number;
  reason: "lead_to_user_merge";
}

export interface ReferralEarningMetadata {
  /** Absent once the referred buyer deleted their account. */
  sourceUserId?: string;
  sourceUserEmail?: string;
  transactionId: string;
  commissionPercent: number;
  originalAmountCents: number;
}

export interface ReferralPayoutMetadata {
  payoutRequestId: string;
  currency: "BTC" | "USDC" | "CREDITS" | "PAYPAL";
  amountCents: number;
}

export type TransferredUsageMetadata = UsageMetadata & {
  transferredFrom: string;
  reason: "wallet_merge" | "orphaned_wallet_cleanup";
};

/**
 * Union type for all possible transaction metadata
 * STRICT: No fallback - each transaction must use correct typed metadata
 */
export type CreditTransactionMetadata =
  | FreeGrantMetadata
  | FreeResetMetadata
  | PurchaseMetadata
  | SubscriptionMetadata
  | UsageMetadata
  | ExpiryMetadata
  | RefundMetadata
  | TransferMetadata
  | TransferredUsageMetadata
  | ReferralEarningMetadata
  | ReferralPayoutMetadata;

/**
 * Pack metadata for tracking source
 */
export interface CreditPackMetadata {
  /** Grant idempotency key, unique across packs (uq_packs_session_id) */
  sessionId?: string;
  /** Duplicate grant neutralised by the uq_packs_session_id migration */
  duplicateOfSessionId?: string;
  subscriptionId?: string;
  adminId?: string;
  reason?: string;
  // For earned credits from referrals
  sourceUserId?: string;
  transactionId?: string;
}

/**
 * Credit Wallets Table
 * Single wallet per user OR lead (not both)
 *
 * ARCHITECTURE RULES:
 * 1. User wallets: ONLY paid credits (balance field)
 *    - freeCreditsRemaining always 0
 *    - Only authenticated users can purchase credits
 *
 * 2. Lead wallets: ONLY free credits
 *    - freeCreditsRemaining holds the pool's monthly free allowance (see free-allowance.ts)
 *    - balance always 0
 *    - Leads cannot purchase credits
 *
 * 3. Wallet Linking:
 *    - Lead-to-lead: via leadLeadLinks table
 *    - Lead-to-user: via userLeadLinks table
 *
 * 4. Free Credit Pool:
 *    - Monthly cap per pool: see FREE_CREDIT_ALLOWANCE / computeFreeAllowance (guest, account, account + confirmed newsletter)
 *      (FREE_CREDIT_ALLOWANCE in products, math in credits/free-allowance.ts)
 *    - Enforced at deduction time by tracking spending
 *
 * 5. Credit Deduction Priority:
 *    - Free credits from lead wallets (up to the pool allowance per period)
 *    - Paid credits from user wallet (expiring first, then permanent)
 */
export const creditWallets = pgTable(
  "credit_wallets",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Archived wallets have neither a user nor a lead owner.
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    leadId: uuid("lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    deletedUserRef: text("deleted_user_ref"),

    // Total balance from credit packs (subscription + permanent + bonus)
    // Both user and lead wallets can have paid credits
    balance: numericNumber("balance").notNull().default(0),

    // Free tier tracking (monthly allowance SHARED across the pool's linked leads)
    // CRITICAL: User wallets MUST have freeCreditsRemaining = 0 (enforced in repository)
    // CRITICAL: Lead wallets share ONE pool allowance across ALL linked leads
    freeCreditsRemaining: numericNumber("free_credits_remaining")
      .notNull()
      .default(20),
    freePeriodStart: timestamp("free_period_start").defaultNow().notNull(),
    freePeriodId: text("free_period_id")
      .notNull()
      .default(sql`to_char(NOW(), 'YYYY-MM')`),

    // Metadata
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    // Ensure one wallet per user
    unique("uq_wallet_user").on(table.userId),
    // Ensure one wallet per lead
    unique("uq_wallet_lead").on(table.leadId),
    // Fast lookups by user
    index("idx_wallet_user").on(table.userId),
    // Fast lookups by lead
    index("idx_wallet_lead").on(table.leadId),
    index("idx_wallet_deleted_user").on(table.deletedUserRef),
  ],
);

/**
 * Credit Packs Table
 * Purchased or subscription credit packs tied to wallets
 */
export const creditPacks = pgTable(
  "credit_packs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    walletId: uuid("wallet_id")
      .notNull()
      .references(() => creditWallets.id, { onDelete: "cascade" }),

    // Pack details
    originalAmount: numericNumber("original_amount").notNull(), // Initial amount purchased
    remaining: numericNumber("remaining").notNull(), // Current remaining credits
    type: text("type", { enum: CreditPackTypeDB }).notNull(),

    // Expiration (NULL = never expires)
    expiresAt: timestamp("expires_at"),

    // Source tracking
    source: text("source"), // 'stripe_subscription', 'stripe_purchase', 'admin_grant', etc.
    // Why an admin granted this pack (admin-add only, null elsewhere).
    grantReason: text("grant_reason", { enum: CreditGrantReasonDB }),

    // Metadata (typed)
    metadata: jsonb("metadata")
      .$type<CreditPackMetadata>()
      .notNull()
      .default({}),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    // Priority deduction: expiring soonest first (NULLS LAST for permanent)
    index("idx_packs_wallet_priority").on(table.walletId, table.expiresAt),
    // Fast lookup by wallet
    index("idx_packs_wallet").on(table.walletId),
    // Idempotency: one pack per grant key (Stripe/NOWPayments session,
    // renewal_<sub>_<periodEnd>, dispute-won:<id>, payout_<request>).
    // addUserCredits inserts with ON CONFLICT DO NOTHING against this index.
    uniqueIndex("uq_packs_session_id")
      .on(sql`(${table.metadata}->>'sessionId')`)
      .where(sql`(${table.metadata}->>'sessionId') IS NOT NULL`),
  ],
);

/**
 * Credit Transactions Table
 * Immutable audit log of all credit movements
 */
export const creditTransactions = pgTable(
  "credit_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    walletId: uuid("wallet_id")
      .notNull()
      .references(() => creditWallets.id, { onDelete: "cascade" }),

    // Transaction details
    amount: numericNumber("amount").notNull(), // Positive for additions, negative for usage
    balanceAfter: numericNumber("balance_after").notNull(), // Total balance after transaction
    type: text("type", {
      enum: CreditTransactionTypeDB,
    }).notNull(),

    // Context for usage transactions
    // The account paying for usage, even when its credits came from a lead wallet.
    spendingUserId: uuid("spending_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    modelId: text("model_id").$type<UsageAttribution["modelId"]>(),
    feature: text("feature"),
    messageId: uuid("message_id"),
    // Chat reply ID, separate from the ledger's charge ID. A relayed reply
    // can arrive after settlement, and deleting a chat must preserve the ledger.
    assistantMessageId: uuid("assistant_message_id"),
    // Provider request/job/generation ID (OpenRouter gen-*, ModelsLab id, Venice queue_id, fal request_id, etc.)
    providerJobId: text("provider_job_id"),

    // Reference to credit pack (for pack-specific transactions)
    packId: uuid("pack_id").references(() => creditPacks.id, {
      onDelete: "set null",
    }),

    // Period tracking for free credit transactions
    freePeriodId: text("free_period_id"),

    // Usage rows: which funding bucket paid this debit, stamped at write time
    // (the pack row can be deleted later, so pack_id alone is not enough).
    fundingType: text("funding_type", { enum: CreditFundingTypeDB }),
    // Admin grant reason: on the grant row and on usage paid from that pack,
    // so spend of refunds/compensation splits from gifts after the pack is gone.
    grantReason: text("grant_reason", { enum: CreditGrantReasonDB }),

    // Journal entry reference (set after accounting entry is posted)
    journalEntryId: uuid("journal_entry_id"),

    // Rich metadata (typed per transaction type)
    metadata: jsonb("metadata")
      .$type<CreditTransactionMetadata>()
      .notNull()
      .default({}),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    // Fast transaction history queries
    index("idx_transactions_wallet").on(table.walletId, table.createdAt),
    index("idx_transactions_spending_user")
      .on(table.spendingUserId, table.createdAt)
      .where(sql`${table.spendingUserId} IS NOT NULL`),
    // Query by transaction type
    index("idx_transactions_type").on(table.type, table.createdAt),
    // FK lookups when a pack is deleted (ON DELETE SET NULL)
    index("idx_transactions_pack").on(table.packId),
    index("idx_transactions_assistant_message_id")
      .on(table.assistantMessageId)
      .where(sql`${table.assistantMessageId} IS NOT NULL`),
    // Match provider dashboard charges back to our ledger rows
    index("idx_transactions_provider_job_id")
      .on(table.providerJobId)
      .where(sql`${table.providerJobId} IS NOT NULL`),
    // Free grants are idempotent per pool + month + kind (metadata.grantKey):
    // concurrent reads can never mint the same monthly grant twice.
    uniqueIndex("uq_transactions_grant_key")
      .on(sql`(${table.metadata}->>'grantKey')`)
      .where(sql`(${table.metadata}->>'grantKey') IS NOT NULL`),
  ],
);

/**
 * One durable receipt per exact guest debit reversal. The debit and wallet IDs
 * are retained even if the credit ledger is later deleted. Identity links can
 * be detached on erasure without reopening the original debit for reversal.
 */
export const creditGuestDebitReversals = pgTable(
  "credit_guest_debit_reversals",
  {
    originalDebitId: uuid("original_debit_id").primaryKey(),
    walletId: uuid("wallet_id").notNull(),
    walletLeadId: uuid("wallet_lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    spendingLeadId: uuid("spending_lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    poolLeadId: uuid("pool_lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    poolWalletSetHash: text("pool_wallet_set_hash").notNull(),
    freePeriodId: text("free_period_id").notNull(),
    amount: numericNumber("amount").notNull(),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    actorPlatform: text("actor_platform").notNull(),
    caseReference: text("case_reference").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
);

/**
 * Credit Holds Table
 * In-flight reservations of a pool's spendable credits, one row per model
 * request. A turn bills its model usage once at the end, so without a hold
 * every concurrent request (parallel steps, parallel turns, sub-agents) saw
 * the same balance and the later settlement was capped (prod 2026-11-27: two
 * turns of one free pool, 13 + 26 against 27.54).
 *
 * - Reserve (CreditRepository.reserveModelRequest): under the pool's advisory
 *   lock, grants at most spendable - live holds, before the provider call.
 * - Settle: the next request of the same turn shrinks the previous hold to
 *   that request's actual cost; the turn's model debit deletes its holds in
 *   the debit's own transaction (no gap where neither covers the credits).
 * - Release: a turn that ends without billing deletes its holds; a crashed
 *   process frees them at expiresAt.
 * Not ledger rows: holds never move credits, they only bound later grants.
 */
export const creditHolds = pgTable(
  "credit_holds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Stable pool key (freeTierPoolKey): all wallets of one pool share holds
    poolKey: text("pool_key").notNull(),
    spendingUserId: uuid("spending_user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    amount: numericNumber("amount").notNull(),
    modelId: text("model_id").$type<UsageAttribution["modelId"]>(),
    // Provider the settling charge names: it sets the price in free credits.
    // Null is the standard price.
    apiProvider: text("api_provider"),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_credit_holds_pool").on(table.poolKey, table.expiresAt),
    index("idx_credit_holds_spending_user")
      .on(table.spendingUserId, table.expiresAt)
      .where(sql`${table.spendingUserId} IS NOT NULL`),
    index("idx_credit_holds_expires").on(table.expiresAt),
  ],
);

/**
 * Credit Grant Audit
 * One row per ADMIN credit grant (grant-credits from web, CLI, MCP, a remote
 * instance or any other surface): who granted, from where, for whom. Written
 * in the grant's own transaction, so a grant without an actor never commits.
 * revoke-credits writes one row per pack it drained, with a negative amount.
 * Survives the wallet and the ledger row. Account deletion replaces the
 * actor and target account IDs with their corresponding pseudonyms.
 */
export const creditGrantAudit = pgTable(
  "credit_grant_audit",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    transactionId: uuid("transaction_id").references(
      () => creditTransactions.id,
      {
        onDelete: "set null",
      },
    ),
    packId: uuid("pack_id"),
    targetUserId: uuid("target_user_id"),
    deletedTargetUserRef: text("deleted_target_user_ref"),
    amount: numericNumber("amount").notNull(),
    // Grant reason, or for an admin revocation (negative amount) the
    // revoke reason (admin-revoke/enum.ts)
    grantReason: text("grant_reason", {
      enum: [...CreditGrantReasonDB, ...CreditRevokeReasonDB],
    }).notNull(),
    // Granting actor: the authenticated account (or its lead when signed out)
    actorUserId: uuid("actor_user_id"),
    deletedActorUserRef: text("deleted_actor_user_ref"),
    actorLeadId: uuid("actor_lead_id"),
    actorRoles: jsonb("actor_roles").$type<string[]>().notNull().default([]),
    surface: text("surface", { enum: CreditGrantSurfaceDB }).notNull(),
    platform: text("platform").notNull(),
    // Remote calls (vibe --remote/--thea): the calling instance and the
    // account on that instance the connection belongs to
    remoteInstanceId: text("remote_instance_id"),
    remoteUserId: text("remote_user_id"),
    // AI / chat context when a tool call issued the grant
    threadId: uuid("thread_id"),
    toolCallId: text("tool_call_id"),
    aiMessageId: text("ai_message_id"),
    cronTaskId: text("cron_task_id"),
    requestId: text("request_id"),
    ip: text("ip"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_credit_grant_audit_target").on(
      table.targetUserId,
      table.createdAt,
    ),
    index("idx_credit_grant_audit_actor").on(
      table.actorUserId,
      table.createdAt,
    ),
    index("idx_credit_grant_audit_transaction").on(table.transactionId),
  ],
);

/**
 * One row per payment whose credits were booked, by a webhook, a redirect,
 * reconciliation or a person. The primary key is the exactly-once guarantee:
 * it is written in the same transaction as the pack and the ledger row.
 * Yearly plans book their first period here; later monthly slots of the same
 * payment have their own slot keys.
 */
export const creditPaymentGrants = pgTable(
  "credit_payment_grants",
  {
    paymentTransactionId: uuid("payment_transaction_id")
      .primaryKey()
      .references(() => paymentTransactions.id, { onDelete: "cascade" }),
    transactionId: uuid("transaction_id").references(
      () => creditTransactions.id,
      { onDelete: "set null" },
    ),
    packId: uuid("pack_id"),
    credits: numericNumber("credits").notNull(),
    /** Set when a person booked the credits. */
    grantReason: text("grant_reason", { enum: CreditGrantReasonDB }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_credit_payment_grants_transaction").on(table.transactionId),
  ],
);

/**
 * Relations
 */
export const creditWalletsRelations = relations(
  creditWallets,
  ({ one, many }) => ({
    user: one(users, {
      fields: [creditWallets.userId],
      references: [users.id],
    }),
    lead: one(leads, {
      fields: [creditWallets.leadId],
      references: [leads.id],
    }),
    packs: many(creditPacks),
    transactions: many(creditTransactions),
  }),
);

export const creditPacksRelations = relations(creditPacks, ({ one, many }) => ({
  wallet: one(creditWallets, {
    fields: [creditPacks.walletId],
    references: [creditWallets.id],
  }),
  transactions: many(creditTransactions),
}));

export const creditTransactionsRelations = relations(
  creditTransactions,
  ({ one }) => ({
    wallet: one(creditWallets, {
      fields: [creditTransactions.walletId],
      references: [creditWallets.id],
    }),
    pack: one(creditPacks, {
      fields: [creditTransactions.packId],
      references: [creditPacks.id],
    }),
  }),
);

/**
 * Zod Schemas
 */
export const selectCreditWalletSchema = createSelectSchema(creditWallets);
export const insertCreditWalletSchema = createInsertSchema(creditWallets);
export const selectCreditPackSchema = createSelectSchema(creditPacks);
export const insertCreditPackSchema = createInsertSchema(creditPacks);
export const selectCreditTransactionSchema =
  createSelectSchema(creditTransactions);
export const insertCreditTransactionSchema =
  createInsertSchema(creditTransactions);

/**
 * Types
 */
export type CreditWallet = z.infer<typeof selectCreditWalletSchema>;
export type NewCreditWallet = z.infer<typeof insertCreditWalletSchema>;
export type CreditPack = z.infer<typeof selectCreditPackSchema>;
export type NewCreditPack = z.infer<typeof insertCreditPackSchema>;
export type CreditTransaction = z.infer<typeof selectCreditTransactionSchema>;
export type NewCreditTransaction = z.infer<
  typeof insertCreditTransactionSchema
>;
export type CreditGrantAuditRow = typeof creditGrantAudit.$inferSelect;

/**
 * Credits relational client — the only client carrying the credit schema, so
 * the one that serves `db.query.creditWallets` / relational credit queries.
 * The default `db` from `next-vibe/database` has no schema and cannot. Use
 * `creditsDb.query.*` for relational reads; keep using `db.select()` elsewhere.
 */
export const creditsDb = createRelationalDb({
  creditWallets,
  creditPacks,
  creditTransactions,
  creditWalletsRelations,
  creditPacksRelations,
  creditTransactionsRelations,
});
