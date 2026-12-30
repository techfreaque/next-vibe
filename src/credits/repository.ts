/**
 * Credit Repository
 * Wallet-based credit system with lead-to-lead and lead-to-user linking
 *
 * CRITICAL ARCHITECTURE:
 *
 * 1. WALLET STRUCTURE:
 *    - Lead Wallets: Each lead has separate wallet with FREE credits (pool allowance)
 *    - User Wallets: Each user has separate wallet with PAID credits ONLY (no free credits)
 *    - Linked Leads: All leads linked to a user maintain separate wallets
 *
 * 2. FREE CREDIT POOL (one monthly allowance shared, see free-allowance.ts):
 *    - Tiers from FREE_CREDIT_ALLOWANCE: guest pool, user pool, user pool + confirmed newsletter
 *    - All linked leads share ONE allowance - NOT per lead - prevents gaming the system
 *    - Free credits stored in lead wallets only (never in user wallets)
 *    - Monthly renewal: entire pool resets to its tier allowance (not per lead)
 *
 * 3. WALLET LINKING:
 *    - Lead-to-lead: via leadLeadLinks table (track page, referrals, same IP)
 *    - Lead-to-user: via userLeadLinks table (signup, login) or leads.convertedUserId
 *    - An account's pool = its linked/converted leads + every guest lead connected
 *      to them via leadLeadLinks, never crossing into another account's leads
 *      (pool-members.ts). A guest lead connected to an account uses that pool.
 *    - When leads link: free credits redistribute across pool
 *    - When lead links to user: lead wallet keeps free credits, user wallet gets paid credits
 *
 * 4. BALANCE CALCULATION:
 *    - For Leads (not logged in): Sum all linked lead wallets (free + paid)
 *    - For Users (logged in): Sum all linked lead wallets + user wallet (free from leads + paid from user)
 *    - Spending priority: Free credits first, then paid credits
 *
 * 5. TRANSACTION HISTORY:
 *    - For Leads: Show own wallet transactions + aggregated usage from other linked leads
 *    - For Users: Show current lead + user wallet transactions + aggregated usage from other linked leads
 *
 * All transactions are immutable audit logs
 */

import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  not,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { chatSettings } from "next-vibe/agent/chat/settings/db";
import { scopedTranslation as settingsTranslation } from "next-vibe/agent/chat/settings/i18n";
import {
  isOwnerMetered,
  type UsageExecutionLoad,
} from "next-vibe/agent/usage-meter/policy";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  nextDay,
  normalizeTimeZone,
  startOfDayInTimeZone,
} from "next-vibe/core/utils/time-zone";
import {
  db,
  describeAppPoolCheckouts,
  rawPool,
  trackPendingDbWork,
} from "next-vibe/database";
import {
  dropKeptWrite,
  type KeptWriteResult,
} from "next-vibe/database/kept-writes";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  accountLeadOrder,
  leadLeadLinks,
  leads,
  userLeadLinks,
} from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { ensureGuestIpLinks } from "next-vibe/identity/lead/middleware-ops";
import { UserRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { ApiUnlockHold } from "@/api-keys/unlock/enum";
import { toLedgerCredits } from "@/credits/precision";
import { freeCreditCost, listedSpendable } from "@/credits/spendable";
import { geoCountryForIp } from "@/leads/geo/lookup";
import { paymentInvoices, paymentTransactions } from "@/payment/db";
import { PaymentProvider } from "@/payment/enum";
import { paymentEnv } from "@/payment/env";
import { decimalToMinor } from "@/payment/money";
import type { CreditPackCheckoutSession } from "@/payment/providers/types";
import { subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";

import { FREE_CREDIT_ALLOWANCE } from "../products/constants";
import { CREDIT_VALUE_USD } from "../products/constants";
import { ProductIds, productsRepository } from "../products/repository-client";
import { payoutRequests, referralCodes } from "../referral/db";
import { PayoutStatus } from "../referral/enum";
import { payoutStillReserved } from "../referral/payout-reservation";
import { V1_EMBEDDING_MODELS } from "../v1/embeddings/models";
import {
  type ChatModelId,
  chatModelOptionsIndex,
} from "../vibe/agent/ai-stream/models";
import { providerGenerationAttempts } from "../vibe/agent/ai-stream/provider-costs/db";
import type {
  AudioVisionModelId,
  ImageVisionModelId,
  VideoVisionModelId,
} from "../vibe/agent/ai-stream/vision-models";
import { findModelName } from "../vibe/agent/models/all-models";
import {
  ApiProvider,
  getFreeTierCreditRatio,
  getProviderMarkupFactor,
} from "../vibe/agent/models/models";
import { MEDIA_PROVIDER_REFUSAL_REASON } from "../vibe/agent/models/pricing/media-refusal";
import { paidUsageMargin } from "../vibe/agent/models/pricing/provider-margin";
import {
  type DbTransaction,
  withTransaction,
} from "../vibe/database/utils/repository-helpers";
import { createEndpointEmitter } from "../vibe/realtime/core/emitter";
import {
  type AdminCreditGrant,
  isCompleteGrantActor,
} from "./admin-add/grant-actor";
import type {
  GuestReversalRequest,
  GuestReversalResponse,
} from "./admin-guest-reversal/definition";
import type { GuestReversalT } from "./admin-guest-reversal/i18n";
import {
  guestDebitWalletSetHash,
  isCurrentGuestDebit,
  isGuestDebitChannel,
  readGuestDebitReceipt,
} from "./admin-guest-reversal/receipt";
import { SIGNUP_GUEST_SPEND_LOOKBACK_HOURS } from "./anti-farming/config";
import { freePoolClaims } from "./anti-farming/db";
import { protectionEnv } from "./anti-farming/env";
import { recordAntiFarmingEvent } from "./anti-farming/events";
import { monthPeriod } from "./anti-farming/personal-links";
import {
  type AccountFreeAccess as FreeCreditsAccess,
  claimGuestPool,
  grandfatheredUnverifiedCap,
  isBudgetedAccount,
  resolveAccountFreeAccess,
  resolveNewsletterBonus,
  signupCarryoverGrantKey,
  signupGuestCarryover,
} from "./anti-farming/quota";
import { creditPolicyReason } from "./anti-farming/reason";
import {
  isHostingFreePool,
  isSignupWavePool,
  lockCurrentRelatedFreePool,
  readRelatedMonthlyFreeCap,
  type RelatedFreePool,
  resolveRelatedFreePool,
} from "./anti-farming/related-pool";
import {
  deductionClusterBudget,
  purchasedPack,
  restrictedModel,
} from "./anti-farming/spending";
import {
  creditGrantAudit,
  creditGuestDebitReversals,
  creditHolds,
  creditPacks,
  creditPaymentGrants,
  type CreditTransactionMetadata,
  creditTransactions,
  type CreditWallet,
  creditWallets,
  type PurchaseMetadata,
  type ReferralPayoutMetadata,
  type UsageAttribution,
  type UsageCacheTokens,
  type UsageMetadata,
  type UsageUpstreamCost,
} from "./db";
import { getPoolBalance } from "./db-functions";
import type { CreditsGetResponseOutput } from "./definition";
import creditsDefinitions from "./definition";
import {
  deletedAccountReference,
  deletedAccountReferencePattern,
} from "./deleted-account-reference";
import {
  CreditFeature,
  CreditFundingType,
  type CreditGrantReasonValue,
  type CreditGrantSurfaceValue,
  type CreditHistoryDirectionValue,
  type CreditHistorySourceValue,
  type CreditHistoryUsageKindValue,
  CreditPackType,
  type CreditPackTypeValue,
  CreditTransactionType,
  type CreditTransactionTypeValue,
  FreeCreditsStatus,
  type FreeCreditsStatusValue,
} from "./enum";
import { creditFeatureLabels } from "./feature-label";
import {
  computeFreeAllowance,
  computeFreeAvailable,
  computeFreeTier,
  computeFreeTopUp,
  computeGrandfatheredFreeCap,
  computeLegacyFreeAllowance,
  FREE_GRANT_TIER_VERSION,
  type FreeTier,
  poolNewsletterConfirmedAt,
} from "./free-allowance";
import {
  cryptoFundedPack,
  packFundingType,
  spendableEarnedPacks,
  spendablePacks,
  spendablePermanentPacks,
  spendableSubscriptionPacks,
  splitFreeDebit,
} from "./funding";
import { type CreditGrantPayment, creditGrantPayment } from "./grant-payment";
import { readArchivedBilling } from "./history/archived-billing";
import type {
  CreditsHistoryGetRequestOutput,
  CreditsHistoryGetResponseOutput,
} from "./history/definition";
import {
  directionCondition,
  sourceCondition,
  usageKindCondition,
} from "./history/filters";
import { type CreditsT, scopedTranslation as ledgerTranslation } from "./i18n";
import {
  type DeliveredCharge,
  keepCharge,
  type KeptCharge,
} from "./kept-charge";
import {
  monthlyFreeUsageCredits,
  monthlyFreeUsageTotal,
} from "./monthly-free-usage";
import type { NativeWalletRunKey } from "./native-wallet/identity";
import {
  lockNativeWalletRun,
  type NativeWalletSettlementScope,
  ownsNativeWalletRun,
  readNativeWalletRun,
  recordNativeWalletDebit,
  recordNativeWalletHold,
} from "./native-wallet/settlement";
import { type PaidFor, readPaidFor } from "./paid-for";
import {
  claimPaymentGrant,
  creditsBookedForPayment,
  paymentIdForSession,
  readPaymentGrant,
} from "./payment-grant";
import {
  guestPoolLeadIdsSql,
  guestPoolWalletLeadIdsSql,
  userPoolLeadIdsSql,
  walletOfLeads,
} from "./pool-members";
import {
  type PublicCapAllowance,
  type PublicCapFreeHistory,
  type PublicCapGateParams,
  PublicCapRepository,
} from "./public-cap/repository";
import {
  type CreditUsageAttribution,
  CreditUsageChannel,
  type CreditUsageChannelValue,
  readCreditUsageAttribution,
  usesInferenceCreditPolicy,
} from "./usage-channel";
import {
  currentCreditUsageChannel,
  currentIncognitoThreadId,
} from "./usage-channel-context";

export interface CreditIdentifier {
  userId?: string;
  leadId: string;
}

export interface CreditPool {
  userWallet: CreditWallet | null;
  leadWallets: CreditWallet[];
  poolId: string;
  poolType: string;
  relatedFreePool?: RelatedFreePool;
}

/**
 * How far before the failure a repeated charge looks for its own rows: a
 * commit whose answer got lost can be older than the error, and the app and
 * database clocks differ. The charge id decides, this only bounds the scan.
 */
const KEPT_CHARGE_LOOKBACK_MS = 15 * 60_000;

/** The ledger could not be read or written; every refusal has its own type. */
function isStorageFailure(failure: ErrorResponseType): boolean {
  return (
    failure.errorType.errorKey === ErrorResponseTypes.INTERNAL_ERROR.errorKey ||
    failure.errorType.errorKey === ErrorResponseTypes.DATABASE_ERROR.errorKey
  );
}

/** Stable key of a pool for free-tier reservations (same in gate and deduction). */
export function freeTierPoolKey(
  pool: Pick<CreditPool, "poolId" | "poolType" | "relatedFreePool">,
): string {
  return `${pool.poolType}:${pool.relatedFreePool?.member.slice(5) ?? pool.poolId}`;
}

/** Where the tier daily limit reads a pool's free-credit usage and newsletter state. */
function freeHistoryOf(pool: CreditPool): PublicCapFreeHistory {
  return {
    leadWalletIds: pool.leadWallets.map((wallet) => wallet.id),
    leadIds: pool.leadWallets
      .map((wallet) => wallet.leadId)
      .filter((leadId): leadId is string => leadId !== null),
    relatedFreePool: pool.relatedFreePool,
  };
}

/**
 * A credit hold left by a killed process frees itself after this. Live turns
 * refresh their holds on every request (keepAlive) and on a timer
 * (CREDIT_HOLD_KEEPALIVE_MS, extendCreditHolds), so the TTL only has to
 * outlast one missed tick. It was 30 min: a node killed mid-turn (rollback,
 * redeploy) blocked the whole free pool that long (prod 2026-11-29, a 20-credit
 * lead pool refused 0.2-credit requests with all 20 held by a dead turn).
 */
const CREDIT_HOLD_TTL_MS = 3 * 60 * 1000;
/** How often a running turn re-extends its live holds (well under the TTL). */
export const CREDIT_HOLD_KEEPALIVE_MS = 60 * 1000;
/**
 * Holds of other requests reported with a refusal (largest first). The chat
 * loop counts the refusal as expected concurrency only when it sees EVERY
 * active hold fresh; one running reply keeps one hold per model step, so 5
 * cut off ordinary turns (prod 2026-12-06 QCOIvw_3JN7Je2Ld: 6 live holds of
 * one GLM reply, 5 reported, the refusal stayed a warning).
 */
const REFUSAL_HOLDER_LIMIT = 24;
/** First key of the two-key advisory lock on a pool's holds (second: pool hash). */
const CREDIT_HOLD_LOCK_NAMESPACE = 7_311_128;

/** Hold amounts: 6 decimals like the ledger, no float noise. */
function roundHoldCredits(value: number): number {
  return toLedgerCredits(value);
}

/** Result of CreditRepository.reserveModelRequest. */
export interface CreditHoldGrant {
  /** null = refused: available does not cover the request's minimum. */
  holdId: string | null;
  granted: number;
  inferenceLimited?: boolean;
  /**
   * Spendable credits not held by other in-flight requests of the pool, in
   * listed credits like every request cost (spendable.ts).
   */
  available: number;
  /** `available` as the wallet shows it, for messages to the user. */
  availableBalance?: number;
  /** Same locked snapshot used to decide this request's grant (listed). */
  spendable: number;
  reserved: number;
  /** Refusals only: the total live holds, including rows omitted from the sample. */
  activeHolderCount?: number;
  /**
   * Refusals only: live holds refreshed within one keepalive tick and their
   * credits, over ALL holds (the sample stops at REFUSAL_HOLDER_LIMIT).
   */
  freshHolderCount?: number;
  freshHeldCredits?: number;
  /** Refusals only: a bounded sample of live holds, largest first. */
  holders?: CreditHoldHolder[];
}

/** One live hold of a pool, for refusal diagnostics (no payer data). */
export interface CreditHoldHolder {
  holdId: string;
  amount: number;
  modelId: string | null;
  ageMs: number;
  lastRefreshAgeMs: number;
  expiresInMs: number;
}

export interface CreditTransactionOutput {
  id: string;
  channel?: typeof CreditUsageChannelValue;
  usageAttribution?: CreditUsageAttribution;
  amount: number;
  balanceAfter: number;
  type: string;
  /** Type label without the model/feature suffix (admin ledger column) */
  label?: string;
  /** Model or feature the credits were spent on (admin ledger column) */
  detail?: string | null;
  /** Raw transaction type (admin ledger colour/filter) */
  typeKey?: string;
  /** Processor payment behind a pack-backed entry (admin ledger link) */
  paymentId?: string | null;
  /** Which plan or pack a payment entry was, and what was paid for it */
  paidFor?: PaidFor | null;
  modelId?: string | null;
  messageId: string | null;
  createdAt: Date;
  /** Grouped ledger: this row stands for several entries */
  group?: { count: number; oldestId: string } | null;
  /** Admin ledger only: who issued an admin grant (credit_grant_audit) */
  grantedBy?: {
    actorUserId: string | null;
    actorEmail: string | null;
    surface: CreditGrantSurfaceValue;
    remoteInstanceId: string | null;
  } | null;
}

/**
 * History filters for every viewer. Transaction type and pack are admin-only.
 */
/** What an account can spend now, as its balance shows it. */
interface OwnBalance {
  total: number;
  free: number;
}

interface LedgerFilter {
  type?: typeof CreditTransactionTypeValue;
  from?: string;
  to?: string;
  /** Zone of the from and to days, UTC when not set. */
  timeZone?: string;
  packId?: string;
  direction?: typeof CreditHistoryDirectionValue;
  usageKind?: typeof CreditHistoryUsageKindValue;
  source?: typeof CreditHistorySourceValue;
  /** Bursts of the same small charge count and page as one row. */
  grouped?: boolean;
  /** Only the entries that stand in one row with this entry. */
  groupOf?: string;
}

/** Longest pause between two neighbours of one ledger row. */
const LEDGER_ROW_GAP = "5 minutes";

/** One row of a grouped ledger page: a run of entries, or a summary row. */
interface LedgerRowGroup {
  entryId: string | null;
  summaryId: string | null;
  oldestId: string | null;
  entries: number;
  amount: number;
}

/** A lead pool's credits: all of them, and the free ones among them. */
interface LeadBalance {
  total: number;
  free: number;
}
interface GetOrCreateLeadByIpResult {
  leadId: string;
  credits: number;
  free: number;
}
interface DeductCreditsResult {
  partial: boolean;
  /** In listed credits, the unit of prices, budgets and limits. */
  deducted: number;
  /**
   * What the wallets lost. Free credits keep the pre-ramp price, so this can
   * be less than `deducted`. It is the amount to show to the payer.
   */
  charged: number;
  replayed?: boolean;
}
interface DeductForModelResult {
  messageId?: string;
  deducted?: number;
  /** See DeductCreditsResult. */
  charged: number;
  partialDeduction?: boolean;
  replayed?: boolean;
}
interface AddReferralBonusResult {
  packId: string;
  transactionId: string;
}
/**
 * Result of addUserCredits. `granted` is false when an idempotency key
 * (sessionId) already received credits, including fully consumed packs.
 * Callers gate one-time side effects (confirmation emails) on `granted`.
 */
export interface AddUserCreditsResult {
  /** Null when a previously granted pack has since been deleted. */
  packId: string | null;
  granted: boolean;
  /** Credits the referenced payment had already bought: nothing was added. */
  paymentCredits?: number;
}

/**
 * Credit Repository Implementation
 * Uses simplified wallet-based architecture
 */
export class CreditRepository {
  /**
   * Initial free credits for new wallets
   * Uses the FREE_TIER product definition as single source of truth
   */
  private static getInitialFreeCredits(locale: CountryLanguage): number {
    return productsRepository.getProduct(ProductIds.FREE_TIER, locale).credits;
  }

  /**
   * Get pool for a user: user wallet + all linked lead wallets
   */
  static async getUserPool(
    userId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditPool>> {
    try {
      const [userWalletResult, linkedLeadIds] = await Promise.all([
        CreditRepository.getOrCreateUserWallet(userId, logger, t),
        // Every lead in the account's free pool (linked, converted, and guest
        // leads connected to them)
        CreditRepository.findUserPoolLeadIds(userId),
      ]);
      if (!userWalletResult.success) {
        return userWalletResult;
      }

      let leadWallets =
        linkedLeadIds.length > 0
          ? await db
              .select()
              .from(creditWallets)
              .where(inArray(creditWallets.leadId, linkedLeadIds))
          : [];

      // Auto-create missing lead wallets (can happen when a lead is linked at login/signup
      // but no wallet was ever created for it via the IP-tracking flow)
      if (linkedLeadIds.length > 0 && leadWallets.length === 0) {
        const primaryLeadId = linkedLeadIds[0];
        const walletResult = await CreditRepository.getOrCreateLeadWallet(
          primaryLeadId,
          logger,
          t,
          locale,
        );
        if (walletResult.success) {
          leadWallets = [walletResult.data];
        } else {
          logger.warn("Failed to auto-create missing lead wallet", {
            userId,
            leadId: primaryLeadId,
          });
        }
      }

      return success({
        userWallet: userWalletResult.data,
        leadWallets,
        poolId: userId,
        poolType: "USER_POOL",
      });
    } catch (error) {
      logger.error("Failed to get user pool", parseError(error));
      return fail({
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        message: t("errors.getBalanceFailed"),
      });
    }
  }

  /**
   * Read-only version of getUserPool - does NOT create wallets or trigger side effects.
   * Use for admin reads of another user's data.
   */
  private static async getUserPoolReadOnly(
    userId: string,
    logger: EndpointLogger,
    t: CreditsT,
  ): Promise<ResponseType<CreditPool>> {
    try {
      const [userWallet] = await db
        .select()
        .from(creditWallets)
        .where(eq(creditWallets.userId, userId))
        .limit(1);

      const linkedLeadIds = await CreditRepository.findUserPoolLeadIds(userId);

      const leadWallets =
        linkedLeadIds.length > 0
          ? await db
              .select()
              .from(creditWallets)
              .where(inArray(creditWallets.leadId, linkedLeadIds))
          : [];

      return success({
        userWallet: userWallet ?? null,
        leadWallets,
        poolId: userId,
        poolType: "USER_POOL",
      });
    } catch (error) {
      logger.error("Failed to get user pool (read-only)", parseError(error));
      return fail({
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        message: t("errors.getBalanceFailed"),
      });
    }
  }

  /**
   * Get pool for a lead: only lead wallets, no user wallet
   */
  static async getLeadPoolOnly(
    leadId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditPool>> {
    const startedAt = Date.now();
    let step = "read-wallets";
    try {
      let leadWallets = await db
        .select()
        .from(creditWallets)
        .where(walletOfLeads(guestPoolWalletLeadIdsSql(leadId)));

      if (leadWallets.length === 0) {
        step = "create-wallet";
        const walletResult = await CreditRepository.getOrCreateLeadWallet(
          leadId,
          logger,
          t,
          locale,
        );
        if (!walletResult.success) {
          return walletResult;
        }
        leadWallets = [walletResult.data];
      }

      return success({
        userWallet: null,
        leadWallets,
        poolId: leadId,
        poolType: "LEAD_POOL",
      });
    } catch (error) {
      CreditRepository.logLeadPoolFailure(
        logger,
        parseError(error),
        step,
        startedAt,
        "guest-only",
      );
      return fail({
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        message: t("errors.getBalanceFailed"),
      });
    }
  }

  /**
   * Get the guest pool for a lead or resolve the owning account's pool.
   * If lead is linked to a user, returns the full user pool (user wallet + lead wallets)
   * This is used for internal operations where we want full pool behavior
   * NEW ARCHITECTURE: Creates wallet for primary lead if needed, but not for connected leads
   */
  static async getLeadPool(
    leadId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    readOnly = false,
  ): Promise<ResponseType<CreditPool>> {
    const startedAt = Date.now();
    let step = "find-pool-owner";
    try {
      // Lead connected to an account through strong links (login, same
      // device) -> the account's pool. Logging out never opens a fresh guest
      // pool. Sharing an IP never makes a guest part of an account.
      const ownerUserId = await CreditRepository.findPoolOwner(leadId);
      if (ownerUserId) {
        return readOnly
          ? CreditRepository.getUserPoolReadOnly(ownerUserId, logger, t)
          : CreditRepository.getUserPool(ownerUserId, logger, t, locale);
      }
      // Get EXISTING wallets for all connected leads directly in SQL without
      // round-tripping large shared-IP lead lists through the app process.
      step = "read-wallets";
      let leadWallets = await db
        .select()
        .from(creditWallets)
        .where(walletOfLeads(guestPoolWalletLeadIdsSql(leadId)));

      // If no wallets exist, create wallet for the PRIMARY lead only
      if (!readOnly && leadWallets.length === 0) {
        step = "create-wallet";
        const walletResult = await CreditRepository.getOrCreateLeadWallet(
          leadId,
          logger,
          t,
          locale,
        );
        if (!walletResult.success) {
          return walletResult;
        }
        leadWallets = [walletResult.data];
      }

      // NO LAZY CREATION for connected leads - they get wallets when accessed directly

      // Primary lead is the oldest
      const sortedWallets = leadWallets.toSorted(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      );
      const primaryLead = sortedWallets[0];

      return success({
        userWallet: null,
        leadWallets,
        poolId: primaryLead?.leadId || leadId,
        poolType: "LEAD_POOL",
      });
    } catch (error) {
      CreditRepository.logLeadPoolFailure(
        logger,
        parseError(error),
        step,
        startedAt,
        readOnly ? "read-only" : "writable",
      );
      return fail({
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        message: t("errors.getBalanceFailed"),
      });
    }
  }

  private static logLeadPoolFailure(
    logger: EndpointLogger,
    error: Error,
    step: string,
    startedAt: number,
    access: string,
  ): void {
    const cause = error.cause instanceof Error ? error.cause : error;
    const databaseCode =
      "code" in cause && typeof cause.code === "string"
        ? cause.code
        : undefined;
    logger.error("Failed to get lead pool", error, {
      step,
      access,
      databaseCode,
      elapsedMs: Date.now() - startedAt,
      poolTotal: rawPool.totalCount,
      poolIdle: rawPool.idleCount,
      poolWaiting: rawPool.waitingCount,
      poolEnding: rawPool.ending,
    });
  }

  /**
   * Leads reachable through STRONG links only (no ip_match), nearest first.
   */
  private static async findStronglyLinkedLeadIds(
    leadId: string,
    reader: Pick<typeof db, "execute"> = db,
  ): Promise<string[]> {
    const result = await reader.execute<{ lead_id: string; depth: number }>(sql`
      WITH RECURSIVE strong(lead_id, depth) AS (
        SELECT ${leadId}::uuid, 0
        UNION
        SELECT CASE WHEN ll.lead_id_1 = s.lead_id
          THEN ll.lead_id_2 ELSE ll.lead_id_1 END, s.depth + 1
        FROM strong s
        JOIN ${leadLeadLinks} ll
          ON (ll.lead_id_1 = s.lead_id OR ll.lead_id_2 = s.lead_id)
          AND ll.link_reason <> 'ip_match'
        WHERE s.depth < 50
      )
      SELECT lead_id, min(depth) AS depth FROM strong
      GROUP BY lead_id ORDER BY min(depth)
    `);
    return result.rows.map((r) => r.lead_id);
  }

  /**
   * Lead ids sharing the account's monthly free pool (see credits/pool-members.ts).
   */
  private static async findUserPoolLeadIds(userId: string): Promise<string[]> {
    const result = await db.execute<{ lead_id: string }>(
      userPoolLeadIdsSql(userId),
    );
    return result.rows.map((r) => r.lead_id);
  }

  /**
   * Account that owns a set of connected leads (BFS order from the start lead),
   * so the nearest account wins. Ownership = user_lead_links or converted_user_id.
   * Null when every lead is a pure guest.
   */
  private static async findPoolOwner(
    leadId: string,
    reader: Pick<typeof db, "execute" | "select"> = db,
  ): Promise<string | null> {
    const connectedLeadIds = await CreditRepository.findStronglyLinkedLeadIds(
      leadId,
      reader,
    );
    if (connectedLeadIds.length === 0) {
      return null;
    }
    const [links, converted] = await Promise.all([
      reader
        .select({ leadId: userLeadLinks.leadId, userId: userLeadLinks.userId })
        .from(userLeadLinks)
        .where(inArray(userLeadLinks.leadId, connectedLeadIds))
        .orderBy(userLeadLinks.createdAt),
      reader
        .select({ leadId: leads.id, userId: leads.convertedUserId })
        .from(leads)
        .where(
          and(
            inArray(leads.id, connectedLeadIds),
            isNotNull(leads.convertedUserId),
          ),
        ),
    ]);
    const ownerByLead = new Map<string, string>();
    for (const row of links) {
      if (!ownerByLead.has(row.leadId)) {
        ownerByLead.set(row.leadId, row.userId);
      }
    }
    for (const row of converted) {
      if (row.userId && !ownerByLead.has(row.leadId)) {
        ownerByLead.set(row.leadId, row.userId);
      }
    }
    for (const connectedLeadId of connectedLeadIds) {
      const owner = ownerByLead.get(connectedLeadId);
      if (owner) {
        return owner;
      }
    }
    return null;
  }

  /**
   * Expire all expired credit packs for given wallet IDs
   * Called automatically before balance calculations
   */
  private static async expireExpiredCreditsForWallets(
    walletIds: string[],
    userWallet: CreditPool["userWallet"],
    logger: EndpointLogger,
  ): Promise<void> {
    if (walletIds.length === 0) {
      return;
    }

    const now = new Date();

    // Find all expired packs across these wallets
    const expiredPacks = await db
      .select()
      .from(creditPacks)
      .where(
        and(
          inArray(creditPacks.walletId, walletIds),
          eq(creditPacks.type, CreditPackType.SUBSCRIPTION),
          not(isNull(creditPacks.expiresAt)),
          lt(creditPacks.expiresAt, now),
          not(eq(creditPacks.remaining, 0)), // Only expire packs with remaining credits
        ),
      );

    if (expiredPacks.length > 0) {
      logger.info("Auto-expiring credits", {
        packCount: expiredPacks.length,
        totalCredits: expiredPacks.reduce((sum, p) => sum + p.remaining, 0),
      });
    }

    // Expire each pack in a transaction
    for (const pack of expiredPacks) {
      try {
        await withTransaction(logger, async (tx) => {
          // Use the same wallet-before-pack order as deductions and refunds.
          const [wallet] = await tx
            .select()
            .from(creditWallets)
            .where(eq(creditWallets.id, pack.walletId))
            .for("no key update")
            .limit(1);

          if (!wallet) {
            return;
          }

          const [lockedPack] = await tx
            .select()
            .from(creditPacks)
            .where(eq(creditPacks.id, pack.id))
            .for("update")
            .limit(1);
          if (!lockedPack || lockedPack.remaining <= 0) {
            return;
          }

          // Atomic balance update with floor
          await tx
            .update(creditWallets)
            .set({
              balance: sql`GREATEST(0, ${creditWallets.balance} - ${lockedPack.remaining})`,
              updatedAt: new Date(),
            })
            .where(eq(creditWallets.id, wallet.id));

          // Re-read for accurate balanceAfter
          const [updated] = await tx
            .select({ balance: creditWallets.balance })
            .from(creditWallets)
            .where(eq(creditWallets.id, wallet.id));

          // Set pack remaining to 0
          await tx
            .update(creditPacks)
            .set({
              remaining: 0,
              updatedAt: new Date(),
            })
            .where(eq(creditPacks.id, lockedPack.id));

          // Create expiry transaction
          await tx.insert(creditTransactions).values({
            walletId: wallet.id,
            amount: -lockedPack.remaining,
            balanceAfter: updated?.balance ?? 0,
            type: CreditTransactionType.EXPIRY,
            packId: lockedPack.id,
            freePeriodId: wallet.freePeriodId,
            metadata: {
              expiredPackId: lockedPack.id,
              expiredAmount: lockedPack.remaining,
              packType: "subscription",
              originalAmount: lockedPack.originalAmount,
              expiresAt: lockedPack.expiresAt?.toISOString() || null,
              expiredAt: now.toISOString(),
            },
          });

          logger.debug("Expired credit pack", {
            packId: pack.id,
            walletId: wallet.id,
            amount: pack.remaining,
            newBalance: updated?.balance ?? 0,
          });
        });
      } catch (error) {
        logger.error("Failed to expire credit pack", {
          packId: pack.id,
          error: parseError(error),
        });
        // Continue with other packs even if one fails
      }
    }

    // Balance reads can expire the last stale pack before this debit.
    // The subscription's grace period remains due independently of its packs.
    if (userWallet?.userId) {
      const GRACE_PERIOD_DAYS = 7;

      // Calculate cutoff date for missed webhooks (7 days ago)
      const gracePeriodCutoff = new Date(now);
      gracePeriodCutoff.setDate(
        gracePeriodCutoff.getDate() - GRACE_PERIOD_DAYS,
      );

      const graceEnded = or(
        and(
          eq(subscriptions.status, SubscriptionStatus.PAST_DUE),
          lt(subscriptions.gracePeriodEndsAt, now),
        ),
        // A provider can miss the failure webhook entirely.
        and(
          inArray(subscriptions.status, [
            SubscriptionStatus.ACTIVE,
            SubscriptionStatus.PAST_DUE,
          ]),
          isNull(subscriptions.gracePeriodEndsAt),
          lt(subscriptions.currentPeriodEnd, gracePeriodCutoff),
        ),
      );
      const expiredSubscriptions = await db
        .select()
        .from(subscriptions)
        .where(and(eq(subscriptions.userId, userWallet.userId), graceEnded));

      if (expiredPacks.length > 0 || expiredSubscriptions.length > 0) {
        logger.info("Checking for expired subscriptions", {
          userIds: [userWallet.userId],
          userIdsCount: 1,
          gracePeriodCutoff,
        });

        logger.info("Found expired subscriptions", {
          count: expiredSubscriptions.length,
          subscriptions: expiredSubscriptions.map((s) => ({
            id: s.id,
            userId: s.userId,
            status: s.status,
            currentPeriodEnd: s.currentPeriodEnd,
            gracePeriodEndsAt: s.gracePeriodEndsAt,
          })),
        });
      }

      // Cancel expired subscriptions and revoke remaining subscription credits
      for (const sub of expiredSubscriptions) {
        try {
          // Paid renewal takes the subscription lock before the wallet too.
          // Keep the canceled status, revoked packs and expiry ledger together.
          const result = await withTransaction(logger, async (tx) => {
            const [ended] = await tx
              .update(subscriptions)
              .set({
                status: SubscriptionStatus.CANCELED,
                endedAt:
                  sub.endedAt ?? sub.gracePeriodEndsAt ?? sub.currentPeriodEnd,
                updatedAt: new Date(),
              })
              .where(
                and(
                  eq(subscriptions.id, sub.id),
                  eq(subscriptions.status, sub.status),
                  eq(subscriptions.provider, sub.provider),
                  graceEnded,
                ),
              )
              .returning({ id: subscriptions.id });
            if (!ended) {
              return null;
            }

            // During the Stripe shutdown, issued packs keep their own expiry.
            const keepIssuedCredits =
              sub.provider === PaymentProvider.STRIPE &&
              paymentEnv.STRIPE_CHECKOUT_PAUSED === "true";
            if (keepIssuedCredits) {
              return { packsRevoked: null };
            }

            const [wallet] = await tx
              .select()
              .from(creditWallets)
              .where(eq(creditWallets.id, userWallet.id))
              .for("no key update")
              .limit(1);
            if (!wallet) {
              return { packsRevoked: null };
            }

            const subPacks = await tx
              .select()
              .from(creditPacks)
              .where(
                and(
                  eq(creditPacks.walletId, wallet.id),
                  eq(creditPacks.type, CreditPackType.SUBSCRIPTION),
                  gt(creditPacks.remaining, 0),
                ),
              )
              .for("update");

            for (const pack of subPacks) {
              const [updated] = await tx
                .update(creditWallets)
                .set({
                  balance: sql`GREATEST(0, ${creditWallets.balance} - ${pack.remaining})`,
                  updatedAt: new Date(),
                })
                .where(eq(creditWallets.id, wallet.id))
                .returning({ balance: creditWallets.balance });

              await tx.insert(creditTransactions).values({
                walletId: wallet.id,
                amount: -pack.remaining,
                balanceAfter: updated?.balance ?? 0,
                type: CreditTransactionType.EXPIRY,
                packId: pack.id,
                freePeriodId: wallet.freePeriodId,
                metadata: {
                  expiredPackId: pack.id,
                  expiredAmount: pack.remaining,
                  originalAmount: pack.originalAmount,
                  reason: "subscription_grace_period_expired",
                  sessionId: pack.metadata?.sessionId,
                },
              });
              await tx.delete(creditPacks).where(eq(creditPacks.id, pack.id));
            }
            return { packsRevoked: subPacks.length };
          });
          if (!result) {
            continue;
          }
          if (result.packsRevoked !== null) {
            logger.info("Revoked subscription credits after grace period", {
              userId: sub.userId,
              packsRevoked: result.packsRevoked,
            });
          }

          logger.info("Auto-canceled subscription after grace period", {
            subscriptionId: sub.id,
            userId: sub.userId,
            gracePeriodEndsAt: sub.gracePeriodEndsAt,
            currentPeriodEnd: sub.currentPeriodEnd,
            reason: sub.gracePeriodEndsAt
              ? "grace_period_expired"
              : "missed_webhook_period_expired",
          });
        } catch (error) {
          logger.error("Failed to cancel subscription after grace period", {
            subscriptionId: sub.id,
            error: parseError(error),
          });
        }
      }
    }
  }

  /**
   * Calculate balance across all wallets in pool
   * Enforces pool limit: max `allowance` free credits available per period
   * Refetches wallets to get current balances after any deductions
   * AUTOMATIC EXPIRATION: Expires old credits before calculating balance
   */
  private static async calculatePoolBalance(
    pool: CreditPool,
    allowance: number,
    logger: EndpointLogger,
  ): Promise<CreditsGetResponseOutput> {
    // Refetch all wallets to get current balances
    const walletIds = [
      pool.userWallet?.id,
      ...pool.leadWallets.map((w) => w.id),
    ].filter((id): id is string => id !== undefined);

    // AUTOMATIC EXPIRATION: Expire old credits before calculating balance.
    // Guest lead pools hold no subscription packs.
    if (pool.userWallet) {
      await CreditRepository.expireExpiredCreditsForWallets(
        walletIds,
        pool.userWallet,
        logger,
      );
    }

    const currentWallets =
      walletIds.length > 0
        ? await db
            .select()
            .from(creditWallets)
            .where(inArray(creditWallets.id, walletIds))
        : [];

    let totalFreeInWallets = 0;
    let totalPaid = 0;
    let totalExpiring = 0;
    let totalPermanent = 0;
    let totalEarned = 0;
    let packCapacity = 0;
    let earliestExpiry: Date | null = null;

    const now = new Date();

    for (const wallet of currentWallets) {
      if (wallet.leadId !== null) {
        totalFreeInWallets += wallet.freeCreditsRemaining;
      }

      // Paid credits = exactly what deductCredits can walk: spendable packs
      // on the pool's USER wallet (see ./funding.ts). wallet.balance is only
      // a cached sum; a balance no spendable pack backs must never pass the
      // pre-generation check, or the provider runs and the charge fails.
      if (wallet.id !== pool.userWallet?.id) {
        continue;
      }
      const packs = await db
        .select()
        .from(creditPacks)
        .where(and(eq(creditPacks.walletId, wallet.id), spendablePacks(now)));

      for (const pack of packs) {
        totalPaid += pack.remaining;
        packCapacity += pack.originalAmount;
        if (pack.type === CreditPackType.SUBSCRIPTION && pack.expiresAt) {
          totalExpiring += pack.remaining;
          if (!earliestExpiry || pack.expiresAt < earliestExpiry) {
            earliestExpiry = pack.expiresAt;
          }
        } else if (pack.type === CreditPackType.EARNED) {
          totalEarned += pack.remaining;
        } else {
          totalPermanent += pack.remaining;
        }
      }
    }

    // Calculate how many free credits have been spent this period
    // Use the ACTUAL period ID from CURRENT wallets (not stale pool data)
    const leadWallets = currentWallets.filter((w) => w.leadId !== null);
    let freeCreditsSpentThisPeriod = 0;

    if (leadWallets.length > 0) {
      // Use the current calendar period - all lead wallets in a pool share the
      // same month after ensureMonthlyFreeCreditsForPool advances them together.
      const activePeriodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

      const leadWalletIds = leadWallets.map((w) => w.id);

      // Count ALL free-credit USAGE in this period across all lead wallets.
      // Do NOT filter by latestGrant cutoff - after a pool merge, each lead has
      // its own FREE_GRANT timestamp and filtering would miss the older lead's spending.
      const [usage] = await db
        .select({ spent: monthlyFreeUsageTotal })
        .from(creditTransactions)
        .where(
          and(
            inArray(creditTransactions.walletId, leadWalletIds),
            eq(creditTransactions.freePeriodId, activePeriodId),
            eq(creditTransactions.type, CreditTransactionType.USAGE),
          ),
        );

      freeCreditsSpentThisPeriod = usage?.spent ?? 0;
    }

    // Enforce pool limit: max `allowance` free credits can be spent per period
    const freeCreditsAvailable = computeFreeAvailable({
      allowance,
      spentThisPeriod: freeCreditsSpentThisPeriod,
      remainingInWallets: totalFreeInWallets,
    });

    return {
      total: freeCreditsAvailable + totalPaid,
      free: freeCreditsAvailable,
      expiring: totalExpiring,
      permanent: totalPermanent,
      earned: totalEarned,
      expiresAt: earliestExpiry ?? null,
      capacity: packCapacity + allowance,
    };
  }

  /**
   * Get or create wallet for a user
   * Per spec: User wallet gets created with 0 free credits (not 20)
   * Free credits come from lead wallets during redistribution
   * ATOMIC: Wallet creation wrapped in database transaction
   */
  private static async getOrCreateUserWallet(
    userId: string,
    logger: EndpointLogger,
    t: CreditsT,
    transaction?: DbTransaction,
  ): Promise<ResponseType<CreditWallet>> {
    const executor = transaction ?? db;
    const [existingWallet] = await executor
      .select()
      .from(creditWallets)
      .where(eq(creditWallets.userId, userId))
      .limit(1);

    if (existingWallet) {
      // CRITICAL: Enforce that user wallets NEVER have free credits
      // If existing wallet has free credits, reset to 0 (data migration/fix)
      if (existingWallet.freeCreditsRemaining > 0) {
        logger.warn("User wallet has free credits - resetting to 0", {
          userId,
          walletId: existingWallet.id,
          freeCreditsRemaining: existingWallet.freeCreditsRemaining,
        });
        const [updated] = await executor
          .update(creditWallets)
          .set({ freeCreditsRemaining: 0 })
          .where(eq(creditWallets.id, existingWallet.id))
          .returning();

        if (updated) {
          return success(updated);
        }
      }

      // Backfill freePeriodId if it's null (for existing wallets)
      if (!existingWallet.freePeriodId && existingWallet.freePeriodStart) {
        const periodId = `${existingWallet.freePeriodStart.getFullYear()}-${String(existingWallet.freePeriodStart.getMonth() + 1).padStart(2, "0")}`;
        const [updated] = await executor
          .update(creditWallets)
          .set({ freePeriodId: periodId })
          .where(eq(creditWallets.id, existingWallet.id))
          .returning();

        if (updated) {
          logger.debug("Backfilled freePeriodId for user wallet", {
            walletId: existingWallet.id,
            periodId,
          });
          return success(updated);
        }
      }
      return success(existingWallet);
    }

    // Create new wallet for user with 0 free credits (per spec)
    // No FREE_GRANT transaction - user gets 0 initial free credits
    const initialCredits = 0;
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    try {
      const newWallet = await withTransaction(
        logger,
        async (tx) => {
          if (!(await CreditRepository.lockWalletOwner(tx, userId))) {
            return null;
          }
          const [wallet] = await tx
            .insert(creditWallets)
            .values({
              userId,
              balance: 0,
              freeCreditsRemaining: initialCredits,
              freePeriodStart: now,
              freePeriodId: periodId,
            })
            .onConflictDoNothing() // Handle race condition
            .returning();

          if (wallet) {
            // CRITICAL: User wallets ALWAYS have 0 free credits
            // Free credits can ONLY exist in lead wallets
            // User wallets contain ONLY paid credits from purchases

            logger.debug("Created new user wallet", {
              userId,
              walletId: wallet.id,
              initialCredits: 0,
              periodId,
            });
          }

          return wallet;
        },
        undefined,
        transaction,
      );

      if (newWallet === null) {
        return CreditRepository.walletOwnerMissing(t);
      }
      if (newWallet) {
        return success(newWallet);
      }
    } catch (error) {
      logger.warn(
        "Wallet creation transaction failed, checking for race condition",
        {
          userId,
          error: parseError(error),
        },
      );
    }

    // Race condition: another process created it, fetch it
    const [wallet] = await executor
      .select()
      .from(creditWallets)
      .where(eq(creditWallets.userId, userId))
      .limit(1);

    if (!wallet) {
      logger.error("Failed to retrieve user wallet after creation attempt", {
        userId,
      });
      return fail({
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: t("errors.walletCreationFailed"),
      });
    }

    return success(wallet);
  }

  /** Serialize wallet work with account erasure, which locks the user first. */
  private static async lockWalletOwner(
    tx: DbTransaction,
    userId: string,
  ): Promise<boolean> {
    const [owner] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .for("key share");
    return owner !== undefined;
  }

  private static walletOwnerMissing(t: CreditsT): ErrorResponseType {
    return fail({
      message: t("errors.userNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  /**
   * Get or create wallet for a lead
   * ATOMIC: Wallet creation and FREE_GRANT transaction are wrapped in database transaction
   * Grants the guest allowance when creating a new lead wallet (pool-aware)
   *
   * @param leadId - The lead ID to get/create wallet for
   * @param logger - Logger instance
   */
  private static async getOrCreateLeadWallet(
    leadId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditWallet>> {
    const [existingWallet] = await db
      .select()
      .from(creditWallets)
      .where(eq(creditWallets.leadId, leadId))
      .limit(1);

    if (existingWallet) {
      // Backfill freePeriodId if it's null (for existing wallets)
      if (!existingWallet.freePeriodId && existingWallet.freePeriodStart) {
        const periodId = `${existingWallet.freePeriodStart.getFullYear()}-${String(existingWallet.freePeriodStart.getMonth() + 1).padStart(2, "0")}`;
        const [updated] = await db
          .update(creditWallets)
          .set({ freePeriodId: periodId })
          .where(eq(creditWallets.id, existingWallet.id))
          .returning();

        if (updated) {
          logger.debug("Backfilled freePeriodId for lead wallet", {
            walletId: existingWallet.id,
            periodId,
          });
          return success(updated);
        }
      }
      return success(existingWallet);
    }

    // Create new wallet for lead - ATOMIC operation
    // Grant free credits only if the lead's pool doesn't already have them
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    // Check if the pool (guest graph, or the owning account's whole pool)
    // already has free credits in this period
    const ownerUserId = await CreditRepository.findPoolOwner(leadId);
    if (!ownerUserId) {
      // Same-IP links are made after the lead row commits (outside the
      // request deadline); the guest pool must include them before its
      // first wallet decides on a fresh allowance.
      await ensureGuestIpLinks(leadId, logger);
    }
    const connectedLeadIds = ownerUserId
      ? [
          ...new Set([
            leadId,
            ...(await CreditRepository.findUserPoolLeadIds(ownerUserId)),
          ]),
        ]
      : [];
    const guestPool = db
      .$with("wallet_guest_pool")
      .as(
        db
          .select({ leadId: sql<string>`pool.lead_id`.as("lead_id") })
          .from(sql`(${guestPoolLeadIdsSql(leadId)}) pool`),
      );
    const existingPoolWallets =
      ownerUserId && connectedLeadIds.length > 1
        ? await db
            .select()
            .from(creditWallets)
            .where(inArray(creditWallets.leadId, connectedLeadIds))
        : ownerUserId
          ? []
          : await db.with(guestPool).select().from(creditWallets).where(sql`
                ${creditWallets.leadId} IN (SELECT lead_id FROM ${guestPool})
                AND EXISTS (SELECT 1 FROM ${guestPool} WHERE lead_id <> ${leadId}::uuid)
              `);
    const poolFreeCredits = existingPoolWallets.reduce(
      (sum, w) => sum + (w.freeCreditsRemaining ?? 0),
      0,
    );
    // New lead wallets start at the guest allowance. Higher tiers (signed-in,
    // newsletter) are topped up by ensureMonthlyFreeCreditsForPool on next access.
    // A brand-new guest pool (no account, no linked wallets) uses one of its
    // subnet's daily guest pool slots; beyond the quota it starts empty.
    const isNewGuestPool = !ownerUserId && existingPoolWallets.length === 0;
    const withinGuestQuota = isNewGuestPool
      ? await claimGuestPool(leadId, logger)
      : true;
    const initialCredits =
      !withinGuestQuota || poolFreeCredits >= FREE_CREDIT_ALLOWANCE.guest
        ? 0
        : Math.min(
            CreditRepository.getInitialFreeCredits(locale),
            FREE_CREDIT_ALLOWANCE.guest - poolFreeCredits,
          );

    const initialGrantKey = `free:lead:${leadId}:${periodId}:initial`;

    try {
      const newWallet = await withTransaction(logger, async (tx) => {
        const [wallet] = await tx
          .insert(creditWallets)
          .values({
            leadId,
            balance: 0,
            freeCreditsRemaining: 0,
            freePeriodStart: now,
            freePeriodId: periodId,
          })
          .onConflictDoNothing() // Handle race condition with UNIQUE constraint
          .returning();

        if (!wallet) {
          return undefined;
        }

        let finalWallet = wallet;
        let grantedCredits = 0;
        if (initialCredits > 0) {
          // Probe uq_transactions_grant_key before INSERT so an already-used
          // period grant (for example an archived pre-deletion wallet for this
          // lead) neither aborts wallet creation nor emits a PostgreSQL 23505
          // duplicate-key error.
          const [existingGrant] = await tx
            .select({ id: creditTransactions.id })
            .from(creditTransactions)
            .where(
              sql`${creditTransactions.metadata}->>'grantKey' = ${initialGrantKey}`,
            )
            .limit(1);
          if (!existingGrant) {
            const [grantRow] = await tx
              .insert(creditTransactions)
              .values({
                walletId: wallet.id,
                amount: initialCredits,
                balanceAfter: 0, // Pack balance is 0, free credits are separate
                type: CreditTransactionType.FREE_GRANT,
                freePeriodId: periodId,
                metadata: {
                  reason: "initial_grant",
                  tierVersion: FREE_GRANT_TIER_VERSION,
                  tier: "guest",
                  grantKey: initialGrantKey,
                  freeCreditsRemaining: initialCredits,
                },
              })
              .onConflictDoNothing()
              .returning({ id: creditTransactions.id });
            if (grantRow) {
              const [funded] = await tx
                .update(creditWallets)
                .set({ freeCreditsRemaining: initialCredits })
                .where(eq(creditWallets.id, wallet.id))
                .returning();
              if (funded) {
                finalWallet = funded;
              }
              grantedCredits = initialCredits;
            }
          }
        }

        logger.debug("Created new lead wallet", {
          leadId,
          walletId: finalWallet.id,
          initialCredits: grantedCredits,
          poolFreeCredits,
          periodId,
        });

        return finalWallet;
      });

      if (newWallet) {
        return success(newWallet);
      }
    } catch (error) {
      logger.warn(
        "Wallet creation transaction failed, checking for race condition",
        {
          leadId,
          error: parseError(error),
        },
      );
    }

    // Race condition: another process created it, fetch it
    const [wallet] = await db
      .select()
      .from(creditWallets)
      .where(eq(creditWallets.leadId, leadId))
      .limit(1);

    if (!wallet) {
      logger.error("Failed to retrieve lead wallet after creation attempt", {
        leadId,
      });
      return fail({
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: t("errors.walletCreationFailed"),
      });
    }

    return success(wallet);
  }

  /**
   * Resolve the pool's monthly free allowance (tier + confirmed newsletter bonus),
   * plus what the same pool would have had under the pre-2026-11 tiers.
   */
  private static async resolvePoolFreeAllowance(
    pool: CreditPool,
    logger: EndpointLogger,
  ): Promise<{
    allowance: number;
    legacyAllowance: number;
    tier: FreeTier;
    access: FreeCreditsAccess;
  }> {
    const userId = pool.userWallet?.userId ?? null;
    const isUserPool = pool.poolType === "USER_POOL" && userId !== null;
    const leadIds = pool.leadWallets
      .map((w) => w.leadId)
      .filter((id): id is string => id !== null);

    if (!isUserPool || !userId) {
      const ownerLeadId = leadIds[0];
      const eligible = ownerLeadId
        ? await claimGuestPool(ownerLeadId, undefined)
        : true;
      const input = { isUserPool: false, hasConfirmedNewsletter: false };
      return {
        allowance: eligible ? computeFreeAllowance(input) : 0,
        legacyAllowance: eligible ? computeLegacyFreeAllowance(input) : 0,
        tier: "guest",
        access: "active",
      };
    }

    const [access, newsletterConfirmedAt] = await Promise.all([
      resolveAccountFreeAccess(userId),
      poolNewsletterConfirmedAt({ userId, leadIds }),
    ]);
    // Newsletter bonus is account-only, one new bonus per network per month
    const hasConfirmedNewsletter =
      access === "active"
        ? await resolveNewsletterBonus(
            { userId, confirmedAt: newsletterConfirmedAt },
            logger,
          )
        : false;
    const accountInput = { isUserPool: true, hasConfirmedNewsletter };
    // What the pre-2026-11 rules granted stays until the next refill
    const legacyAllowance = computeLegacyFreeAllowance(accountInput);
    if (access === "verifyEmail") {
      // Accounts created under the anti-farming rules get NO free credits
      // until the email is verified: every account is its own pool, so a
      // guest share per unverified account let one IP script N x 20 credits
      // past the guest subnet budget (sweep from one IP, 2026-11-16).
      if (await isBudgetedAccount(userId)) {
        return { allowance: 0, legacyAllowance: 0, tier: "guest", access };
      }
      // Accounts from before the rule keep the guest share, or the account
      // tier already granted this period (no upgrades) until the next refill.
      const guestAllowance = computeFreeAllowance({
        isUserPool: false,
        hasConfirmedNewsletter: false,
      });
      const graceCap = await grandfatheredUnverifiedCap({
        userId,
        leadWalletIds: pool.leadWallets.map((w) => w.id),
      });
      if (graceCap > guestAllowance) {
        return {
          allowance: graceCap,
          legacyAllowance,
          tier:
            graceCap >
            computeFreeAllowance({
              isUserPool: true,
              hasConfirmedNewsletter: false,
            })
              ? "accountNewsletter"
              : "account",
          access,
        };
      }
      return {
        allowance: guestAllowance,
        legacyAllowance,
        tier: "guest",
        access,
      };
    }
    return {
      allowance: computeFreeAllowance(accountInput),
      legacyAllowance,
      tier: computeFreeTier(accountInput),
      access,
    };
  }

  private static toFreeStatus(
    access: FreeCreditsAccess,
  ): typeof FreeCreditsStatusValue {
    switch (access) {
      case "verifyEmail":
        return FreeCreditsStatus.VERIFY_EMAIL;
      case "sharedPool":
        return FreeCreditsStatus.SUBNET_LIMIT;
      default:
        return FreeCreditsStatus.ACTIVE;
    }
  }

  /**
   * Bounded cache of userIds whose immutable pre-signup guest carryover window
   * has already been settled (either applied via grantKey or confirmed 0).
   * Prevents every credit check during the 48 h young-wallet window from
   * re-scanning 24 h of credit_transactions and credit_wallets when carry = 0.
   */
  private static readonly signupCarryoverSettled = new Set<string>();
  private static readonly SIGNUP_CARRYOVER_CACHE_MAX = 4096;

  private static markSignupCarryoverSettled(userId: string): void {
    if (
      CreditRepository.signupCarryoverSettled.size >=
      CreditRepository.SIGNUP_CARRYOVER_CACHE_MAX
    ) {
      const oldest = CreditRepository.signupCarryoverSettled
        .values()
        .next().value;
      if (oldest !== undefined) {
        CreditRepository.signupCarryoverSettled.delete(oldest);
      }
    }
    CreditRepository.signupCarryoverSettled.add(userId);
  }

  /**
   * Apply any uncounted guest spend from the signup IP in the 24 h before
   * signup once against the new account: one usage row, keyed so it never
   * repeats. Only checked while the account's wallet is young.
   */
  private static async applySignupGuestCarryover(
    pool: CreditPool,
    allowance: number,
    logger: EndpointLogger,
  ): Promise<void> {
    const userWallet = pool.userWallet;
    const userId = userWallet?.userId;
    if (pool.poolType !== "USER_POOL" || !userWallet || !userId) {
      return;
    }
    const youngForMs = 2 * SIGNUP_GUEST_SPEND_LOOKBACK_HOURS * 3_600_000;
    if (Date.now() - userWallet.createdAt.getTime() > youngForMs) {
      CreditRepository.signupCarryoverSettled.delete(userId);
      return;
    }
    if (CreditRepository.signupCarryoverSettled.has(userId)) {
      return;
    }
    const grantKey = signupCarryoverGrantKey(userId);
    const [done] = await db
      .select({ id: creditTransactions.id })
      .from(creditTransactions)
      .where(sql`${creditTransactions.metadata}->>'grantKey' = ${grantKey}`)
      .limit(1);
    if (done) {
      CreditRepository.markSignupCarryoverSettled(userId);
      return;
    }
    const poolLeadIds = pool.leadWallets
      .map((w) => w.leadId)
      .filter((id): id is string => id !== null);
    const carryover = await signupGuestCarryover({ userId, poolLeadIds });
    const carry = carryover?.amount ?? 0;
    const target = pool.leadWallets.toSorted(
      (a, b) => a.freePeriodStart.getTime() - b.freePeriodStart.getTime(),
    )[0];
    if (!carryover) {
      return;
    }
    if (carry <= 0) {
      CreditRepository.markSignupCarryoverSettled(userId);
      return;
    }
    if (!target) {
      return;
    }
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    // balance_after = what the pool can still spend once the carry counts.
    // The carry moves no wallet balance: free credits are capped by
    // allowance - spent this period, and the top-up that runs right after
    // this brings the wallets to exactly that.
    const leadWalletIds = pool.leadWallets.map((w) => w.id);
    const [periodUsage] = await db
      .select({ spent: monthlyFreeUsageTotal })
      .from(creditTransactions)
      .where(
        and(
          inArray(creditTransactions.walletId, leadWalletIds),
          eq(creditTransactions.freePeriodId, periodId),
          eq(creditTransactions.type, CreditTransactionType.USAGE),
        ),
      );
    const spentThisPeriod = periodUsage?.spent ?? 0;
    const freeAfter = Math.max(0, allowance - spentThisPeriod - carry);
    await db
      .insert(creditTransactions)
      .values({
        walletId: target.id,
        amount: -carry,
        balanceAfter: freeAfter + userWallet.balance,
        type: CreditTransactionType.USAGE,
        // Guest spend: a guest pool only ever holds the plain allowance.
        fundingType: CreditFundingType.FREE_ALLOWANCE,
        freePeriodId: periodId,
        metadata: {
          cost: carry,
          freeCreditsUsed: carry,
          packCreditsUsed: 0,
          signupCarryover: true,
          carriedUntil: carryover.carriedUntil.toISOString(),
          grantKey,
        },
      })
      .onConflictDoNothing();
    CreditRepository.markSignupCarryoverSettled(userId);
    logger.debug("Counted guest spend from the signup IP against the account", {
      userId,
      carry,
    });
  }

  /**
   * Keep the pool's free credits current and return its monthly allowance.
   * 1. New calendar month -> reset the pool to the allowance.
   * 2. Allowance rose mid-month (signup, newsletter confirmed) -> top up the difference once.
   * 3. Tier cut mid-month -> keep what was already granted until the next refill.
   * The returned allowance is the cap every balance/deduction path must use.
   */
  private static async ensureMonthlyFreeCreditsForPool(
    pool: CreditPool,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<number> {
    return (await CreditRepository.ensurePoolFreeCredits(pool, logger, locale))
      .cap;
  }

  /**
   * ensureMonthlyFreeCreditsForPool + why the pool has (or lacks) its free tiers.
   */
  private static async ensurePoolFreeCredits(
    pool: CreditPool,
    logger: EndpointLogger,
    // oxlint-disable-next-line no-unused-vars -- kept for call-site stability; allowance no longer depends on locale
    locale: CountryLanguage,
  ): Promise<{
    cap: number;
    access: FreeCreditsAccess;
    newsletterBonusApplied: boolean;
  }> {
    const { allowance, legacyAllowance, tier, access } =
      await CreditRepository.resolvePoolFreeAllowance(pool, logger);
    if (access === "active" && allowance > 0) {
      pool.relatedFreePool =
        (await resolveRelatedFreePool(
          CreditRepository.poolGrantKey(pool),
          logger,
        )) ?? undefined;
    }
    if (!isHostingFreePool(pool.relatedFreePool?.anchor)) {
      await CreditRepository.applySignupGuestCarryover(pool, allowance, logger);
    }
    await CreditRepository.resetMonthlyFreeCreditsIfNeeded(
      pool,
      allowance,
      tier,
      logger,
    );
    const cap = await CreditRepository.topUpFreeAllowanceForPool(
      pool,
      allowance,
      legacyAllowance,
      tier,
      logger,
    );
    return {
      cap,
      access,
      newsletterBonusApplied:
        access === "active" && tier === "accountNewsletter",
    };
  }

  /** Convert the shared budget into a cap for this account's private wallets. */
  private static async relatedFreeCap(
    pool: CreditPool,
    allowance: number,
    tx?: Parameters<Parameters<typeof db.transaction>[0]>[0],
  ): Promise<{ cap: number; showShared: boolean }> {
    if (!pool.relatedFreePool) {
      return { cap: allowance, showShared: false };
    }
    return await readRelatedMonthlyFreeCap(
      pool.relatedFreePool,
      pool.leadWallets.map((wallet) => wallet.id),
      allowance,
      tx,
      tx !== undefined,
    );
  }

  /**
   * Stable pool identity for grant idempotency keys: the account, or the guest
   * pool's oldest lead.
   */
  private static poolGrantKey(pool: CreditPool): string {
    const userId = pool.userWallet?.userId;
    if (pool.poolType === "USER_POOL" && userId) {
      return `user:${userId}`;
    }
    const oldest = pool.leadWallets.toSorted(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    )[0];
    return `lead:${oldest?.leadId ?? pool.poolId}`;
  }

  /**
   * Top up a pool whose allowance rose mid-period.
   * Adds min(allowance - grantedThisPeriod, allowance - spent - remaining):
   * - bounded by what was already GRANTED this period, so zeroed or spent credits
   *   are never regenerated and repeated calls are idempotent
   * - bounded by what is still owed, so legacy wallets without grant rows never overshoot
   */
  private static async topUpFreeAllowanceForPool(
    pool: CreditPool,
    currentAllowance: number,
    legacyAllowance: number,
    tier: FreeTier,
    logger: EndpointLogger,
  ): Promise<number> {
    const leadWalletIds = pool.leadWallets.map((w) => w.id);
    if (leadWalletIds.length === 0) {
      return currentAllowance;
    }
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const poolGrantKey = CreditRepository.poolGrantKey(pool);

    const readTopUp = async (
      tx: Pick<Parameters<Parameters<typeof db.transaction>[0]>[0], "select">,
      lock: boolean,
    ): Promise<{
      allowance: number;
      topUpKey: string;
      topUp: number;
      grantAmount: number;
      target: CreditWallet | undefined;
    }> => {
      const walletsQuery = tx
        .select()
        .from(creditWallets)
        .where(inArray(creditWallets.id, leadWalletIds));
      const periodQuery = tx
        .select({
          type: creditTransactions.type,
          amount: creditTransactions.amount,
          metadata: creditTransactions.metadata,
          monthlyFreeUsed: sql<number>`${monthlyFreeUsageCredits}::float8`,
        })
        .from(creditTransactions)
        .where(
          and(
            inArray(creditTransactions.walletId, leadWalletIds),
            eq(creditTransactions.freePeriodId, periodId),
            inArray(creditTransactions.type, [
              CreditTransactionType.USAGE,
              CreditTransactionType.FREE_GRANT,
            ]),
          ),
        );
      // Under the lock the rows count only once the wallets are held.
      const [wallets, periodTxs] = lock
        ? [await walletsQuery.for("no key update"), await periodQuery]
        : await Promise.all([walletsQuery, periodQuery]);

      const legacyGrantedThisPeriod =
        legacyAllowance > currentAllowance
          ? periodTxs.reduce(
              (sum, { type, metadata, amount }) =>
                type === CreditTransactionType.FREE_GRANT &&
                "reason" in metadata &&
                metadata.reason !== "admin_grant" &&
                !("tierVersion" in metadata && metadata.tierVersion)
                  ? sum + amount
                  : sum,
              0,
            )
          : 0;
      const allowance = computeGrandfatheredFreeCap({
        allowance: currentAllowance,
        legacyAllowance,
        legacyGrantedThisPeriod,
      });
      const topUpKey = `free:${poolGrantKey}:${periodId}:topup-${String(allowance)}`;

      let spentThisPeriod = 0;
      let grantedThisPeriod = 0;
      // Highest cap the pool's grants already reached this month (a device's
      // first-visit grant is the guest cap). The grant row states the full tier
      // step (e.g. +50 newsletter) even when the pool's wallets already hold part
      // of it from linked devices; the history's shared-limit row nets that out.
      let reachedCap = 0;
      let alreadyRecorded = false;
      for (const row of periodTxs) {
        const meta = row.metadata;
        if (
          row.type === CreditTransactionType.USAGE &&
          !(
            isHostingFreePool(pool.relatedFreePool?.anchor) &&
            "signupCarryover" in meta &&
            meta.signupCarryover
          )
        ) {
          spentThisPeriod += row.monthlyFreeUsed;
        } else if ("reason" in meta && meta.reason !== "admin_grant") {
          grantedThisPeriod += row.amount;
          reachedCap = Math.max(
            reachedCap,
            meta.reason === "initial_grant"
              ? FREE_CREDIT_ALLOWANCE.guest
              : "totalPoolFreeCredits" in meta
                ? (meta.totalPoolFreeCredits ?? row.amount)
                : row.amount,
          );
          if ("grantKey" in meta && meta.grantKey === topUpKey) {
            alreadyRecorded = true;
          }
        }
      }
      const remainingInWallets = wallets.reduce(
        (sum, w) => sum + w.freeCreditsRemaining,
        0,
      );
      const owed = computeFreeTopUp({
        allowance,
        spentThisPeriod,
        remainingInWallets,
      });
      // Grants above the cap already reached (each linked device's first-visit
      // 20, a tier row whose step linked devices already held) are not "given"
      // twice: the zero-regeneration guard only counts up to that cap.
      const effectiveGranted =
        reachedCap > 0
          ? Math.min(grantedThisPeriod, reachedCap)
          : grantedThisPeriod;
      const topUp = Math.max(0, Math.min(allowance - effectiveGranted, owed));
      const tierStep = reachedCap > 0 ? Math.max(0, allowance - reachedCap) : 0;
      const grantAmount = alreadyRecorded ? 0 : Math.max(topUp, tierStep);
      const target = wallets.toSorted(
        (a, b) => a.freePeriodStart.getTime() - b.freePeriodStart.getTime(),
      )[0];
      return { allowance, topUpKey, topUp, grantAmount, target };
    };

    // Cheap unlocked check first - the hot path almost always ends here
    const probe = await readTopUp(db, false);
    if (probe.grantAmount <= 0) {
      return probe.allowance;
    }

    return await withTransaction(logger, async (tx) => {
      const { allowance, topUpKey, topUp, grantAmount, target } =
        await readTopUp(tx, true);
      if (grantAmount <= 0 || !target) {
        return allowance;
      }
      const freeAfter = target.freeCreditsRemaining + topUp;
      // The grant row goes first: its unique grantKey (pool + month + cap reached)
      // makes a concurrent or repeated top-up a no-op.
      const [grantRow] = await tx
        .insert(creditTransactions)
        .values({
          walletId: target.id,
          amount: grantAmount,
          balanceAfter: freeAfter + (pool.userWallet?.balance ?? 0),
          type: CreditTransactionType.FREE_GRANT,
          freePeriodId: periodId,
          metadata: {
            reason: "allowance_topup",
            tierVersion: FREE_GRANT_TIER_VERSION,
            tier,
            grantKey: topUpKey,
            creditedAmount: topUp,
            freeCreditsRemaining: freeAfter,
            totalPoolFreeCredits: allowance,
          },
        })
        .onConflictDoNothing()
        .returning({ id: creditTransactions.id });
      if (!grantRow || topUp <= 0) {
        return allowance;
      }
      // Compare-and-swap on the value we read: a concurrent top-up or deduction
      // makes this a no-op (retried on the next read) instead of a double grant.
      // Row locks alone are not enough on PGlite, where pooled clients share one session.
      const [swapped] = await tx
        .update(creditWallets)
        .set({ freeCreditsRemaining: freeAfter, updatedAt: now })
        .where(
          and(
            eq(creditWallets.id, target.id),
            eq(creditWallets.freeCreditsRemaining, target.freeCreditsRemaining),
          ),
        )
        .returning({ id: creditWallets.id });
      if (!swapped) {
        await tx
          .delete(creditTransactions)
          .where(eq(creditTransactions.id, grantRow.id));
        return allowance;
      }
      logger.debug("Topped up pool free allowance", {
        poolId: pool.poolId,
        walletId: target.id,
        topUp,
        allowance,
      });
      return allowance;
    });
  }

  /**
   * Check and reset monthly free credits for entire pool (pool-aware)
   * Per spec: "When any wallet in pool hits new month: Reset entire pool to its allowance"
   *
   * CRITICAL: Only reset when moving to a NEW period (future month), not when syncing old periods
   * This prevents resetting credits that were already spent in the current period
   */
  private static async resetMonthlyFreeCreditsIfNeeded(
    pool: CreditPool,
    allowance: number,
    tier: FreeTier,
    logger: EndpointLogger,
  ): Promise<void> {
    const now = new Date();

    const allWallets = [pool.userWallet, ...pool.leadWallets].filter(
      (w): w is CreditWallet => w !== null,
    );

    if (allWallets.length === 0) {
      return;
    }

    // CRITICAL: Free credits can ONLY exist in lead wallets, NEVER in user wallets
    const leadWallets = allWallets.filter((w) => w.leadId !== null);
    if (leadWallets.length === 0) {
      // No lead wallets - this shouldn't happen, but handle gracefully
      logger.warn("No lead wallets found in pool during monthly reset", {
        poolId: pool.poolId,
        poolType: pool.poolType,
        refusalDetail: {
          leadWalletEntries: pool.leadWallets.length,
          hasUserWallet: pool.userWallet !== null,
          hasRelatedFreePool: pool.relatedFreePool !== undefined,
          allowance,
          tier,
        },
      });
      return;
    }

    // CRITICAL: Always use the OLDEST lead wallet's period as the canonical period for the pool
    // When leads get linked, we maintain the oldest period going forward
    const oldestLeadWallet = leadWallets.reduce((oldest, current) =>
      current.freePeriodStart < oldest.freePeriodStart ? current : oldest,
    );

    // Use the oldest wallet's period as the pool's current period
    const oldestPeriodDate = new Date(oldestLeadWallet.freePeriodStart);
    const oldestPeriodMonth = oldestPeriodDate.getMonth();
    const oldestPeriodYear = oldestPeriodDate.getFullYear();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Check if the oldest wallet's period needs to advance
    const isNewMonth =
      currentYear > oldestPeriodYear ||
      (currentYear === oldestPeriodYear && currentMonth > oldestPeriodMonth);

    if (!isNewMonth) {
      // Still in same month as oldest wallet - no reset needed
      // Do NOT update freePeriodId - it must stay consistent with existing transactions
      return;
    }

    // Jump directly to current month (not just +1) to handle multi-month gaps
    const newPeriodId = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;

    logger.info("Pool needs monthly free credits reset", {
      poolId: pool.poolId,
      oldestWalletPeriod: oldestLeadWallet.freePeriodId,
      newPeriodId,
      oldestPeriodDate: oldestPeriodDate.toISOString(),
      daysSinceOldestPeriod: Math.floor(
        (now.getTime() - oldestPeriodDate.getTime()) / (1000 * 60 * 60 * 24),
      ),
      walletCount: allWallets.length,
      resetTime: now.toISOString(),
    });

    const totalFreeCreditsInPool = leadWallets.reduce(
      (sum, w) => sum + w.freeCreditsRemaining,
      0,
    );

    const maxFreeCreditsPerPool = allowance;

    await withTransaction(logger, async (tx) => {
      // Lock the oldest wallet first and re-check if period was already advanced
      // This prevents TOCTOU double-grants when concurrent requests both see isNewMonth=true
      const [lockedOldest] = await tx
        .select({ freePeriodId: creditWallets.freePeriodId })
        .from(creditWallets)
        .where(eq(creditWallets.id, oldestLeadWallet.id))
        .for("no key update")
        .limit(1);

      if (lockedOldest && lockedOldest.freePeriodId === newPeriodId) {
        logger.debug("Monthly reset already completed by concurrent request", {
          poolId: pool.poolId,
          freePeriodId: lockedOldest.freePeriodId,
          newPeriodId,
        });
        return;
      }

      // Calculate total pool balance (paid credits from all wallets + new free credits)
      const totalPaidBalance = allWallets.reduce(
        (sum, w) => sum + w.balance,
        0,
      );
      const totalBalanceAfterGrant = totalPaidBalance + maxFreeCreditsPerPool;

      // The month's grant row goes first: its unique grantKey (pool + month)
      // stops a second refill even when another request saw a different
      // oldest wallet for the same pool.
      const [grantRow] = await tx
        .insert(creditTransactions)
        .values({
          walletId: oldestLeadWallet.id,
          amount: maxFreeCreditsPerPool,
          balanceAfter: totalBalanceAfterGrant,
          type: CreditTransactionType.FREE_GRANT,
          freePeriodId: newPeriodId,
          metadata: {
            reason: "monthly_reset",
            tierVersion: FREE_GRANT_TIER_VERSION,
            tier,
            grantKey: `free:${CreditRepository.poolGrantKey(pool)}:${newPeriodId}:monthly`,
            freeCreditsRemaining: maxFreeCreditsPerPool,
            totalPoolFreeCredits: maxFreeCreditsPerPool,
          },
        })
        .onConflictDoNothing()
        .returning({ id: creditTransactions.id });
      if (!grantRow) {
        logger.debug("Monthly grant already recorded for this pool", {
          poolId: pool.poolId,
          newPeriodId,
        });
        return;
      }

      // CRITICAL: ALWAYS reset to exactly the pool allowance when entering new period
      // This ensures fresh credits each month, regardless of leftover from previous period

      // Reset all lead wallets to 0 first
      // CRITICAL: Set freePeriodStart to NOW (when reset happens), not to calculated period date
      // This ensures we only count transactions that happen AFTER this reset
      for (const wallet of leadWallets) {
        await tx
          .update(creditWallets)
          .set({
            freeCreditsRemaining: 0,
            freePeriodStart: now,
            freePeriodId: newPeriodId,
            updatedAt: now,
          })
          .where(eq(creditWallets.id, wallet.id));
      }

      // Grant the full allowance to the oldest lead wallet
      await tx
        .update(creditWallets)
        .set({
          freeCreditsRemaining: maxFreeCreditsPerPool,
          updatedAt: now,
        })
        .where(eq(creditWallets.id, oldestLeadWallet.id));

      logger.debug("Pool monthly free credits reset complete", {
        poolId: pool.poolId,
        oldestWalletId: oldestLeadWallet.id,
        totalWallets: allWallets.length,
        previousTotal: totalFreeCreditsInPool,
        newTotal: maxFreeCreditsPerPool,
        excessCreditsRemoved: totalFreeCreditsInPool > maxFreeCreditsPerPool,
      });

      // Update period for user wallet (no free credits in user wallet)
      if (pool.userWallet) {
        await tx
          .update(creditWallets)
          .set({
            freePeriodStart: now,
            freePeriodId: newPeriodId,
            updatedAt: now,
          })
          .where(eq(creditWallets.id, pool.userWallet.id));
      }
    });
  }

  /**
   * Balance for a logged-out device whose lead is linked to an account.
   * Mirrors deductCredits for a lead-only identifier: free credits come from the
   * account's whole pool (account cap, account-wide spending), paid credits are
   * not spendable without signing in - so they are not shown.
   */
  private static async getLinkedLeadFreeBalance(
    pool: CreditPool,
    leadId: string,
    freeAllowance: number,
    effectiveCap: number,
    logger: EndpointLogger,
  ): Promise<CreditsGetResponseOutput> {
    const result = await getPoolBalance.call(
      {
        p_user_id: pool.poolId,
        p_lead_id: leadId,
        p_free_cap: effectiveCap,
        p_period_id: monthPeriod(new Date()),
      },
      logger,
    );
    return {
      total: result.free,
      free: result.free,
      expiring: 0,
      permanent: 0,
      earned: 0,
      expiresAt: null,
      capacity: freeAllowance,
    };
  }

  /**
   * Get balance for identifier
   */
  static async getBalance(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: CreditsT,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditsGetResponseOutput>> {
    try {
      // Side effects first: ensure wallets exist + monthly reset
      let poolResult: ResponseType<CreditPool>;

      if (!user.isPublic) {
        poolResult = await CreditRepository.getUserPool(
          user.id,
          logger,
          t,
          locale,
        );
      } else if (user.leadId) {
        poolResult = await CreditRepository.getLeadPool(
          user.leadId,
          logger,
          t,
          locale,
        );
      } else {
        return fail({
          message: t("errors.invalidIdentifier"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }

      if (!poolResult.success) {
        return poolResult;
      }

      // Monthly free credit reset + tier top-up (side effect - must happen before balance read)
      const {
        cap: freeAllowance,
        access,
        newsletterBonusApplied,
      } = await CreditRepository.ensurePoolFreeCredits(
        poolResult.data,
        logger,
        locale,
      );
      const { cap, showShared } = await CreditRepository.relatedFreeCap(
        poolResult.data,
        freeAllowance,
      );
      const freeStatus = CreditRepository.toFreeStatus(
        showShared ? "sharedPool" : access,
      );

      if (user.isPublic && poolResult.data.poolType === "USER_POOL") {
        return success({
          ...(await CreditRepository.getLinkedLeadFreeBalance(
            poolResult.data,
            user.leadId,
            freeAllowance,
            cap,
            logger,
          )),
          freeStatus,
          monthlyFreeAllowance: freeAllowance,
        });
      }

      if (poolResult.data.poolType === "LEAD_POOL") {
        // Reuse the lead wallets resolved by getLeadPool instead of re-walking
        // guestPoolWalletLeadIdsSql inside getPoolBalance.
        const balance = await CreditRepository.calculatePoolBalance(
          poolResult.data,
          cap,
          logger,
        );
        return success({
          ...balance,
          capacity: balance.capacity + (freeAllowance - cap),
          freeStatus,
          monthlyFreeAllowance: freeAllowance,
        });
      }

      // Atomic balance calc: expiry + aggregation in one PG call
      const result = await getPoolBalance.call(
        {
          p_user_id: user.isPublic ? null : user.id,
          p_lead_id: user.leadId ?? null,
          p_free_cap: cap,
          p_period_id: monthPeriod(new Date()),
        },
        logger,
      );

      return success({
        total: result.total,
        free: result.free,
        expiring: result.expiring,
        permanent: result.permanent,
        earned: result.earned,
        expiresAt: result.expires_at ? new Date(result.expires_at) : null,
        capacity: result.capacity + (freeAllowance - cap),
        freeStatus,
        monthlyFreeAllowance: freeAllowance,
        newsletterBonusApplied,
      });
    } catch (error) {
      logger.error("Failed to get balance", parseError(error), {
        ...user,
      });
      return fail({
        message: t("errors.getBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get lead's credit balance (pool-based)
   * Sums all wallets in the lead's pool
   */
  static async getLeadBalance(
    leadId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<LeadBalance>> {
    try {
      // Side effects: ensure wallets exist + monthly reset
      const poolResult = await CreditRepository.getLeadPool(
        leadId,
        logger,
        t,
        locale,
      );
      if (!poolResult.success) {
        return poolResult;
      }

      const freeAllowance =
        await CreditRepository.ensureMonthlyFreeCreditsForPool(
          poolResult.data,
          logger,
          locale,
        );
      const { cap } = await CreditRepository.relatedFreeCap(
        poolResult.data,
        freeAllowance,
      );

      if (poolResult.data.poolType === "LEAD_POOL") {
        const balance = await CreditRepository.calculatePoolBalance(
          poolResult.data,
          cap,
          logger,
        );
        return success({ total: balance.total, free: balance.free });
      }

      // A signed-out visitor of an account: what it is shown and charged.
      const balance = await CreditRepository.getLinkedLeadFreeBalance(
        poolResult.data,
        leadId,
        freeAllowance,
        cap,
        logger,
      );
      return success({ total: balance.total, free: balance.free });
    } catch (error) {
      logger.error("Failed to get lead balance", parseError(error), { leadId });
      return fail({
        message: t("errors.getLeadBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get credit balance for user by summing all wallets in their pool
   */
  static async getCreditBalanceForUser(
    user: JwtPayloadType,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: CreditsT,
  ): Promise<ResponseType<CreditsGetResponseOutput>> {
    let stage = "resolve-pool";
    try {
      // Side effects first: ensure wallets exist + monthly reset
      let poolResult: ResponseType<CreditPool>;
      if (user.isPublic) {
        if (!user.leadId) {
          logger.debug(
            "Skipping credit balance lookup for leadless public request",
          );
          return fail({
            message: t("errors.getBalanceFailed"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          });
        }
        // Same pool resolution as deductions: a logged-out device whose lead
        // belongs to an account draws on that account's free allowance.
        poolResult = await CreditRepository.getLeadPool(
          user.leadId,
          logger,
          t,
          locale,
        );
      } else {
        poolResult = await CreditRepository.getUserPool(
          user.id,
          logger,
          t,
          locale,
        );
      }

      if (!poolResult.success) {
        logger.info("Credit balance pool resolution failed", {
          publicUser: user.isPublic,
          errorKey: poolResult.errorType.errorKey,
          poolWaiting: rawPool.waitingCount,
          poolCheckouts: describeAppPoolCheckouts(),
        });
        return poolResult;
      }

      // Monthly free credit reset + tier top-up (side effect)
      stage = "ensure-free-credits";
      const {
        cap: freeAllowance,
        access,
        newsletterBonusApplied,
      } = await CreditRepository.ensurePoolFreeCredits(
        poolResult.data,
        logger,
        locale,
      );
      const { cap, showShared } = await CreditRepository.relatedFreeCap(
        poolResult.data,
        freeAllowance,
      );
      const freeStatus = CreditRepository.toFreeStatus(
        showShared ? "sharedPool" : access,
      );

      if (user.isPublic && poolResult.data.poolType === "USER_POOL") {
        stage = "read-linked-lead-balance";
        return success({
          ...(await CreditRepository.getLinkedLeadFreeBalance(
            poolResult.data,
            user.leadId,
            freeAllowance,
            cap,
            logger,
          )),
          freeStatus,
          monthlyFreeAllowance: freeAllowance,
        });
      }

      if (poolResult.data.poolType === "LEAD_POOL") {
        // Reuse the lead wallets resolved by getLeadPool instead of re-walking
        // guestPoolWalletLeadIdsSql inside getPoolBalance.
        stage = "read-pool-balance";
        const balance = await CreditRepository.calculatePoolBalance(
          poolResult.data,
          cap,
          logger,
        );
        return success({
          ...balance,
          capacity: balance.capacity + (freeAllowance - cap),
          freeStatus,
          monthlyFreeAllowance: freeAllowance,
        });
      }

      // Atomic balance calc: expiry + aggregation in one PG call
      stage = "read-pool-balance";
      const result = await getPoolBalance.call(
        {
          p_user_id: user.isPublic ? null : user.id,
          p_lead_id: user.isPublic ? user.leadId : null,
          p_free_cap: cap,
          p_period_id: monthPeriod(new Date()),
        },
        logger,
      );

      return success({
        total: result.total,
        free: result.free,
        expiring: result.expiring,
        permanent: result.permanent,
        earned: result.earned,
        expiresAt: result.expires_at ? new Date(result.expires_at) : null,
        capacity: result.capacity + (freeAllowance - cap),
        freeStatus,
        monthlyFreeAllowance: freeAllowance,
        newsletterBonusApplied,
      });
    } catch (error) {
      logger.error("Failed to get user balance", parseError(error), {
        stage,
        poolWaiting: rawPool.waitingCount,
        poolCheckouts: describeAppPoolCheckouts(),
        userId: user.isPublic ? undefined : user.id,
        leadId: user.leadId,
      });
      return fail({
        message: t("errors.getBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get or create lead by IP address
   * Pool-based: Returns total credits across lead's pool
   */
  static async getOrCreateLeadByIp(
    ipAddress: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: CreditsT,
  ): Promise<ResponseType<GetOrCreateLeadByIpResult>> {
    try {
      // Check if lead exists for this IP
      const [existingLead] = await db
        .select()
        .from(leads)
        .where(eq(leads.ipAddress, ipAddress))
        .limit(1);

      if (existingLead) {
        // Get pool for this lead
        const poolResult = await CreditRepository.getLeadPool(
          existingLead.id,
          logger,
          t,
          locale,
        );
        if (!poolResult.success) {
          return poolResult;
        }

        // Ensure monthly credits are current for pool
        const freeAllowance =
          await CreditRepository.ensureMonthlyFreeCreditsForPool(
            poolResult.data,
            logger,
            locale,
          );

        // Calculate total credits across pool
        const balance = await CreditRepository.calculatePoolBalance(
          poolResult.data,
          (
            await CreditRepository.relatedFreeCap(
              poolResult.data,
              freeAllowance,
            )
          ).cap,
          logger,
        );

        return success({
          leadId: existingLead.id,
          credits: balance.total,
          free: balance.free,
        });
      }

      // Create new lead with IP
      const { language, country } = getLanguageAndCountryFromLocale(locale);

      const [newLead] = await db
        .insert(leads)
        .values({
          ipAddress,
          geoCountry: await geoCountryForIp(ipAddress, logger),
          businessName: "",
          country,
          language,
          status: LeadStatus.WEBSITE_USER,
          source: LeadSource.WEBSITE,
        })
        .returning();

      const balance = await CreditRepository.getLeadBalance(
        newLead.id,
        logger,
        t,
        locale,
      );
      if (!balance.success) {
        return balance;
      }

      const { total: credits, free } = balance.data;

      logger.debug("Created new lead with wallet", {
        leadId: newLead.id,
        ipAddress,
        credits,
      });

      return success({
        leadId: newLead.id,
        credits,
        free,
      });
    } catch (error) {
      logger.error("Failed to get or create lead by IP", parseError(error), {
        ipAddress,
      });
      return fail({
        message: t("errors.getOrCreateLeadFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Add credits to identifier
   * Validates input and creates typed transaction metadata
   */
  static async addCredits(
    identifier: CreditIdentifier,
    amount: number,
    type: "subscription" | "permanent" | "bonus",
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<void>> {
    // Input validation
    if (amount <= 0) {
      return fail({
        message: t("errors.invalidAmount"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    if (!identifier.userId && !identifier.leadId) {
      return fail({
        message: t("errors.invalidIdentifier"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    try {
      let walletResult: ResponseType<CreditWallet>;

      if (identifier.userId) {
        // Add to user wallet (credits are pooled across user + linked leads)
        walletResult = await CreditRepository.getOrCreateUserWallet(
          identifier.userId,
          logger,
          t,
        );
      } else {
        // Check if this lead is linked to a user
        const [leadLink] = await db
          .select()
          .from(userLeadLinks)
          .where(eq(userLeadLinks.leadId, identifier.leadId))
          .limit(1);

        if (leadLink) {
          // Lead is linked to a user - add to user wallet
          logger.debug("Lead is linked to user, adding to user wallet", {
            leadId: identifier.leadId,
            userId: leadLink.userId,
          });
          walletResult = await CreditRepository.getOrCreateUserWallet(
            leadLink.userId,
            logger,
            t,
          );
        } else {
          // Lead is not linked - use lead wallet
          walletResult = await CreditRepository.getOrCreateLeadWallet(
            identifier.leadId,
            logger,
            t,
            locale,
          );
        }
      }

      if (!walletResult.success) {
        return walletResult;
      }

      const wallet = walletResult.data;

      // Determine pack type and expiration
      let packType: CreditPackTypeValue;
      let expiresAt: Date | null = null;

      if (type === "subscription") {
        packType = CreditPackType.SUBSCRIPTION;
        // Subscription credits expire in 30 days
        expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
      } else if (type === "permanent") {
        packType = CreditPackType.PERMANENT;
      } else {
        packType = CreditPackType.BONUS;
      }

      // Atomic: insert pack, increment balance, create transaction in one transaction
      await withTransaction(logger, async (tx) => {
        const [newPack] = await tx
          .insert(creditPacks)
          .values({
            walletId: wallet.id,
            originalAmount: amount,
            remaining: amount,
            type: packType,
            expiresAt,
            source: type,
            metadata: {},
          })
          .returning();

        // Atomic SQL increment - prevents lost updates from concurrent writes
        const [updated] = await tx
          .update(creditWallets)
          .set({
            balance: sql`${creditWallets.balance} + ${amount}`,
            updatedAt: new Date(),
          })
          .where(eq(creditWallets.id, wallet.id))
          .returning({ balance: creditWallets.balance });

        const transactionMetadata =
          packType === CreditPackType.SUBSCRIPTION
            ? {
                subscriptionId: `system_add_${Date.now()}`,
                periodStart: new Date().toISOString(),
                periodEnd: expiresAt?.toISOString(),
              }
            : { packQuantity: 1 };

        await tx.insert(creditTransactions).values({
          walletId: wallet.id,
          amount,
          balanceAfter: updated.balance,
          type:
            packType === CreditPackType.SUBSCRIPTION
              ? CreditTransactionType.SUBSCRIPTION
              : CreditTransactionType.PURCHASE,
          packId: newPack.id,
          freePeriodId: wallet.freePeriodId,
          metadata: transactionMetadata,
        });
      });

      logger.debug("Credits added", {
        walletId: wallet.id,
        amount,
        packType,
        expiresAt,
      });

      return success();
    } catch (error) {
      logger.error("Failed to add credits", parseError(error), {
        ...identifier,
        amount,
        type,
      });
      return fail({
        message: t("errors.addCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Pack holding an idempotency key (metadata.sessionId), if any */
  private static async findPackIdBySessionId(
    executor: Pick<typeof db, "select">,
    key: string,
  ): Promise<string | undefined> {
    const [existing] = await executor
      .select({ id: creditPacks.id })
      .from(creditPacks)
      .where(sql`${creditPacks.metadata}->>'sessionId' = ${key}`)
      .limit(1);
    return existing?.id;
  }

  /** The earlier grant of a payment, when there is one. */
  private static async bookedPayment(
    tx: DbTransaction,
    paymentTransactionId: string,
    credits: number,
    manual: boolean,
    logger: EndpointLogger,
  ): Promise<AddUserCreditsResult | undefined> {
    const claim = await readPaymentGrant(tx, paymentTransactionId);
    if (claim) {
      if (!manual && claim.grantReason && claim.credits < credits) {
        logger.error(
          "Payment settled for more credits than were booked by hand",
          {
            paymentTransactionId,
            bookedCredits: claim.credits,
            paidCredits: credits,
          },
        );
      }
      return {
        packId: claim.packId,
        granted: false,
        paymentCredits: claim.credits,
      };
    }
    if (!manual) {
      return undefined;
    }
    // Automatic grants from before claims existed are only in the ledger.
    const [payment] = await tx
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, paymentTransactionId))
      .limit(1);
    const booked = payment && (await creditsBookedForPayment(tx, payment));
    return booked
      ? {
          packId: booked.packId,
          granted: false,
          paymentCredits: booked.credits,
        }
      : undefined;
  }

  /**
   * Add credits to user account (specific method)
   *
   * Optional sessionId = idempotency key, enforced by the DB: the unique
   * partial index `uq_packs_session_id` on `metadata->>'sessionId'` plus
   * `ON CONFLICT DO NOTHING`. Concurrent callers with the same key (webhook +
   * success redirect + parallel getSubscription safety nets) produce exactly
   * one pack; the losers get `{ granted: false, packId: <existing> }`.
   */
  static async addUserCredits(
    userId: string,
    amount: number,
    type: "subscription" | "permanent" | "free" | "bonus",
    logger: EndpointLogger,
    t: CreditsT,
    expiresAt?: Date,
    sessionId?: string,
    paidInvoiceId?: string,
    /**
     * Admin grants only: why the credits were given (stored on pack + ledger)
     * and who issued them (credit_grant_audit, same transaction). A grant
     * whose actor is incomplete is refused.
     */
    adminGrant?: AdminCreditGrant,
    /**
     * What the buyer paid for this grant (major units, settlement currency),
     * stored on the ledger row. Unknown: totalPaid 0 / USD as before.
     */
    paid?: CreditGrantPayment,
    /** Outer write that also records the originating business operation. */
    transaction?: DbTransaction,
    /**
     * Our payment row these credits settle. Its claim (./payment-grant.ts) is
     * unique, so one payment is credited once whoever books it.
     */
    paymentTransactionId?: string,
  ): Promise<ResponseType<AddUserCreditsResult>> {
    const grantReason: CreditGrantReasonValue | undefined = adminGrant?.reason;
    if (adminGrant && !isCompleteGrantActor(adminGrant.actor)) {
      logger.error("Admin credit grant refused: no granting actor", {
        userId,
        amount,
        surface: adminGrant.actor.surface,
        platform: adminGrant.actor.platform,
      });
      return fail({
        message: t("errors.addCreditsFailed"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      // Add to user wallet (credits are pooled across user + linked leads)
      const walletResult = await CreditRepository.getOrCreateUserWallet(
        userId,
        logger,
        t,
        transaction,
      );
      if (!walletResult.success) {
        return walletResult;
      }

      const wallet = walletResult.data;

      let packType: CreditPackTypeValue;
      let finalExpiresAt: Date | null = null;

      if (type === "subscription") {
        packType = CreditPackType.SUBSCRIPTION;
        finalExpiresAt =
          expiresAt ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      } else if (type === "permanent") {
        packType = CreditPackType.PERMANENT;
      } else {
        packType = CreditPackType.BONUS;
      }

      const invoiceKey = paidInvoiceId
        ? `subscription-invoice:${paidInvoiceId}`
        : undefined;
      const grantKey = adminGrant?.supportTicket?.grantKey ?? invoiceKey;
      // Atomic: insert pack, increment balance, create transaction in one transaction
      const result = await withTransaction(
        logger,
        async (tx): Promise<AddUserCreditsResult | undefined> => {
          let creditAmount = amount;
          if (sessionId || paymentTransactionId) {
            // Spending can delete the pack and null its ledger FK. Serialize
            // grants on this wallet and retain the positive ledger entry as proof.
            await tx
              .select({ id: creditWallets.id })
              .from(creditWallets)
              .where(eq(creditWallets.id, wallet.id))
              .for("no key update");
          }
          if (sessionId) {
            const existingId = await CreditRepository.findPackIdBySessionId(
              tx,
              sessionId,
            );
            if (existingId) {
              return { packId: existingId, granted: false };
            }
            const [prior] = await tx
              .select({ packId: creditTransactions.packId })
              .from(creditTransactions)
              .where(
                and(
                  eq(creditTransactions.walletId, wallet.id),
                  sql`${creditTransactions.amount} > 0`,
                  or(
                    sql`${creditTransactions.metadata}->>'sessionId' = ${sessionId}`,
                    grantKey
                      ? sql`${creditTransactions.metadata}->>'grantKey' = ${grantKey}`
                      : undefined,
                  ),
                ),
              )
              .orderBy(desc(creditTransactions.createdAt))
              .limit(1);
            if (prior) {
              if (invoiceKey) {
                // During rollout a previously advanced pack may have been
                // revoked at grace expiry. Restore only its unused remainder.
                const [expiry] = await tx
                  .select({ amount: creditTransactions.amount })
                  .from(creditTransactions)
                  .where(
                    and(
                      eq(creditTransactions.walletId, wallet.id),
                      eq(creditTransactions.type, CreditTransactionType.EXPIRY),
                      sql`${creditTransactions.metadata}->>'reason' = 'subscription_grace_period_expired'`,
                      sql`${creditTransactions.metadata}->>'sessionId' = ${sessionId}`,
                      sql`NOT EXISTS (SELECT 1 FROM credit_transactions settled WHERE settled.metadata->>'grantKey' = ${invoiceKey})`,
                    ),
                  )
                  .orderBy(desc(creditTransactions.createdAt))
                  .limit(1);
                creditAmount = Math.min(amount, -(expiry?.amount ?? 0));
              }
              if (!invoiceKey || creditAmount <= 0) {
                return { packId: prior.packId, granted: false };
              }
            }
          }

          if (paymentTransactionId) {
            const booked = await CreditRepository.bookedPayment(
              tx,
              paymentTransactionId,
              creditAmount,
              grantReason !== undefined,
              logger,
            );
            if (booked) {
              return booked;
            }
          }

          // The unique index uq_packs_session_id is the real guard: a
          // concurrent grant with the same key that passed the check above
          // waits on the winner's row and inserts nothing here.
          const [newPack] = await tx
            .insert(creditPacks)
            .values({
              walletId: wallet.id,
              originalAmount: creditAmount,
              remaining: creditAmount,
              type: packType,
              expiresAt: finalExpiresAt,
              source: type === "bonus" ? type : `${type}_purchase`,
              grantReason: grantReason ?? null,
              metadata: sessionId ? { sessionId } : {},
            })
            .onConflictDoNothing()
            .returning({ id: creditPacks.id });

          if (!newPack) {
            // Lost the race: nothing was written in this transaction.
            return undefined;
          }

          // Atomic SQL increment - prevents lost updates from concurrent writes
          const [updated] = await tx
            .update(creditWallets)
            .set({
              balance: sql`${creditWallets.balance} + ${creditAmount}`,
              updatedAt: new Date(),
            })
            .where(eq(creditWallets.id, wallet.id))
            .returning({ balance: creditWallets.balance });

          const purchaseMetadata: PurchaseMetadata = {
            packQuantity: 1,
            ...(grantKey && { grantKey }),
            ...(adminGrant?.supportTicket && {
              supportTicketId: adminGrant.supportTicket.id,
            }),
            ...(sessionId && {
              sessionId,
              totalPaid: paid?.amount ?? 0,
              currency: paid?.currency ?? "USD",
            }),
            ...(type === "bonus" && { bonusGrant: true }),
          };

          const [ledgerRow] = await tx
            .insert(creditTransactions)
            .values({
              walletId: wallet.id,
              amount: creditAmount,
              balanceAfter: updated.balance,
              type:
                type === "subscription"
                  ? CreditTransactionType.SUBSCRIPTION
                  : type === "free"
                    ? CreditTransactionType.FREE_GRANT
                    : CreditTransactionType.PURCHASE,
              packId: newPack.id,
              freePeriodId: wallet.freePeriodId,
              grantReason: grantReason ?? null,
              metadata: purchaseMetadata,
            })
            .returning({ id: creditTransactions.id });

          if (
            paymentTransactionId &&
            !(await claimPaymentGrant(tx, {
              paymentTransactionId,
              credits: creditAmount,
              packId: newPack.id,
              transactionId: ledgerRow?.id ?? null,
              grantReason: grantReason ?? null,
            }))
          ) {
            // A grant into another wallet claimed the payment first.
            return tx.rollback();
          }

          if (adminGrant) {
            const { actor } = adminGrant;
            await tx.insert(creditGrantAudit).values({
              transactionId: ledgerRow?.id ?? null,
              packId: newPack.id,
              targetUserId: userId,
              amount: creditAmount,
              grantReason: adminGrant.reason,
              actorUserId: actor.actorUserId,
              actorLeadId: actor.actorLeadId,
              actorRoles: actor.actorRoles,
              surface: actor.surface,
              platform: actor.platform,
              remoteInstanceId: actor.remoteInstanceId,
              remoteUserId: actor.remoteUserId,
              threadId: actor.threadId,
              toolCallId: actor.toolCallId,
              aiMessageId: actor.aiMessageId,
              cronTaskId: actor.cronTaskId,
              requestId: actor.requestId,
              ip: actor.ip,
            });
          }
          return { packId: newPack.id, granted: true };
        },
        undefined,
        transaction,
      );

      if (result) {
        if (!result.granted) {
          logger.info("Idempotency: credits already granted for session", {
            sessionId,
            existingPackId: result.packId,
            userId,
          });
        }
        return success(result);
      }

      // ON CONFLICT hit: the concurrent winner has committed by now (the
      // insert waited on it), so a fresh statement sees its pack.
      const winnerId = sessionId
        ? await CreditRepository.findPackIdBySessionId(
            transaction ?? db,
            sessionId,
          )
        : undefined;
      if (!winnerId) {
        logger.error("Credit grant conflicted but no existing pack found", {
          sessionId,
          userId,
        });
        return fail({
          message: t("errors.addCreditsFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Idempotency: concurrent credit grant deduplicated", {
        sessionId,
        existingPackId: winnerId,
        userId,
      });
      return success({ packId: winnerId, granted: false });
    } catch (error) {
      logger.error("Failed to add user credits", parseError(error), {
        userId,
        amount,
        type,
      });
      return fail({
        message: t("errors.addCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Who pays a model request: the guest lead, or the account (with its
   * current lead). null when the payload carries neither.
   */
  private static identifierForUser(
    user: JwtPayloadType,
  ): CreditIdentifier | null {
    if (user.isPublic && user.leadId) {
      return { leadId: user.leadId };
    }
    if (user.id) {
      return { userId: user.id, leadId: user.leadId };
    }
    return user.leadId ? { leadId: user.leadId } : null;
  }

  /**
   * The pool a spend of `identifier` draws from, with expired credits removed
   * and the monthly free allowance current. Shared by the deduction walk and
   * reserveModelRequest, so a hold and the debit that settles it always see
   * the same wallets and the same pool key.
   */
  private static async resolveSpendingPool(
    identifier: CreditIdentifier,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<
    ResponseType<{
      pool: CreditPool;
      currentLeadId: string | undefined;
      freeAllowance: number;
    }>
  > {
    let poolResult: ResponseType<CreditPool>;
    let currentLeadId: string | undefined;

    if (identifier.userId) {
      poolResult = await CreditRepository.getUserPool(
        identifier.userId,
        logger,
        t,
        locale,
      );
      // For authenticated users, we need to know which lead is current
      // Get the leadId from identifier or fetch primary lead
      currentLeadId = identifier.leadId;
      if (!currentLeadId) {
        const [userLeadLink] = await db
          .select({ leadId: userLeadLinks.leadId })
          .from(userLeadLinks)
          .where(eq(userLeadLinks.userId, identifier.userId))
          .orderBy(...accountLeadOrder)
          .limit(1);
        currentLeadId = userLeadLink?.leadId;
      }
    } else {
      poolResult = await CreditRepository.getLeadPool(
        identifier.leadId,
        logger,
        t,
        locale,
      );
      currentLeadId = identifier.leadId;
    }

    if (!poolResult.success) {
      return poolResult;
    }

    let pool = poolResult.data;

    // For authenticated users: ensure the current session's lead wallet is included
    // in the pool even if the lead isn't yet in userLeadLinks (e.g. new session
    // before the link is established). Without this, each unlinked lead gets its own
    // independent free allowance, bypassing the pool cap entirely.
    if (identifier.userId && identifier.leadId) {
      const currentLeadAlreadyInPool = pool.leadWallets.some(
        (w) => w.leadId === identifier.leadId,
      );
      if (!currentLeadAlreadyInPool) {
        const [currentLeadWallet] = await db
          .select()
          .from(creditWallets)
          .where(eq(creditWallets.leadId, identifier.leadId))
          .limit(1);
        if (currentLeadWallet) {
          pool = {
            ...pool,
            leadWallets: [...pool.leadWallets, currentLeadWallet],
          };
        }
      }
    }

    // AUTOMATIC EXPIRATION: Expire old credits before deducting
    const walletIds = [
      pool.userWallet?.id,
      ...pool.leadWallets.map((w) => w.id),
    ].filter((id): id is string => id !== undefined);
    await CreditRepository.expireExpiredCreditsForWallets(
      walletIds,
      pool.userWallet,
      logger,
    );

    // Ensure monthly credits are current for ENTIRE pool (pool-aware reset + tier top-up)
    const freeAllowance =
      await CreditRepository.ensureMonthlyFreeCreditsForPool(
        pool,
        logger,
        locale,
      );

    return success({ pool, currentLeadId, freeAllowance });
  }

  /**
   * Free credits the pool can still spend in `periodId` (deduction walk
   * STEP 1). The cap uses BOTH wallet balance AND transaction history: after
   * a pool merge, two leads may each have remaining free credits while their
   * combined period spending already exceeds the pool limit (lead A spent 15,
   * lead B spent 15 → 30 spent total → 0 available).
   * `forUpdate` locks the lead wallets (the debit walk); a reservation only
   * reads them.
   */
  private static async poolFreeAvailableInTx(
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
    leadWalletIds: string[],
    freeAllowance: number,
    periodId: string,
    forUpdate: boolean,
  ): Promise<{ spentThisPeriod: number; available: number }> {
    const [usage] = await tx
      .select({ spent: monthlyFreeUsageTotal })
      .from(creditTransactions)
      .where(
        and(
          inArray(creditTransactions.walletId, leadWalletIds),
          eq(creditTransactions.freePeriodId, periodId),
          eq(creditTransactions.type, CreditTransactionType.USAGE),
        ),
      );
    const spentThisPeriod = usage?.spent ?? 0;

    const walletQuery = tx
      .select({ freeCreditsRemaining: creditWallets.freeCreditsRemaining })
      .from(creditWallets)
      .where(inArray(creditWallets.id, leadWalletIds));
    const freshLeadWallets = forUpdate
      ? await walletQuery.for("no key update")
      : await walletQuery;
    const remainingInWallets = freshLeadWallets.reduce(
      (sum, w) => sum + w.freeCreditsRemaining,
      0,
    );
    return {
      spentThisPeriod,
      available: computeFreeAvailable({
        allowance: freeAllowance,
        spentThisPeriod,
        remainingInWallets,
      }),
    };
  }

  /**
   * The wallet whose paid credits this caller may use. A signed-out visitor
   * shares the account's free credits, never its paid ones.
   */
  private static paidWalletOf(
    pool: CreditPool,
    identifier: CreditIdentifier,
  ): CreditWallet | null {
    return identifier.userId ? pool.userWallet : null;
  }

  /**
   * Credits the deduction walk could spend right now for `modelId`, as the
   * wallet holds them (compare a cost only with listedSpendable), read
   * inside `tx`: free credits (pool allowance, shared-allowance cluster and
   * paid-only model rules as in the walk) + spendable packs on the user
   * wallet (purchased packs only for a paid-only model).
   */
  private static async spendableInTx(
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
    params: {
      pool: CreditPool;
      identifier: CreditIdentifier;
      currentLeadId: string | undefined;
      freeAllowance: number;
      modelId?: UsageAttribution["modelId"];
      logger: EndpointLogger;
    },
  ): Promise<{ free: number; paid: number }> {
    const { pool, identifier, currentLeadId, freeAllowance, modelId, logger } =
      params;
    const paidOnly =
      restrictedModel(modelId) && protectionEnv.FREE_MODEL_MODE === "enforce";
    const now = new Date();
    let free = 0;
    const leadWalletIds = pool.leadWallets.map((w) => w.id);
    if (leadWalletIds.length > 0 && !paidOnly) {
      const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const { cap } = await CreditRepository.relatedFreeCap(
        pool,
        freeAllowance,
        tx,
      );
      free = (
        await CreditRepository.poolFreeAvailableInTx(
          tx,
          leadWalletIds,
          cap,
          periodId,
          false,
        )
      ).available;
      if (protectionEnv.FREE_CLUSTER_MODE === "enforce") {
        const cluster = await deductionClusterBudget(
          identifier.userId,
          currentLeadId,
          tx,
          logger,
        );
        if (cluster) {
          free = Math.min(free, Math.max(0, cluster.remaining));
        }
      }
    }
    let paid = 0;
    const paidWallet = CreditRepository.paidWalletOf(pool, identifier);
    if (paidWallet) {
      const packs = await tx
        .select()
        .from(creditPacks)
        .where(
          and(eq(creditPacks.walletId, paidWallet.id), spendablePacks(now)),
        );
      for (const pack of packs) {
        if (!paidOnly || purchasedPack(pack)) {
          paid += pack.remaining;
        }
      }
    }
    return { free, paid };
  }

  /** Restore the original debit to the same guest wallet and monthly pool. */
  static async reverseGuestDebit(
    data: GuestReversalRequest,
    actor: JwtPayloadType,
    platform: Platform,
    logger: EndpointLogger,
    t: GuestReversalT,
  ): Promise<ResponseType<GuestReversalResponse>> {
    if (
      actor.isPublic ||
      !actor.roles.includes(UserRole.ADMIN) ||
      platform === Platform.AI ||
      platform === Platform.CRON
    ) {
      return fail({
        message: t("errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const debitId = data.debitId.toLowerCase();
    const spendingLeadId = data.spendingLeadId.toLowerCase();
    const conflict = (): ResponseType<GuestReversalResponse> =>
      fail({
        message: t("errors.conflict.description"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    try {
      return await db.transaction(async (tx) => {
        await tx.execute(
          sql`SELECT pg_advisory_xact_lock(hashtextextended(${`guest-debit-reversal:${debitId}`}, 0))`,
        );
        const [audit] = await tx
          .select()
          .from(creditGuestDebitReversals)
          .where(eq(creditGuestDebitReversals.originalDebitId, debitId));
        if (audit) {
          if (audit.spendingLeadId !== spendingLeadId) {
            return conflict();
          }
          return success({
            originalDebitId: debitId,
            restored: audit.amount,
            periodId: audit.freePeriodId,
            replayed: true,
          });
        }

        const [debit] = await tx
          .select()
          .from(creditTransactions)
          .where(eq(creditTransactions.id, debitId));
        if (!debit) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const receipt = readGuestDebitReceipt(debit, spendingLeadId);
        if (!receipt) {
          return conflict();
        }

        // Match reservation and deduction lock order, then protect the wallet's
        // period and owner against monthly resets, spending and account erasure.
        await CreditRepository.lockPoolHolds(tx, `LEAD_POOL:${receipt.leadId}`);
        const [owner] = await tx
          .select({ leadId: creditWallets.leadId })
          .from(creditWallets)
          .where(eq(creditWallets.id, receipt.walletId));
        const walletLeadId = owner?.leadId;
        if (!walletLeadId) {
          return conflict();
        }
        const leadIds = [
          ...new Set([spendingLeadId, receipt.leadId, walletLeadId]),
        ];
        const activeLeads = await tx
          .select({ id: leads.id })
          .from(leads)
          .where(
            and(
              inArray(leads.id, leadIds),
              eq(leads.isBot, false),
              sql`(${leads.metadata}->>'hadAccount') IS DISTINCT FROM 'true'`,
            ),
          )
          .orderBy(leads.id)
          .for("update");
        if (activeLeads.length !== leadIds.length) {
          return conflict();
        }
        const [wallet] = await tx
          .select()
          .from(creditWallets)
          .where(eq(creditWallets.id, receipt.walletId))
          .for("no key update");
        if (
          !wallet ||
          wallet.leadId !== walletLeadId ||
          wallet.deletedUserRef
        ) {
          return conflict();
        }

        const poolWallets = await tx
          .select({ id: creditWallets.id, leadId: creditWallets.leadId })
          .from(creditWallets)
          .where(walletOfLeads(guestPoolWalletLeadIdsSql(spendingLeadId)))
          .orderBy(creditWallets.createdAt, creditWallets.id);
        const spendingOwner = await CreditRepository.findPoolOwner(
          spendingLeadId,
          tx,
        );
        const walletOwner = await CreditRepository.findPoolOwner(
          walletLeadId,
          tx,
        );
        const [related] = await tx
          .select({ poolKey: freePoolClaims.poolKey })
          .from(freePoolClaims)
          .where(
            and(
              eq(freePoolClaims.kind, "related"),
              eq(freePoolClaims.period, receipt.periodId),
              eq(freePoolClaims.poolKey, `lead:${receipt.leadId}`),
            ),
          );
        const [reset] = await tx
          .select({ id: creditTransactions.id })
          .from(creditTransactions)
          .where(
            and(
              inArray(
                creditTransactions.walletId,
                poolWallets.map(({ id }) => id),
              ),
              eq(creditTransactions.type, CreditTransactionType.FREE_RESET),
              gte(creditTransactions.createdAt, debit.createdAt),
            ),
          )
          .limit(1);
        const now = new Date();
        const activePeriodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
        if (
          reset ||
          !isCurrentGuestDebit(receipt, {
            activePeriodId,
            walletPeriodId: wallet.freePeriodId,
            originalWalletInPool: poolWallets.some(
              ({ id }) => id === wallet.id,
            ),
            walletUserId: wallet.userId,
            spendingLeadIsGuest: spendingOwner === null,
            walletLeadIsGuest: walletOwner === null,
            relatedPool: related !== undefined,
            pool: {
              leadId: poolWallets[0]?.leadId ?? spendingLeadId,
              walletSetHash: guestDebitWalletSetHash(poolWallets),
            },
          })
        ) {
          return conflict();
        }

        // The cutoff uses the same local calendar as the allowance. Check the
        // database clock again at the wallet write in case a lock wait crossed it.
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        const [restored] = await tx
          .update(creditWallets)
          .set({
            freeCreditsRemaining: sql`${creditWallets.freeCreditsRemaining} - ${debit.amount}`,
            updatedAt: now,
          })
          .where(
            and(
              eq(creditWallets.id, wallet.id),
              sql`clock_timestamp() < ${monthEnd.toISOString()}::timestamptz`,
            ),
          )
          .returning({ id: creditWallets.id });
        if (!restored) {
          return conflict();
        }
        await tx.insert(creditGuestDebitReversals).values({
          originalDebitId: receipt.debitId,
          walletId: wallet.id,
          walletLeadId,
          spendingLeadId,
          poolLeadId: receipt.leadId,
          poolWalletSetHash: receipt.walletSetHash,
          freePeriodId: receipt.periodId,
          amount: receipt.amount,
          caseReference: data.caseReference,
          actorUserId: actor.id,
          actorPlatform: platform,
        });
        return success({
          originalDebitId: debitId,
          restored: receipt.amount,
          periodId: receipt.periodId,
          replayed: false,
        });
      });
    } catch (error) {
      logger.error("Guest free debit reversal failed", parseError(error), {
        debitId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Serializes every reservation and hold-settling debit of one pool. */
  private static async lockPoolHolds(
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
    poolKey: string,
  ): Promise<void> {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(${CREDIT_HOLD_LOCK_NAMESPACE}, hashtext(${poolKey}))`,
    );
  }

  /** Wallet pools can change independently of the account that pays for work. */
  private static async lockAccountSpend(
    tx: DbTransaction,
    userId: string,
  ): Promise<void> {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`account-spend:${userId}`}, 0))`,
    );
  }

  /** Called with the payer's spend lock held, before admitting a new charge. */
  private static async monthlySpendRefusal(
    tx: DbTransaction,
    userId: string,
    pool: CreditPool,
    requested: number,
    now: Date,
    locale: CountryLanguage,
  ): Promise<ErrorResponseType | undefined> {
    const [setting] = await tx
      .select({ limit: chatSettings.monthlyCreditLimit })
      .from(chatSettings)
      .where(eq(chatSettings.userId, userId));
    if (!setting?.limit || setting.limit <= 0) {
      return undefined;
    }

    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );
    const leadWalletIds = pool.leadWallets.map((wallet) => wallet.id);
    const [usage] = await tx
      .select({
        spent: sql<string>`coalesce(-sum(${creditTransactions.amount}), 0)`,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          lt(creditTransactions.amount, 0),
          gte(creditTransactions.createdAt, monthStart),
          or(
            eq(creditTransactions.spendingUserId, userId),
            // Before payer attribution, paid debits used the account wallet
            // and free debits recorded the signed-in actor in public cap metadata.
            and(
              isNull(creditTransactions.spendingUserId),
              or(
                pool.userWallet
                  ? eq(creditTransactions.walletId, pool.userWallet.id)
                  : undefined,
                leadWalletIds.length
                  ? and(
                      inArray(creditTransactions.walletId, leadWalletIds),
                      sql`${creditTransactions.metadata}->>'publicCapUserId' = ${userId}`,
                    )
                  : undefined,
              ) ?? sql`false`,
            ),
          ),
        ),
      );
    const [held] = await tx
      .select({ total: sql<string>`coalesce(sum(${creditHolds.amount}), 0)` })
      .from(creditHolds)
      .where(
        and(
          or(
            eq(creditHolds.spendingUserId, userId),
            and(
              isNull(creditHolds.spendingUserId),
              eq(creditHolds.poolKey, freeTierPoolKey(pool)),
            ),
          ),
          gte(creditHolds.expiresAt, now),
        ),
      );
    if (
      roundHoldCredits(
        Number(usage?.spent ?? 0) + Number(held?.total ?? 0) + requested,
      ) <= setting.limit
    ) {
      return undefined;
    }
    return fail({
      message: settingsTranslation
        .scopedT(locale)
        .t("post.monthlyCreditLimit.refused"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
  }

  /**
   * Row-lock holds in id order before writing several of them. The keepalive
   * timer (no pool lock) and a step's reservation (settle + keepAlive) write
   * the same rows; unordered multi-row writes deadlocked (prod Urmg9_R
   * 2026-12-15, 40P01 between two 13-hold expiry updates of one turn).
   */
  private static async lockHoldRowsInOrder(
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
    holdIds: readonly string[],
  ): Promise<void> {
    if (holdIds.length < 2) {
      return;
    }
    await tx
      .select({ id: creditHolds.id })
      .from(creditHolds)
      .where(inArray(creditHolds.id, [...holdIds]))
      .orderBy(creditHolds.id)
      .for("update");
  }

  /**
   * Reserve credits for ONE model request, before the provider call.
   *
   * Under the pool's hold lock: spendable now (what the walk could debit)
   * minus every live hold of the pool = available. Grants
   * min(desired, available) when that covers `minimum`; otherwise grants
   * nothing (holdId null) and reports what is available, so the caller can
   * refuse the request or stop the turn before any provider cost.
   *
   * `settle` shrinks the turn's previous hold to that request's actual cost
   * first, in the same transaction; `keepAlive` extends the turn's other
   * holds. The turn's model debit deletes its holds (deductCreditsForModelUsage
   * holdIds); releaseCreditHolds frees a turn that never billed.
   * Fails closed: a DB error grants nothing.
   */
  static async reserveModelRequest(
    params: {
      user: JwtPayloadType;
      model?: UsageAttribution["modelId"];
      /** Provider the later charge names: it sets the free credits' price. */
      apiProvider: string | undefined;
      /** Worst-case cost of the request as prepared. */
      desired: number;
      /** Smallest grant the request can still run with. */
      minimum: number;
      /** A subsidized initial request can use the lower minimum alone. */
      minimumWithOtherHolds?: number;
      settle?: { holdId: string; amount: number };
      keepAlive?: readonly string[];
      nativeRun?: NativeWalletRunKey;
      /** An opaque native provider run already in flight is allowed to settle. */
      continuingNativeRun?: boolean;
    },
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditHoldGrant>> {
    const { user, model, settle, keepAlive, nativeRun } = params;
    const attribution = currentCreditUsageChannel();
    const inferenceAccount =
      !user.isPublic && usesInferenceCreditPolicy(attribution) ? user : null;
    const desired = roundHoldCredits(params.desired);
    const minimum = roundHoldCredits(Math.min(params.minimum, desired));
    const minimumWithOtherHolds = roundHoldCredits(
      Math.min(params.minimumWithOtherHolds ?? minimum, desired),
    );
    const identifier = CreditRepository.identifierForUser(user);
    if (!identifier) {
      return fail({
        message: t("errors.getCreditIdentifierFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const nativeScope =
      nativeRun && !user.isPublic && model
        ? { ...nativeRun, actorId: user.id, modelId: model }
        : undefined;
    if (nativeRun && !nativeScope) {
      return fail({
        message: t("errors.invalidIdentifier"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      const spendingPool = await CreditRepository.resolveSpendingPool(
        identifier,
        logger,
        t,
        locale,
      );
      if (!spendingPool.success) {
        return spendingPool;
      }
      const { pool, currentLeadId, freeAllowance } = spendingPool.data;
      const poolKey = freeTierPoolKey(pool);
      const access = inferenceAccount
        ? await import("@/api-keys/unlock/remote-inference")
        : undefined;
      const outcome = await db.transaction(async (tx) => {
        if (
          identifier.userId &&
          !(await CreditRepository.lockWalletOwner(tx, identifier.userId))
        ) {
          return { kind: "wallet-owner-missing" } as const;
        }
        if (identifier.userId) {
          await CreditRepository.lockAccountSpend(tx, identifier.userId);
        }
        await CreditRepository.lockPoolHolds(tx, poolKey);
        const walletRun = nativeScope
          ? await lockNativeWalletRun(tx, nativeScope)
          : null;
        if (nativeScope && (!walletRun || walletRun.settledAt)) {
          return { kind: "native-run-unavailable" } as const;
        }
        if (pool.relatedFreePool) {
          pool.relatedFreePool = await lockCurrentRelatedFreePool(
            tx,
            pool.relatedFreePool,
          );
        }
        const now = new Date();
        const restriction =
          inferenceAccount && access
            ? await access.readRemoteInferenceRestriction(
                inferenceAccount,
                tx,
                now,
              )
            : null;
        const remote =
          attribution?.channel === CreditUsageChannel.REMOTE ||
          restriction?.hold === ApiUnlockHold.PAYMENT_RISK
            ? restriction
            : null;
        if (remote && access && remote.allowanceRemaining <= 0) {
          return {
            kind: "remote-refusal",
            error: access.remoteInferenceRefused(remote, locale),
          } as const;
        }
        const expiresAt = new Date(now.getTime() + CREDIT_HOLD_TTL_MS);
        await CreditRepository.lockHoldRowsInOrder(tx, [
          ...(settle ? [settle.holdId] : []),
          ...(keepAlive ?? []),
        ]);
        if (settle) {
          await tx
            .update(creditHolds)
            .set({ amount: roundHoldCredits(Math.max(0, settle.amount)) })
            .where(eq(creditHolds.id, settle.holdId));
        }
        if (keepAlive && keepAlive.length > 0) {
          await tx
            .update(creditHolds)
            .set({ expiresAt })
            .where(inArray(creditHolds.id, [...keepAlive]));
        }
        await tx
          .delete(creditHolds)
          .where(
            and(
              eq(creditHolds.poolKey, poolKey),
              lt(creditHolds.expiresAt, now),
            ),
          );
        const wallet = await CreditRepository.spendableInTx(tx, {
          pool,
          identifier,
          currentLeadId,
          freeAllowance,
          modelId: model,
          logger,
        });
        const spendable = listedSpendable(wallet, params.apiProvider);
        const freshSince = new Date(
          now.getTime() + CREDIT_HOLD_TTL_MS - CREDIT_HOLD_KEEPALIVE_MS,
        );
        const [held] = await tx
          .select({
            total: sql<string>`coalesce(sum(${creditHolds.amount}), 0)`,
            holderCount: sql<number>`count(*)::int`,
            // Creation and every refresh set expiresAt = now + TTL, so a hold
            // refreshed within one keepalive tick expires after this mark.
            freshTotal: sql<string>`coalesce(sum(${creditHolds.amount}) filter (where ${creditHolds.expiresAt} > ${freshSince}), 0)`,
            freshCount: sql<number>`(count(*) filter (where ${creditHolds.expiresAt} > ${freshSince}))::int`,
          })
          .from(creditHolds)
          .where(
            and(
              eq(creditHolds.poolKey, poolKey),
              gte(creditHolds.expiresAt, now),
            ),
          );
        const required =
          (held?.holderCount ?? 0) > 0 ? minimumWithOtherHolds : minimum;
        const reserved = Number(held?.total ?? 0);
        const walletAvailable = Math.max(
          0,
          roundHoldCredits(spendable - reserved),
        );
        const remoteAvailable = remote
          ? Math.max(0, remote.allowanceRemaining - reserved)
          : walletAvailable;
        if (
          remote &&
          access &&
          remoteAvailable < required &&
          remoteAvailable <= walletAvailable
        ) {
          return {
            kind: "remote-refusal",
            error: access.remoteInferenceRefused(
              remote,
              locale,
              remoteAvailable,
            ),
          } as const;
        }
        const available = Math.min(walletAvailable, remoteAvailable);
        const availableBalance = Math.min(
          available,
          Math.max(0, roundHoldCredits(wallet.free + wallet.paid - reserved)),
        );
        const granted = Math.min(desired, available);
        if (desired <= 0 || granted + 1e-9 < required) {
          const holders =
            reserved > 0
              ? await tx
                  .select({
                    holdId: creditHolds.id,
                    amount: creditHolds.amount,
                    modelId: creditHolds.modelId,
                    createdAt: creditHolds.createdAt,
                    expiresAt: creditHolds.expiresAt,
                  })
                  .from(creditHolds)
                  .where(
                    and(
                      eq(creditHolds.poolKey, poolKey),
                      gte(creditHolds.expiresAt, now),
                    ),
                  )
                  .orderBy(desc(creditHolds.amount))
                  .limit(REFUSAL_HOLDER_LIMIT)
              : [];
          return {
            kind: "reservation" as const,
            holdId: null,
            granted: 0,
            available,
            availableBalance,
            spendable,
            reserved,
            activeHolderCount: held?.holderCount ?? 0,
            freshHolderCount: held?.freshCount ?? 0,
            freshHeldCredits: roundHoldCredits(Number(held?.freshTotal ?? 0)),
            holders: holders.map((hold) => ({
              holdId: hold.holdId,
              amount: hold.amount,
              modelId: hold.modelId ?? null,
              ageMs: now.getTime() - hold.createdAt.getTime(),
              // Creation and every refresh set the same TTL on the hold.
              lastRefreshAgeMs:
                now.getTime() + CREDIT_HOLD_TTL_MS - hold.expiresAt.getTime(),
              expiresInMs: hold.expiresAt.getTime() - now.getTime(),
            })),
          };
        }
        if (identifier.userId && !params.continuingNativeRun) {
          const error = await CreditRepository.monthlySpendRefusal(
            tx,
            identifier.userId,
            pool,
            granted,
            now,
            locale,
          );
          if (error) {
            return { kind: "account-spend-refusal", error } as const;
          }
        }
        const [hold] = await tx
          .insert(creditHolds)
          .values({
            poolKey,
            spendingUserId: identifier.userId,
            amount: granted,
            modelId: model,
            expiresAt,
          })
          .returning({ id: creditHolds.id });
        if (walletRun && hold) {
          await recordNativeWalletHold(tx, walletRun.runId, hold.id);
        }
        return {
          kind: "reservation" as const,
          holdId: hold?.id ?? null,
          granted: hold ? granted : 0,
          inferenceLimited: remote !== null,
          available,
          availableBalance,
          spendable,
          reserved,
        };
      });
      if (
        outcome.kind === "remote-refusal" ||
        outcome.kind === "account-spend-refusal"
      ) {
        return outcome.error;
      }
      if (outcome.kind === "wallet-owner-missing") {
        return CreditRepository.walletOwnerMissing(t);
      }
      if (outcome.kind === "native-run-unavailable") {
        return fail({
          message: t("errors.invalidIdentifier"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const evidence = {
        model,
        poolKey,
        desired,
        minimum,
        granted: outcome.granted,
        spendable: roundHoldCredits(outcome.spendable),
        reservedByOthers: roundHoldCredits(outcome.reserved),
      };
      if (outcome.holdId === null) {
        // The caller logs the refusal it shows the user; this is the math.
        logger.debug("[Credits] Model request hold refused", evidence);
      } else {
        logger.debug("[Credits] Model request hold granted", evidence);
      }
      return success({
        holdId: outcome.holdId,
        granted: outcome.granted,
        available: outcome.available,
        availableBalance: outcome.availableBalance,
        spendable: outcome.spendable,
        reserved: outcome.reserved,
        inferenceLimited: outcome.inferenceLimited,
        ...("holders" in outcome
          ? {
              activeHolderCount: outcome.activeHolderCount,
              freshHolderCount: outcome.freshHolderCount,
              freshHeldCredits: outcome.freshHeldCredits,
              holders: outcome.holders,
            }
          : {}),
      });
    } catch (error) {
      logger.error(
        "[Credits] Model request hold failed - refusing the request (fail closed)",
        parseError(error),
        { model, desired, minimum },
      );
      return fail({
        message: t("errors.getBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Lower a live hold to `amount` (never raises it). The request's tool phase
   * started: its model output is written, so the rest of its worst case goes
   * back to the pool. Needs no lock: shrinking only frees credits. Never throws.
   */
  static async shrinkCreditHold(
    holdId: string,
    amount: number,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      await db
        .update(creditHolds)
        .set({
          amount: sql`LEAST(${creditHolds.amount}, ${roundHoldCredits(Math.max(0, amount))})`,
        })
        .where(eq(creditHolds.id, holdId));
    } catch (error) {
      // The hold stays at its grant: only the pool's availability suffers.
      logger.error(
        "[Credits] Failed to shrink a credit hold",
        parseError(error),
      );
    }
  }

  /**
   * Keep a running turn's holds alive (CREDIT_HOLD_KEEPALIVE_MS timer): a
   * request that streams or waits on tools longer than the TTL keeps its
   * protection, while a killed process's holds lapse within the TTL.
   * Never throws.
   */
  static async extendCreditHolds(
    holdIds: readonly string[],
    logger: EndpointLogger,
  ): Promise<void> {
    if (holdIds.length === 0) {
      return;
    }
    const startedAt = Date.now();
    try {
      await db.transaction(async (tx) => {
        await CreditRepository.lockHoldRowsInOrder(tx, holdIds);
        await tx
          .update(creditHolds)
          .set({ expiresAt: new Date(startedAt + CREDIT_HOLD_TTL_MS) })
          .where(inArray(creditHolds.id, [...holdIds]));
      });
    } catch (error) {
      // The holds keep their previous expiry; the next tick or request retries.
      logger.error(
        "[Credits] Failed to extend credit holds",
        parseError(error),
        {
          holds: holdIds.length,
          // Lock wait vs instant failure (deadlock, dropped connection).
          elapsedMs: Date.now() - startedAt,
        },
      );
    }
  }

  /** Free holds of requests that ended without a settling debit. Never throws. */
  static async releaseCreditHolds(
    holdIds: readonly string[] | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    if (!holdIds || holdIds.length === 0) {
      return;
    }
    try {
      await db.transaction(async (tx) => {
        await CreditRepository.lockHoldRowsInOrder(tx, holdIds);
        await tx
          .delete(creditHolds)
          .where(inArray(creditHolds.id, [...holdIds]));
      });
    } catch (error) {
      // They expire on their own (CREDIT_HOLD_TTL_MS); only availability suffers.
      logger.error(
        "[Credits] Failed to release credit holds",
        parseError(error),
        {
          holds: holdIds.length,
        },
      );
    }
  }

  /**
   * Deduct credits with priority: free credits → expiring paid credits → permanent paid credits
   * Max pool-allowance free credits can be spent per pool per period
   * Uses database transaction with row locking to prevent race conditions
   */
  private static async deductCredits(
    user: JwtPayloadType,
    identifier: CreditIdentifier,
    amount: number,
    modelId: UsageAttribution["modelId"] | undefined,
    feature: string | undefined,
    messageId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    allowPartial = false, //  allow deducting less than requested
    upstreamCost?: UsageUpstreamCost & {
      reason?: typeof MEDIA_PROVIDER_REFUSAL_REASON;
    },
    apiProvider?: UsageAttribution["apiProvider"],
    tokenUsage?: UsageCacheTokens,
    providerJob?: {
      providerJobId?: string;
      providerJobIds?: string[];
    },
    /**
     * Credit holds this charge settles. Deleted inside
     * the debit's transaction under the pool's hold lock, so a concurrent
     * reservation sees either the hold or the debit, never neither.
     */
    holdIds?: readonly string[],
    nativeScope?: NativeWalletSettlementScope,
    publicCapReservationId?: string | null,
    executionLoad?: UsageExecutionLoad,
    assistantMessageId?: string,
    /** An earlier attempt of this charge may have committed since then. */
    attemptedSince?: Date,
    /** Booked late: the rows carry the delivery's date and are marked. */
    deliveredAt?: Date,
  ): Promise<ResponseType<DeductCreditsResult>> {
    // Round amount to 6 decimal places to avoid floating point precision artifacts
    const roundedAmount = toLedgerCredits(amount);

    if (!user.isPublic && isOwnerMetered(user, executionLoad)) {
      if (!Number.isFinite(roundedAmount) || roundedAmount < 0) {
        return fail({
          message: t("errors.invalidAmount"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      const provider = apiProvider ?? null;
      const providerRequestIds =
        providerJob?.providerJobIds ??
        (providerJob?.providerJobId ? [providerJob.providerJobId] : undefined);
      try {
        const { measureLocalUsage, resolveUsageSource } =
          await import("next-vibe/agent/usage-meter/measurement");
        const { AgentUsageMeterRepository } =
          await import("next-vibe/agent/usage-meter/repository");
        await AgentUsageMeterRepository.record({
          runId: messageId,
          chargeKey: "usage",
          actorId: user.id,
          threadId: null,
          messageId: null,
          feature: feature ?? modelId ?? "inference",
          modelId: modelId ?? null,
          measurement: measureLocalUsage({
            source: resolveUsageSource(provider, null),
            provider,
            providerModel: modelId ?? null,
            providerRequestIds,
            requestCount: providerRequestIds?.length ?? 1,
            upstreamCost,
            listValue: {
              basis: "listed-tariff",
              usd: roundedAmount * CREDIT_VALUE_USD,
            },
            settlement: feature === undefined ? "completed-turn" : "nested",
          }),
        });
        return success({ deducted: 0, charged: 0, partial: false });
      } catch (error) {
        logger.error("Failed to record owner usage", parseError(error), {
          modelId,
          feature,
        });
        return fail({
          message: t("errors.deductCreditsFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      } finally {
        await CreditRepository.releaseCreditHolds(holdIds, logger);
        if (publicCapReservationId) {
          await PublicCapRepository.releaseUnusedReservation(
            publicCapReservationId,
            logger,
          );
        }
      }
    }

    // Input validation
    if (
      nativeScope
        ? !Number.isFinite(roundedAmount) || roundedAmount < 0
        : roundedAmount <= 0
    ) {
      return fail({
        message: t("errors.invalidAmount"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    if (!identifier.userId && !identifier.leadId) {
      return fail({
        message: t("errors.invalidIdentifier"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    // Use rounded amount for all further calculations
    amount = roundedAmount;
    const usageMetadata: UsageMetadata = {
      cost: amount,
      messageId,
      apiProvider,
    };
    // Venice costs include both receipts and catalog prices. Preserve how much
    // was estimated, while keeping legacy readers that sum both fields correct.
    const estimatedUpstreamCostUsd =
      apiProvider === ApiProvider.VENICE_AI && upstreamCost
        ? upstreamCost.fallbackCostUsd
        : 0;
    const ledgerCost =
      upstreamCost && estimatedUpstreamCostUsd > 0
        ? {
            ...upstreamCost,
            upstreamCostUsd:
              upstreamCost.upstreamCostUsd + estimatedUpstreamCostUsd,
            fallbackCostUsd: 0,
            estimatedUpstreamCostUsd,
          }
        : upstreamCost;
    const modelCharge =
      allowPartial && modelId !== undefined && feature === undefined;

    try {
      const spendingPool = await CreditRepository.resolveSpendingPool(
        identifier,
        logger,
        t,
        locale,
      );
      if (!spendingPool.success) {
        return spendingPool;
      }
      const { pool, currentLeadId, freeAllowance } = spendingPool.data;

      // Global daily cap check for free-tier pools (no paid credits anywhere)
      const isFreeTierPool =
        (pool.userWallet?.balance ?? 0) === 0 &&
        pool.leadWallets.every((w) => w.balance === 0);
      // Model usage (allowPartial) is gated BEFORE generation by gateFreeTierCap,
      // and pre-reserved media jobs (holdIds) are gated BEFORE generation by
      // checkMediaBalance -> checkFeatureFreeTierCap + reserveModelRequest; a
      // post-generation rejection would only hand out the generation for free
      // (prod 2026-12-13 23:06:59, 1YaqnOi6-eR-fgtY: two parallel sound effects
      // refused at settlement by newcomer-only after Venice already generated).
      // Unreserved tools/features are billed up-front here, so gate them below.
      const settlingPreReserved = Boolean(holdIds && holdIds.length > 0);
      let capIpAddress: string | undefined;
      if ((isFreeTierPool || publicCapReservationId) && currentLeadId) {
        const [capLead] = await db
          .select({ ipAddress: leads.ipAddress })
          .from(leads)
          .where(eq(leads.id, currentLeadId))
          .limit(1);
        capIpAddress = capLead?.ipAddress ?? undefined;
      }
      if (isFreeTierPool && !allowPartial && !settlingPreReserved) {
        const capCheck = await CreditRepository.gateDailyAllowance(
          {
            leadId: currentLeadId,
            ipAddress: capIpAddress,
            expectedCost: amount,
            model: feature ?? "feature",
            actor: {
              userId: identifier.userId,
              isSignedIn: identifier.userId !== undefined,
            },
            freeHistory: freeHistoryOf(pool),
          },
          apiProvider,
          logger,
          locale,
        );
        if (!capCheck.success) {
          return capCheck;
        }
      }

      // Determine which wallets to deduct from based on user type
      let walletsForDeduction: CreditWallet[];
      const paidWallet = CreditRepository.paidWalletOf(pool, identifier);

      if (paidWallet) {
        // Authenticated user: ALL lead wallets in pool (free credits are shared) + user wallet
        walletsForDeduction = [...pool.leadWallets, paidWallet];
      } else {
        // Public user: only lead wallets (no paid credits)
        walletsForDeduction = pool.leadWallets;
      }

      // Tracks how much of this deduction came from the FREE pool (STEP 1).
      // The public free-tier cap must count only free credits spent, never paid
      // pack/subscription spend — otherwise paid usage inflates the cap counter
      // and can wrongly block free users. (withTransaction does not retry, so a
      // single-pass accumulator is safe.)
      let freeCreditsDeducted = 0;
      const limitedModel = restrictedModel(modelId);
      const paidOnly =
        limitedModel && protectionEnv.FREE_MODEL_MODE === "enforce";
      let clusterShadowCredits = 0;
      let modelShadowCredits = 0;
      let clusterLimited = false;
      let availableForFullCharge = 0;
      const logInsufficientCredits = (
        available: number,
        holds?: { settling: number; other: number; free: number; paid: number },
      ): void => {
        logger.warn("Insufficient credits for tool/endpoint", {
          requested: amount,
          available,
          poolId: pool.poolId,
          feature,
          rolledBack: holds === undefined,
          shortfall: Math.max(0, amount - available),
          refusalDetail: {
            engine: "transactional-settlement",
            ...(holds ? { phase: "hold-check", holds } : {}),
            walletCount: walletsForDeduction.length,
            hasAccountWallet: Boolean(pool.userWallet),
            hasLinkedFreePool: Boolean(pool.relatedFreePool),
            triedPaidOnly: paidOnly,
            modelId: modelId ?? null,
            hadRelatedFreePool: pool.relatedFreePool !== undefined,
            leadWalletCount: pool.leadWallets.length,
            hasUserWallet: pool.userWallet !== null,
            clusterShadowCredits,
            modelShadowCredits,
          },
          restriction: paidOnly
            ? "paid-model"
            : clusterLimited
              ? "shared-allowance"
              : "wallet-balance",
        });
      };
      const onInsufficientCredits = (): ResponseType<DeductCreditsResult> => {
        logInsufficientCredits(availableForFullCharge);
        return fail({
          message: paidOnly
            ? t("errors.purchasedModel", {
                path: `/${locale}/subscription/buy`,
              })
            : clusterLimited
              ? t("errors.clusterLimit")
              : t("errors.insufficientCredits", { cost: amount }),
          errorType: paidOnly
            ? ErrorResponseTypes.PURCHASED_MODEL_REQUIRED
            : clusterLimited
              ? ErrorResponseTypes.SHARED_ALLOWANCE_REACHED
              : ErrorResponseTypes.BAD_REQUEST,
        });
      };
      let paidDebitCredits = 0;
      let paidDebitCostUsd = 0;
      const deductFromWallets = async (
        tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
      ): Promise<ResponseType<DeductCreditsResult>> => {
        paidDebitCredits = 0;
        paidDebitCostUsd = 0;
        if (
          identifier.userId &&
          !(await CreditRepository.lockWalletOwner(tx, identifier.userId))
        ) {
          return CreditRepository.walletOwnerMissing(t);
        }
        if (identifier.userId) {
          await CreditRepository.lockAccountSpend(tx, identifier.userId);
        }
        const requiresFullAmountWithHolds =
          !allowPartial || feature === CreditFeature.TEXT_TO_SPEECH;
        const poolKey = freeTierPoolKey(pool);
        await CreditRepository.lockPoolHolds(tx, poolKey);
        const walletRun = nativeScope
          ? await lockNativeWalletRun(tx, nativeScope)
          : null;
        if (nativeScope && !walletRun) {
          return fail({
            message: t("errors.invalidIdentifier"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (walletRun?.deducted !== null && walletRun?.deducted !== undefined) {
          const deducted = Number(walletRun.deducted);
          return success({
            deducted,
            charged: deducted,
            partial:
              walletRun.partial ?? deducted < Number(walletRun.requested),
            replayed: true,
          });
        }
        if (attemptedSince) {
          // The pool lock above serializes every attempt of one charge.
          const [landed] = await tx
            .select({
              deducted: sql<string>`coalesce(-sum(${creditTransactions.amount}), 0)`,
              rows: sql<string>`count(*)`,
            })
            .from(creditTransactions)
            .where(
              and(
                inArray(
                  creditTransactions.walletId,
                  walletsForDeduction.map((wallet) => wallet.id),
                ),
                gte(
                  creditTransactions.createdAt,
                  new Date(attemptedSince.getTime() - KEPT_CHARGE_LOOKBACK_MS),
                ),
                eq(creditTransactions.messageId, messageId),
              ),
            );
          if (Number(landed?.rows ?? 0) > 0) {
            const deducted = roundHoldCredits(Number(landed.deducted));
            return success({
              deducted,
              charged: deducted,
              partial: deducted < amount,
              replayed: true,
            });
          }
        }
        /** Credits this charge's own holds reserved for it. */
        let ownHeld = 0;
        const settlingHoldIds = walletRun
          ? [...new Set([...walletRun.holdIds, ...(holdIds ?? [])])]
          : holdIds;
        // Legacy charges that collect the full price up front use the same
        // admission lock. A debit for work already started always settles.
        if (identifier.userId && !allowPartial && !settlingHoldIds?.length) {
          const refusal = await CreditRepository.monthlySpendRefusal(
            tx,
            identifier.userId,
            pool,
            amount,
            new Date(),
            locale,
          );
          if (refusal) {
            return refusal;
          }
        }
        if (settlingHoldIds && settlingHoldIds.length > 0) {
          // Same lock as reserveModelRequest: the hold disappears in the same
          // commit that debits the credits it protected.
          await CreditRepository.lockHoldRowsInOrder(tx, settlingHoldIds);
          const consumed = await tx
            .delete(creditHolds)
            .where(inArray(creditHolds.id, [...settlingHoldIds]))
            .returning({ amount: creditHolds.amount });
          ownHeld = consumed.reduce((sum, hold) => sum + hold.amount, 0);
        }
        let charged = 0;
        const settleDebit = async (
          deducted: number,
          partial: boolean,
        ): Promise<ResponseType<DeductCreditsResult>> => {
          if (walletRun) {
            const collected = roundHoldCredits(deducted);
            await recordNativeWalletDebit(
              tx,
              walletRun.runId,
              amount,
              collected,
            );
            return success({
              partial: collected < amount,
              deducted: collected,
              charged,
            });
          }
          return success({ partial, deducted, charged });
        };
        if (amount === 0) {
          return settleDebit(0, false);
        }
        if (pool.relatedFreePool) {
          pool.relatedFreePool = await lockCurrentRelatedFreePool(
            tx,
            pool.relatedFreePool,
          );
        }
        const publicCapPoolKey =
          pool.relatedFreePool?.anchor ??
          `${pool.userWallet ? "user" : "lead"}:${pool.poolId}`;
        // Refunds and pack revocations lock the wallet before its packs. Read
        // their post-refund balance before calculating what other holds protect.
        if (pool.userWallet) {
          await tx
            .select({ id: creditWallets.id })
            .from(creditWallets)
            .where(eq(creditWallets.id, pool.userWallet.id))
            .for("no key update");
        }
        // After our own holds are consumed, every remaining hold belongs to
        // other work. An oversized model debit still settles partially, but
        // cannot drain credits already reserved by that work.
        const [held] = await tx
          .select({
            total: sql<string>`coalesce(sum(${creditHolds.amount}), 0)`,
          })
          .from(creditHolds)
          .where(
            and(
              eq(creditHolds.poolKey, poolKey),
              gte(creditHolds.expiresAt, new Date()),
            ),
          );
        const reserved = Number(held?.total ?? 0);
        const usageChannel = walletRun?.usageAttribution ??
          currentCreditUsageChannel() ?? {
            channel: CreditUsageChannel.UNKNOWN,
          };
        const access =
          !user.isPublic && usesInferenceCreditPolicy(usageChannel)
            ? await import("@/api-keys/unlock/remote-inference")
            : undefined;
        const restriction =
          access && !user.isPublic
            ? await access.readRemoteInferenceRestriction(user, tx)
            : null;
        const cryptoOnly = restriction?.hold === ApiUnlockHold.PAYMENT_RISK;
        const cryptoPack =
          cryptoOnly && !user.isPublic
            ? cryptoFundedPack(tx, user.id)
            : undefined;
        const waived = modelCharge ? ledgerCost?.waived : undefined;
        let chargeable = waived ? 0 : amount;
        if (waived) {
          // Nobody pays: the row below keeps the cost and the reason.
        } else if (cryptoOnly && access) {
          const available = Math.max(
            0,
            roundHoldCredits(restriction.allowanceRemaining - reserved),
          );
          if (
            available < amount &&
            (requiresFullAmountWithHolds || !settlingPreReserved)
          ) {
            return access.remoteInferenceRefused(
              restriction,
              locale,
              available,
            );
          }
          chargeable = Math.min(amount, available);
        } else if (reserved > 0) {
          const wallet = await CreditRepository.spendableInTx(tx, {
            pool,
            identifier,
            currentLeadId,
            freeAllowance,
            modelId,
            logger,
          });
          const unheld = listedSpendable(wallet, apiProvider) - reserved;
          // A full-price charge is refused only when the wallet cannot pay it.
          // A partial one pays at least what its own hold reserved; an
          // overshoot past that hold still stops at the plain balance.
          const limit = requiresFullAmountWithHolds
            ? unheld
            : Math.max(
                wallet.free + wallet.paid - reserved,
                Math.min(ownHeld, unheld),
              );
          chargeable = Math.min(amount, Math.max(0, roundHoldCredits(limit)));
          if (requiresFullAmountWithHolds && chargeable < amount) {
            if (settlingPreReserved && (ownHeld === 0 || ownHeld >= amount)) {
              logInsufficientCredits(chargeable, {
                settling: ownHeld,
                other: reserved,
                free: wallet.free,
                paid: wallet.paid,
              });
            }
            return fail({
              message: t("errors.insufficientCredits", { cost: amount }),
              errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            });
          }
        }
        let remaining = chargeable;
        // One provider call can debit several wallets, packs and free buckets.
        // Attribute its indivisible cache counts once, inside the same transaction.
        let pendingTokens = tokenUsage;
        const normalizedJobIds: string[] = [];
        for (const rawId of [
          providerJob?.providerJobId,
          ...(providerJob?.providerJobIds ?? []),
        ]) {
          const trimmed = rawId?.trim();
          if (trimmed && !normalizedJobIds.includes(trimmed)) {
            normalizedJobIds.push(trimmed);
          }
        }
        const primaryProviderJobId = normalizedJobIds[0] ?? null;
        if (
          upstreamCost?.reason === MEDIA_PROVIDER_REFUSAL_REASON &&
          primaryProviderJobId
        ) {
          const [settledRefusal] = await tx
            .select({
              rows: sql<string>`count(*)`,
              charged: sql<string>`coalesce(-sum(${creditTransactions.amount}), 0)`,
            })
            .from(creditTransactions)
            .where(
              and(
                eq(creditTransactions.providerJobId, primaryProviderJobId),
                inArray(
                  creditTransactions.walletId,
                  walletsForDeduction.map((wallet) => wallet.id),
                ),
                sql`${creditTransactions.metadata}->>'apiProvider' = ${apiProvider}`,
                sql`${creditTransactions.metadata}->>'reason' = ${MEDIA_PROVIDER_REFUSAL_REASON}`,
              ),
            );
          if (Number(settledRefusal?.rows ?? 0) > 0) {
            charged = roundHoldCredits(Number(settledRefusal.charged));
            return settleDebit(amount, false);
          }
        }
        const extraProviderJobIds =
          normalizedJobIds.length > 1 ? normalizedJobIds : undefined;
        const incognitoThreadId = currentIncognitoThreadId();
        const invoiceRows: string[] = [];
        let invoicedCredits = 0;
        const insertUsage = async (
          row: Omit<typeof creditTransactions.$inferInsert, "metadata"> & {
            metadata: UsageMetadata;
          },
        ): Promise<void> => {
          charged = roundHoldCredits(charged - row.amount);
          if (
            row.fundingType === CreditFundingType.PURCHASED ||
            row.fundingType === CreditFundingType.SUBSCRIPTION
          ) {
            paidDebitCredits = roundHoldCredits(paidDebitCredits - row.amount);
          }
          const insert = tx.insert(creditTransactions).values({
            ...row,
            spendingUserId: identifier.userId,
            ...(deliveredAt ? { createdAt: deliveredAt } : {}),
            assistantMessageId,
            providerJobId: row.providerJobId ?? primaryProviderJobId,
            metadata: {
              ...row.metadata,
              ...usageChannel,
              ...(incognitoThreadId ? { threadId: incognitoThreadId } : {}),
              ...ledgerCost,
              ...pendingTokens,
              ...(deliveredAt
                ? { bookedLateAt: new Date().toISOString() }
                : {}),
              // Keep each request's quota receipt once across split debits.
              gabQuotaCredits:
                invoiceRows.length === 0
                  ? ledgerCost?.gabQuotaCredits
                  : undefined,
              ...(extraProviderJobIds
                ? { providerJobIds: extraProviderJobIds }
                : {}),
            },
          });
          pendingTokens = undefined;
          if (ledgerCost || modelCharge) {
            const [inserted] = await insert.returning({
              id: creditTransactions.id,
              amount: creditTransactions.amount,
            });
            invoiceRows.push(inserted.id);
            invoicedCredits = roundHoldCredits(
              invoicedCredits - inserted.amount,
            );
          } else {
            await insert;
          }
        };
        const freeRatio = getFreeTierCreditRatio(apiProvider);
        const cluster = await deductionClusterBudget(
          identifier.userId,
          currentLeadId,
          tx,
          logger,
        );
        let clusterRemaining = cluster?.remaining ?? Infinity;

        // Enforce pool limit: max `freeAllowance` free credits can be spent per period
        const now = new Date();
        const currentPeriodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

        const leadWalletIds = pool.leadWallets.map((w) => w.id);
        const guestDebitWalletHash =
          isGuestDebitChannel(usageChannel.channel) &&
          currentLeadId &&
          "actorLeadId" in usageChannel &&
          usageChannel.actorLeadId === currentLeadId &&
          !identifier.userId &&
          !pool.userWallet &&
          !pool.relatedFreePool &&
          pool.poolType === "LEAD_POOL"
            ? guestDebitWalletSetHash(pool.leadWallets)
            : undefined;
        if (leadWalletIds.length > 0 && !cryptoOnly) {
          const { cap, showShared } = await CreditRepository.relatedFreeCap(
            pool,
            freeAllowance,
            tx,
          );
          // FOR UPDATE: concurrent deductions cannot over-spend the pool's
          // free credits.
          const {
            spentThisPeriod: freeCreditsSpentThisPeriod,
            available: freeCreditsAvailableInPool,
          } = await CreditRepository.poolFreeAvailableInTx(
            tx,
            leadWalletIds,
            cap,
            currentPeriodId,
            true,
          );

          logger.debug("Pool free credit limit check", {
            poolId: pool.poolId,
            currentPeriodId,
            freeCreditsSpentThisPeriod,
            freeCreditsAvailableInPool,
            requestedAmount: amount,
          });

          // STEP 1: Deduct from free credits FIRST. Free credits keep the
          // pre-ramp price: `remaining` is in listed credits, the free
          // buckets are debited `freeRatio` free credits per listed credit.
          const listedBeforeFree = remaining;
          const freeNeeded = roundHoldCredits(listedBeforeFree * freeRatio);
          let freeCreditsToDeduct = Math.min(
            freeNeeded,
            freeCreditsAvailableInPool,
          );
          if (
            showShared &&
            cap < freeAllowance &&
            freeCreditsToDeduct < freeNeeded
          ) {
            clusterLimited = true;
          }

          if (cluster && freeCreditsToDeduct > clusterRemaining) {
            clusterLimited = protectionEnv.FREE_CLUSTER_MODE === "enforce";
            if (clusterLimited) {
              freeCreditsToDeduct = clusterRemaining;
            }
          }
          if (paidOnly) {
            freeCreditsToDeduct = 0;
          }

          for (const wallet of walletsForDeduction) {
            if (freeCreditsToDeduct <= 0) {
              break;
            }

            // Only deduct free credits from lead wallets (not user wallets)
            if (wallet.userId) {
              continue;
            }

            const [lockedWallet] = await tx
              .select()
              .from(creditWallets)
              .where(eq(creditWallets.id, wallet.id))
              .for("no key update");

            if (!lockedWallet || lockedWallet.freeCreditsRemaining <= 0) {
              continue;
            }

            const deduction = Math.min(
              lockedWallet.freeCreditsRemaining,
              freeCreditsToDeduct,
            );
            await tx
              .update(creditWallets)
              .set({
                freeCreditsRemaining:
                  lockedWallet.freeCreditsRemaining - deduction,
                updatedAt: new Date(),
              })
              .where(eq(creditWallets.id, lockedWallet.id));

            // Record transaction
            // balanceAfter = remaining free in this wallet + user wallet's paid balance
            // This gives the user a meaningful "total credits after" value in history
            // One row per funding bucket: the part inside the plain monthly
            // allowance and the part drawn from the signup/newsletter bonus.
            const paidBalance = pool.userWallet?.balance ?? 0;
            let freeLeft = lockedWallet.freeCreditsRemaining;
            for (const part of splitFreeDebit(
              freeCreditsSpentThisPeriod + freeCreditsDeducted,
              deduction,
            )) {
              freeLeft -= part.amount;
              const counted = Math.min(part.amount, clusterRemaining);
              clusterRemaining -= counted;
              if (cluster && protectionEnv.FREE_CLUSTER_MODE === "shadow") {
                clusterShadowCredits +=
                  Math.round((part.amount - counted) * 1_000_000) / 1_000_000;
              }
              if (limitedModel) {
                modelShadowCredits += part.amount;
              }
              await insertUsage({
                walletId: lockedWallet.id,
                amount: -part.amount,
                balanceAfter: freeLeft + paidBalance,
                type: CreditTransactionType.USAGE,
                fundingType: part.fundingType,
                modelId,
                feature,
                messageId,
                freePeriodId: lockedWallet.freePeriodId,
                metadata: {
                  ...usageMetadata,
                  ...(cluster && {
                    clusterPrefix: cluster.prefix,
                    clusterFingerprint: cluster.fingerprint,
                    clusterCredits: counted,
                  }),
                  freeCreditsUsed: part.amount,
                  packCreditsUsed: 0,
                  publicCapPoolKey,
                  publicCapUserId: identifier.userId,
                  ...(guestDebitWalletHash &&
                  lockedWallet.leadId &&
                  part.fundingType === CreditFundingType.FREE_ALLOWANCE
                    ? { guestDebitWalletSetHash: guestDebitWalletHash }
                    : {}),
                  ...(currentLeadId ? { actorLeadId: currentLeadId } : {}),
                },
              });
            }

            // Compare the total debited in ledger units and convert it once.
            // Subtracting separately rounded shares left an artificial
            // microcredit due even after the pool covered the full free price.
            freeCreditsDeducted = roundHoldCredits(
              freeCreditsDeducted + deduction,
            );
            remaining =
              freeCreditsDeducted >= freeNeeded
                ? 0
                : Math.max(
                    0,
                    roundHoldCredits(
                      listedBeforeFree - freeCreditsDeducted / freeRatio,
                    ),
                  );
            freeCreditsToDeduct = roundHoldCredits(
              freeCreditsToDeduct - deduction,
            );
          }
        }

        // STEP 2: Deduct from expiring subscription credits
        if (remaining > 0 && paidWallet) {
          const expiringWalletIds = [paidWallet.id];
          const expiringPacks = await tx
            .select()
            .from(creditPacks)
            .where(
              and(
                inArray(creditPacks.walletId, expiringWalletIds),
                spendableSubscriptionPacks(new Date()),
                cryptoPack,
                gt(creditPacks.remaining, 0),
              ),
            )
            .orderBy(sql`${creditPacks.expiresAt} ASC`)
            .for("update"); // Lock packs to prevent race conditions

          for (const pack of expiringPacks) {
            if (remaining <= 0) {
              break;
            }

            if (limitedModel && !purchasedPack(pack)) {
              if (paidOnly) {
                continue;
              }
              modelShadowCredits += Math.min(pack.remaining, remaining);
            }

            const deduction = Math.min(pack.remaining, remaining);

            // Update wallet balance
            await tx
              .update(creditWallets)
              .set({
                balance: sql`GREATEST(0, ${creditWallets.balance} - ${deduction})`,
                updatedAt: new Date(),
              })
              .where(eq(creditWallets.id, pack.walletId));

            // Get updated balance for transaction record
            const [updatedWallet] = await tx
              .select({ balance: creditWallets.balance })
              .from(creditWallets)
              .where(eq(creditWallets.id, pack.walletId));

            // Get wallet's freePeriodId for transaction
            const [walletInfo] = await tx
              .select({ freePeriodId: creditWallets.freePeriodId })
              .from(creditWallets)
              .where(eq(creditWallets.id, pack.walletId));

            // Record transaction before modifying/deleting pack (FK constraint)
            await insertUsage({
              walletId: pack.walletId,
              amount: -deduction,
              balanceAfter: updatedWallet?.balance || 0,
              type: CreditTransactionType.USAGE,
              fundingType: packFundingType({
                type: pack.type,
                source: pack.source,
                sessionId: pack.metadata.sessionId,
              }),
              grantReason: pack.grantReason,
              modelId,
              feature,
              messageId,
              packId: pack.id,
              freePeriodId: walletInfo?.freePeriodId || null,
              metadata: {
                ...usageMetadata,
                freeCreditsUsed: 0,
                packCreditsUsed: deduction,
              },
            });

            // Delete or update pack after transaction is recorded
            if (deduction === pack.remaining) {
              await tx.delete(creditPacks).where(eq(creditPacks.id, pack.id));
            } else {
              await tx
                .update(creditPacks)
                .set({
                  remaining: pack.remaining - deduction,
                  updatedAt: new Date(),
                })
                .where(eq(creditPacks.id, pack.id));
            }

            remaining = roundHoldCredits(remaining - deduction);
          }
        }

        // STEP 3: Deduct from earned credits (referral rewards)
        if (remaining > 0 && paidWallet && !cryptoOnly) {
          const earnedWalletIds = [paidWallet.id];
          const earnedPacks = await tx
            .select()
            .from(creditPacks)
            .where(
              and(
                inArray(creditPacks.walletId, earnedWalletIds),
                spendableEarnedPacks(),
                gt(creditPacks.remaining, 0),
              ),
            )
            .orderBy(creditPacks.createdAt) // FIFO for earned credits
            .for("update"); // Lock packs to prevent race conditions

          for (const pack of earnedPacks) {
            if (remaining <= 0) {
              break;
            }

            if (limitedModel && !purchasedPack(pack)) {
              if (paidOnly) {
                continue;
              }
              modelShadowCredits += Math.min(pack.remaining, remaining);
            }

            const deduction = Math.min(pack.remaining, remaining);

            // Update wallet balance
            await tx
              .update(creditWallets)
              .set({
                balance: sql`GREATEST(0, ${creditWallets.balance} - ${deduction})`,
                updatedAt: new Date(),
              })
              .where(eq(creditWallets.id, pack.walletId));

            // Get updated balance for transaction record
            const [updatedWallet] = await tx
              .select({ balance: creditWallets.balance })
              .from(creditWallets)
              .where(eq(creditWallets.id, pack.walletId));

            // Get wallet's freePeriodId for transaction
            const [walletInfo] = await tx
              .select({ freePeriodId: creditWallets.freePeriodId })
              .from(creditWallets)
              .where(eq(creditWallets.id, pack.walletId));

            // Record transaction before modifying/deleting pack (FK constraint)
            await insertUsage({
              walletId: pack.walletId,
              amount: -deduction,
              balanceAfter: updatedWallet?.balance || 0,
              type: CreditTransactionType.USAGE,
              fundingType: packFundingType({
                type: pack.type,
                source: pack.source,
                sessionId: pack.metadata.sessionId,
              }),
              grantReason: pack.grantReason,
              modelId,
              feature,
              messageId,
              packId: pack.id,
              freePeriodId: walletInfo?.freePeriodId || null,
              metadata: {
                ...usageMetadata,
                freeCreditsUsed: 0,
                packCreditsUsed: deduction,
              },
            });

            // Delete or update pack after transaction is recorded
            if (deduction === pack.remaining) {
              await tx.delete(creditPacks).where(eq(creditPacks.id, pack.id));
            } else {
              await tx
                .update(creditPacks)
                .set({
                  remaining: pack.remaining - deduction,
                  updatedAt: new Date(),
                })
                .where(eq(creditPacks.id, pack.id));
            }

            remaining = roundHoldCredits(remaining - deduction);
          }
        }

        // STEP 4: Deduct from permanent purchased credits (LAST - never expire)
        if (remaining > 0 && paidWallet) {
          const permanentWalletIds = [paidWallet.id];
          const permanentPacks = await tx
            .select()
            .from(creditPacks)
            .where(
              and(
                inArray(creditPacks.walletId, permanentWalletIds),
                spendablePermanentPacks(),
                cryptoPack,
                gt(creditPacks.remaining, 0),
              ),
            )
            .orderBy(desc(creditPacks.createdAt))
            .for("update"); // Lock packs to prevent race conditions

          for (const pack of permanentPacks) {
            if (remaining <= 0) {
              break;
            }

            if (limitedModel && !purchasedPack(pack)) {
              if (paidOnly) {
                continue;
              }
              modelShadowCredits += Math.min(pack.remaining, remaining);
            }

            const deduction = Math.min(pack.remaining, remaining);

            // Update wallet balance
            await tx
              .update(creditWallets)
              .set({
                balance: sql`GREATEST(0, ${creditWallets.balance} - ${deduction})`,
                updatedAt: new Date(),
              })
              .where(eq(creditWallets.id, pack.walletId));

            // Get updated balance for transaction record
            const [updatedWallet] = await tx
              .select({ balance: creditWallets.balance })
              .from(creditWallets)
              .where(eq(creditWallets.id, pack.walletId));

            // Get wallet's freePeriodId for transaction
            const [walletInfo] = await tx
              .select({ freePeriodId: creditWallets.freePeriodId })
              .from(creditWallets)
              .where(eq(creditWallets.id, pack.walletId));

            // Record transaction before modifying/deleting pack (FK constraint)
            await insertUsage({
              walletId: pack.walletId,
              amount: -deduction,
              balanceAfter: updatedWallet?.balance || 0,
              type: CreditTransactionType.USAGE,
              fundingType: packFundingType({
                type: pack.type,
                source: pack.source,
                sessionId: pack.metadata.sessionId,
              }),
              grantReason: pack.grantReason,
              modelId,
              feature,
              messageId,
              packId: pack.id,
              freePeriodId: walletInfo?.freePeriodId || null,
              metadata: {
                ...usageMetadata,
                freeCreditsUsed: 0,
                packCreditsUsed: deduction,
              },
            });

            // Delete or update pack after transaction is recorded
            if (deduction === pack.remaining) {
              await tx.delete(creditPacks).where(eq(creditPacks.id, pack.id));
            } else {
              await tx
                .update(creditPacks)
                .set({
                  remaining: pack.remaining - deduction,
                  updatedAt: new Date(),
                })
                .where(eq(creditPacks.id, pack.id));
            }

            remaining = roundHoldCredits(remaining - deduction);
          }
        }

        if (chargeable < amount) {
          remaining = roundHoldCredits(remaining + amount - chargeable);
        }
        // Express both funding buckets in free-price units before splitting
        // supplier cost. A discounted free credit covers more usage than a
        // paid credit, even when both were debited in the same invoice.
        const freePriceAdjustment = 1 - freeRatio;
        const invoicedEquivalent = sql`(
          ${invoicedCredits}::numeric * ${freeRatio}::numeric +
          ${freeCreditsDeducted}::numeric * ${freePriceAdjustment}::numeric
        )`;
        const share = sql`((
          -${creditTransactions.amount} * ${freeRatio}::numeric +
          coalesce((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric, 0) *
            ${freePriceAdjustment}::numeric
        ) / ${invoicedEquivalent})`;
        if (ledgerCost && paidDebitCredits > 0) {
          const equivalentCredits =
            invoicedCredits * freeRatio +
            freeCreditsDeducted * freePriceAdjustment;
          paidDebitCostUsd =
            (ledgerCost.upstreamCostUsd + ledgerCost.fallbackCostUsd) *
            (1 - remaining / amount) *
            ((paidDebitCredits * freeRatio) / equivalentCredits);
        }
        if (ledgerCost && invoiceRows.length > 1 && invoicedCredits > 0) {
          await tx
            .update(creditTransactions)
            .set({
              metadata: sql`${creditTransactions.metadata} || jsonb_build_object(
              'upstreamCostUsd', ${ledgerCost.upstreamCostUsd}::numeric * ${share},
              'fallbackCostUsd', ${ledgerCost.fallbackCostUsd}::numeric * ${share}
            ) ${
              estimatedUpstreamCostUsd > 0
                ? sql`|| jsonb_build_object('estimatedUpstreamCostUsd', ${estimatedUpstreamCostUsd}::numeric * ${share})`
                : sql``
            } ${
              ledgerCost.cutOffCarriedUsd
                ? sql`|| jsonb_build_object('cutOffCarriedUsd', ${ledgerCost.cutOffCarriedUsd}::numeric * ${share})`
                : sql``
            } ${
              ledgerCost.shownPriceCarriedUsd
                ? sql`|| jsonb_build_object('shownPriceCarriedUsd', ${ledgerCost.shownPriceCarriedUsd}::numeric * ${share})`
                : sql``
            }`,
            })
            .where(inArray(creditTransactions.id, invoiceRows));
        }

        if (remaining > 0) {
          if (
            allowPartial &&
            !(
              !waived &&
              amount === remaining &&
              (paidOnly || clusterLimited) &&
              !(modelCharge && settlingPreReserved)
            )
          ) {
            if (modelCharge) {
              const providerCostUsd =
                ledgerCost !== undefined
                  ? ledgerCost.upstreamCostUsd + ledgerCost.fallbackCostUsd
                  : apiProvider && apiProvider !== ApiProvider.GAB_AI
                    ? (amount * CREDIT_VALUE_USD) /
                      getProviderMarkupFactor(apiProvider)
                    : 0;
              const absorbedCostUsd = providerCostUsd * (remaining / amount);
              if (invoiceRows.length > 0) {
                await tx
                  .update(creditTransactions)
                  .set({
                    metadata: sql`${creditTransactions.metadata} || jsonb_build_object(
                      'uncollectedCredits', ${remaining}::numeric,
                      'absorbedCostUsd', ${absorbedCostUsd}::numeric * ${share}
                    )`,
                  })
                  .where(inArray(creditTransactions.id, invoiceRows));
              } else {
                const wallet =
                  pool.userWallet ??
                  pool.leadWallets.find(
                    (leadWallet) => leadWallet.leadId === currentLeadId,
                  ) ??
                  walletsForDeduction[0];
                if (wallet) {
                  const [current] = await tx
                    .select({
                      balance: creditWallets.balance,
                      free: creditWallets.freeCreditsRemaining,
                    })
                    .from(creditWallets)
                    .where(eq(creditWallets.id, wallet.id));
                  if (current) {
                    await insertUsage({
                      walletId: wallet.id,
                      amount: 0,
                      balanceAfter: current.balance + current.free,
                      type: CreditTransactionType.USAGE,
                      modelId,
                      messageId,
                      metadata: {
                        ...usageMetadata,
                        uncollectedCredits: remaining,
                        absorbedCostUsd,
                        ...(currentLeadId
                          ? { actorLeadId: currentLeadId }
                          : {}),
                      },
                    });
                  }
                }
              }
              if (apiProvider && absorbedCostUsd > 0) {
                // Use the charge ID and settlement time to match the debit,
                // including a charge spanning several provider requests.
                await tx.insert(providerGenerationAttempts).values({
                  id: messageId,
                  apiProvider,
                  modelId,
                  messageId,
                  providerCostUsd: absorbedCostUsd,
                  costSource:
                    ledgerCost?.billingBasis === "upstream_cost"
                      ? "provider-reported"
                      : "estimate",
                  // A free-tier reply runs to completion (Max 2026-12-18,
                  // Q85): what the allowance did not cover is marketing cost.
                  absorptionReason:
                    waived ??
                    (isFreeTierPool || publicCapReservationId
                      ? "free-tier-overshoot"
                      : "wallet-shortfall"),
                  lookupState: "settled",
                  ledgered: false,
                  startedAt: sql`transaction_timestamp()`,
                  endedAt: sql`transaction_timestamp()`,
                  settledAt: sql`transaction_timestamp()`,
                  nextLookupAt: sql`transaction_timestamp()`,
                });
              }
            }
            // For model/TTS/STT: deduct what we can, commit the transaction
            logger.info("Partial credit deduction (graceful)", {
              requested: amount,
              deducted: amount - remaining,
              remaining,
              poolId: pool.poolId,
              feature,
            });
            // Return partial flag so callers can propagate it
            return settleDebit(amount - remaining, !waived);
          }
          // Tools and endpoints require a full charge. Undo every debit.
          availableForFullCharge = amount - remaining;
          tx.rollback();
        }

        return settleDebit(amount, false);
      };
      const result = await withTransaction(
        logger,
        deductFromWallets,
        onInsufficientCredits,
      );

      if (!result.success) {
        return result;
      }
      if (result.data.replayed || amount === 0) {
        return result;
      }

      const paidModelProvider =
        modelCharge && paidDebitCostUsd > 0
          ? Object.values(ApiProvider).find(
              (provider) => provider === apiProvider,
            )
          : undefined;
      if (
        paidModelProvider &&
        paidDebitCredits > 0 &&
        !upstreamCost?.reason &&
        !ledgerCost?.waived
      ) {
        const margin = paidUsageMargin(
          paidModelProvider,
          paidDebitCredits,
          paidDebitCostUsd,
        );
        if (margin.shortfallUsd > 0) {
          logger.error(
            "[Credits] Model usage settled below the paid margin floor",
            {
              apiProvider: paidModelProvider,
              modelId,
              chargeId: messageId,
              upstreamProvider: ledgerCost?.upstreamProvider,
              providerJobId: providerJob?.providerJobId,
              billingBasis: ledgerCost?.billingBasis,
              paidDebitCredits,
              paidDebitCostUsd,
              shownPriceCarriedUsd: ledgerCost?.shownPriceCarriedUsd ?? 0,
              ...margin,
            },
          );
        }
      }

      if (clusterShadowCredits > 0) {
        logger.info("Shadow shared allowance hit", {
          modelId,
          feature,
          credits: clusterShadowCredits,
        });
        await recordAntiFarmingEvent({ kind: "shadow_cluster" }, logger);
      }
      if (
        modelShadowCredits > 0 &&
        protectionEnv.FREE_MODEL_MODE === "shadow"
      ) {
        logger.info("Shadow free model restriction hit", {
          modelId,
          feature,
          credits: modelShadowCredits,
        });
        await recordAntiFarmingEvent({ kind: "shadow_model" }, logger);
      }

      logger.debug("Credits deducted from pool", {
        poolId: pool.poolId,
        poolType: pool.poolType,
        amount,
        walletCount: walletsForDeduction.length,
        partial: result.data.partial,
      });

      // Count ONLY the free credits actually spent against the public cap —
      // never paid pack/subscription spend (which would inflate the counter and
      // can wrongly block free users). Fire-and-forget: the increment is a
      // single atomic UPDATE (no lost updates), but we don't block the response
      // on it — keeps the hot path lean. incrementSpend swallows its own errors,
      // so no unhandled rejection. A not-yet-applied increment widens overshoot
      // slightly, which is acceptable (bounded, "slight overshoot is fine").
      // Model usage (allowPartial) settles the reservation its pre-generation
      // gate took, even when nothing free was left to deduct.
      if (
        (isFreeTierPool && allowPartial) ||
        typeof publicCapReservationId === "string"
      ) {
        const settlement = PublicCapRepository.settleSpend(
          freeCreditsDeducted,
          logger,
          {
            leadId: currentLeadId,
            ipAddress: capIpAddress,
            poolKey:
              publicCapReservationId === undefined
                ? freeTierPoolKey(pool)
                : undefined,
            reservationId: publicCapReservationId ?? undefined,
          },
        );
        if (typeof publicCapReservationId === "string") {
          await settlement;
        }
      } else if (freeCreditsDeducted > 0) {
        // Tracked: a one-shot CLI run drains it before the pool closes, so
        // the free-cap spend is not lost with the process.
        trackBackgroundWork(
          PublicCapRepository.incrementSpend(freeCreditsDeducted, logger, {
            leadId: currentLeadId,
            ipAddress: capIpAddress,
          }),
        );
      }

      return success(result.data);
    } catch (error) {
      logger.error("Failed to deduct credits", parseError(error), {
        ...identifier,
        amount,
      });
      return fail({
        message: t("errors.deductCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Transaction history for an account.
   *
   * Shows:
   * - every free grant of the account's pool (monthly refill, tier upgrades,
   *   newsletter bonus): grants belong to the pool, not to one device
   * - this device's lead wallet + the user wallet (paid), itemized
   * - free credits spent this month on the pool's other devices, as one
   *   "Used on another device" row, so the balance is explainable from history
   * Admin views (readOnly) never create wallets or grants.
   */
  private static async getTransactions(
    userId: string,
    leadId: string | undefined,
    limit: number,
    offset: number,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    readOnly: boolean,
    filter?: LedgerFilter,
    ownBalance?: OwnBalance | null,
  ): Promise<
    ResponseType<{
      transactions: CreditTransactionOutput[];
      totalCount: number;
      totals: { spent: number; granted: number; gone?: number };
    }>
  > {
    try {
      const poolResult = readOnly
        ? await CreditRepository.getUserPoolReadOnly(userId, logger, t)
        : await CreditRepository.getUserPool(userId, logger, t, locale);
      if (!poolResult.success) {
        return poolResult;
      }
      const cap = readOnly
        ? null
        : await CreditRepository.ensurePoolGrantVisible(
            poolResult.data,
            logger,
            locale,
          );
      const pool = readOnly
        ? poolResult.data
        : await CreditRepository.refetchPoolWallets(poolResult.data);
      if (!pool.userWallet && (!readOnly || pool.leadWallets.length === 0)) {
        return success({
          transactions: [],
          totalCount: 0,
          totals: { spent: 0, granted: 0 },
        });
      }

      // This device = its lead wallet + the account's paid wallet.
      // No specific lead (admin view of an account): every wallet is "own".
      const currentLeadWallet = leadId
        ? pool.leadWallets.find((w) => w.leadId === leadId)
        : undefined;
      const accountWallets = pool.userWallet ? [pool.userWallet.id] : [];
      const ownWalletIds = leadId
        ? [
            ...accountWallets,
            ...(currentLeadWallet ? [currentLeadWallet.id] : []),
          ]
        : [...accountWallets, ...pool.leadWallets.map((w) => w.id)];

      return success(
        await CreditRepository.buildPoolHistory({
          pool,
          ownWalletIds,
          ownLeadIds: leadId
            ? [leadId]
            : pool.leadWallets
                .map((w) => w.leadId)
                .filter((id): id is string => id !== null),
          othersLabel: t("historyLabels.otherDevices"),
          summaryBalance: pool.userWallet?.balance ?? 0,
          cap,
          limit,
          offset,
          t,
          locale,
          filter,
          adminView: readOnly,
          ownBalance,
        }),
      );
    } catch (error) {
      logger.error("Failed to get transactions", parseError(error), { userId });
      return fail({
        message: t("errors.getTransactionsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Keep the pool's grants current (monthly refill, tier top-up) and make sure
   * this month's free credits have a grant row to show (pools refilled before
   * grants were logged get one recorded, without changing any balance).
   */
  private static async ensurePoolGrantVisible(
    pool: CreditPool,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<number> {
    const cap = await CreditRepository.ensureMonthlyFreeCreditsForPool(
      pool,
      logger,
      locale,
    );
    const leadWalletIds = pool.leadWallets.map((w) => w.id);
    if (leadWalletIds.length === 0) {
      return cap;
    }
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const periodTxs = await db
      .select({
        type: creditTransactions.type,
        monthlyFreeUsed: sql<number>`${monthlyFreeUsageCredits}::float8`,
      })
      .from(creditTransactions)
      .where(
        and(
          inArray(creditTransactions.walletId, leadWalletIds),
          eq(creditTransactions.freePeriodId, periodId),
          inArray(creditTransactions.type, [
            CreditTransactionType.USAGE,
            CreditTransactionType.FREE_GRANT,
          ]),
        ),
      );
    if (periodTxs.some((r) => r.type === CreditTransactionType.FREE_GRANT)) {
      return cap;
    }
    const spent = periodTxs.reduce((sum, row) => sum + row.monthlyFreeUsed, 0);
    const wallets = await db
      .select()
      .from(creditWallets)
      .where(inArray(creditWallets.id, leadWalletIds));
    const remaining = wallets.reduce(
      (sum, w) => sum + w.freeCreditsRemaining,
      0,
    );
    const amount = Math.min(cap, spent + remaining);
    const target = wallets.toSorted(
      (a, b) => a.freePeriodStart.getTime() - b.freePeriodStart.getTime(),
    )[0];
    if (amount <= 0 || !target) {
      return cap;
    }
    // Same grantKey as the monthly refill: never both for one pool + month.
    // No tierVersion: these credits were granted by the pre-logging code.
    await db
      .insert(creditTransactions)
      .values({
        walletId: target.id,
        amount,
        balanceAfter: remaining + (pool.userWallet?.balance ?? 0),
        type: CreditTransactionType.FREE_GRANT,
        freePeriodId: periodId,
        metadata: {
          reason: "monthly_reset",
          grantKey: `free:${CreditRepository.poolGrantKey(pool)}:${periodId}:monthly`,
          freeCreditsRemaining: remaining,
          totalPoolFreeCredits: cap,
        },
      })
      .onConflictDoNothing();
    return cap;
  }

  /** Re-read the pool's wallets after grants changed them */
  private static async refetchPoolWallets(
    pool: CreditPool,
  ): Promise<CreditPool> {
    const walletIds = [
      ...(pool.userWallet ? [pool.userWallet.id] : []),
      ...pool.leadWallets.map((w) => w.id),
    ];
    if (walletIds.length === 0) {
      return pool;
    }
    const fresh = await db
      .select()
      .from(creditWallets)
      .where(inArray(creditWallets.id, walletIds));
    return {
      ...pool,
      userWallet: pool.userWallet
        ? (fresh.find((w) => w.id === pool.userWallet?.id) ?? pool.userWallet)
        : null,
      leadWallets: fresh.filter((w) => w.leadId !== null),
    };
  }

  /**
   * History label for a free grant, from what it was granted for.
   */
  private static freeGrantLabel(
    metadata: CreditTransactionMetadata,
    t: CreditsT,
    /** Someone with an account reads it: "no account" would confuse them. */
    hasAccount: boolean,
  ): string | null {
    const guest = hasAccount
      ? t("historyLabels.freeBeforeSignup")
      : t("historyLabels.freeGuest");
    if (!("reason" in metadata)) {
      return null;
    }
    const tier = "tier" in metadata ? metadata.tier : undefined;
    switch (metadata.reason) {
      case "initial_grant":
        return guest;
      case "monthly_reset":
        return tier === "guest"
          ? hasAccount
            ? guest
            : t("historyLabels.monthlyGuest")
          : tier === "account"
            ? t("historyLabels.monthlyAccount")
            : tier === "accountNewsletter"
              ? t("historyLabels.monthlyAccountNewsletter")
              : t("historyLabels.monthly");
      case "allowance_topup":
        return tier === "accountNewsletter"
          ? t("historyLabels.newsletterBonus")
          : tier === "account"
            ? t("historyLabels.accountUpgrade")
            : guest;
      default:
        return null;
    }
  }

  /**
   * Balance after each listed row, counted back from the balance of today.
   * Free credits don't carry over, so in earlier months their share is what
   * that month had granted minus what it had used up to the row.
   */
  private static async runningBalances({
    ids,
    listed,
    userWalletId,
    ownBalance,
    periodId,
    summaries,
  }: {
    ids: string[];
    listed: SQL | undefined;
    userWalletId: string | null;
    ownBalance: OwnBalance;
    periodId: string;
    summaries: { amount: number; createdAt: Date }[];
  }): Promise<Map<string, number>> {
    if (ids.length === 0) {
      return new Map();
    }
    const paid = userWalletId
      ? sql`${creditTransactions.walletId} = ${userWalletId}`
      : sql`false`;
    const month = sql`to_char(${creditTransactions.createdAt}, 'YYYY-MM')`;
    const newestFirst = sql`order by ${creditTransactions.createdAt} desc, ${creditTransactions.id} desc rows between unbounded preceding and 1 preceding`;
    const ledger = db
      .select({
        id: creditTransactions.id,
        createdAt: creditTransactions.createdAt,
        month: sql<string>`${month}`.as("ledger_month"),
        newer:
          sql<number>`coalesce(sum(${creditTransactions.amount}) over (${newestFirst}), 0)::float8`.as(
            "newer",
          ),
        newerPaid:
          sql<number>`coalesce(sum(${creditTransactions.amount}) filter (where ${paid}) over (${newestFirst}), 0)::float8`.as(
            "newer_paid",
          ),
        monthFree:
          sql<number>`coalesce(sum(${creditTransactions.amount}) filter (where not ${paid}) over (partition by ${month} order by ${creditTransactions.createdAt}, ${creditTransactions.id} rows unbounded preceding), 0)::float8`.as(
            "month_free",
          ),
      })
      .from(creditTransactions)
      .where(listed)
      .as("ledger");
    const rows = await db.select().from(ledger).where(inArray(ledger.id, ids));
    return new Map(
      rows.map((row) => {
        const after =
          row.month === periodId
            ? ownBalance.total -
              row.newer -
              summaries
                .filter(({ createdAt }) => createdAt >= row.createdAt)
                .reduce((sum, { amount }) => sum + amount, 0)
            : ownBalance.total -
              ownBalance.free -
              row.newerPaid +
              Math.max(0, row.monthFree);
        return [row.id, roundHoldCredits(Math.max(0, after))];
      }),
    );
  }

  /**
   * The rows a reader sees: neighbouring charges for the same thing (model,
   * feature, surface, charged or not) at most five minutes apart stand as one.
   * Built before paging, so a run is never cut by a page and the count is the
   * number of rows. A summary row stands on its own and ends a run.
   */
  private static async ledgerRows({
    visible,
    summaries,
    groupOf,
    limit,
    offset,
  }: {
    visible: SQL | undefined;
    summaries: { id: string; createdAt: Date; amount: number }[];
    groupOf: string | undefined;
    limit: number;
    offset: number;
  }): Promise<{ rows: LedgerRowGroup[]; count: number }> {
    const summaryRows = summaries.map(
      (summary, index) => sql`
        union all select
          null::uuid,
          ${summary.id}::text,
          -- Newer than the entries of its own millisecond, as it is placed
          (${summary.createdAt.toISOString()}::timestamptz at time zone 'UTC') + interval '999 microseconds',
          ${summary.amount}::numeric,
          ${summaries.length - index}::int,
          false,
          null::text`,
    );
    const numbered = sql`
      with entries as (
        select
          ${creditTransactions.id} as id,
          null::text as summary_id,
          ${creditTransactions.createdAt} as at,
          ${creditTransactions.amount} as amount,
          0 as rank,
          ${creditTransactions.type} = ${CreditTransactionType.USAGE}
            and coalesce(${creditTransactions.modelId}, ${creditTransactions.feature}) is not null as usage,
          (
            ${creditTransactions.modelId},
            ${creditTransactions.feature},
            ${creditTransactions.metadata}->>'channel',
            coalesce(${creditTransactions.metadata}->>'waived', 'false') <> 'false',
            ${creditTransactions.amount} = 0
          )::text as same
        from ${creditTransactions}
        where ${visible}
        ${sql.join(summaryRows, sql` `)}
      ),
      marked as (
        select *,
          case when usage and lag(usage) over newest
            and same = lag(same) over newest
            and lag(at) over newest - at <= ${LEDGER_ROW_GAP}::interval
          then 0 else 1 end as starts,
          row_number() over newest as place
        from entries
        window newest as (order by at desc, rank desc, id desc)
      ),
      numbered as (
        select *, sum(starts) over (order by place) as run from marked
      )`;
    const result = await db.execute<{
      entry_id: string | null;
      summary_id: string | null;
      oldest_id: string | null;
      entries: number;
      amount: number;
      total: number;
    }>(
      groupOf
        ? sql`${numbered}
          select id as entry_id, null::text as summary_id, null::uuid as oldest_id,
            1 as entries, amount::float8 as amount, (count(*) over ())::int as total
          from numbered
          where run = (select run from numbered where id = ${groupOf}::uuid)
          order by place limit ${limit} offset ${offset}`
        : sql`${numbered}
          select (array_agg(id order by place))[1] as entry_id,
            max(summary_id) as summary_id,
            (array_agg(id order by place desc))[1] as oldest_id,
            count(*)::int as entries, sum(amount)::float8 as amount,
            (select coalesce(max(run), 0)::int from numbered) as total
          from numbered group by run order by run limit ${limit} offset ${offset}`,
    );
    return {
      rows: result.rows.map((row) => ({
        entryId: row.entry_id,
        summaryId: row.summary_id,
        oldestId: row.oldest_id,
        entries: row.entries,
        amount: roundHoldCredits(row.amount),
      })),
      count: result.rows[0]?.total ?? 0,
    };
  }

  /**
   * One page of pool history: own wallets itemized, every pool grant, and this
   * month's spending on the pool's other wallets as one summary row.
   */
  private static async buildPoolHistory({
    pool,
    ownWalletIds,
    ownLeadIds,
    othersLabel,
    summaryBalance,
    cap,
    limit,
    offset,
    t,
    locale,
    filter,
    adminView,
    ownBalance = null,
    archived = false,
  }: {
    pool: CreditPool;
    archived?: boolean;
    /** Wallets whose rows are this viewer's own (paid wallet, this device) */
    ownWalletIds: string[];
    /** Devices whose spending is this viewer's own (usage metadata.actorLeadId) */
    ownLeadIds: string[];
    othersLabel: string;
    /** Paid credits this viewer can spend (0 for a logged-out device) */
    summaryBalance: number;
    /** The pool's cap this month; null skips the shared-limit row (admin reads) */
    cap: number | null;
    limit: number;
    offset: number;
    t: CreditsT;
    /** Viewer locale: feature ids are translated into it. */
    locale: CountryLanguage;
    /** History filters: when any is set, synthetic summary rows are left out */
    filter?: LedgerFilter;
    /** Admin ledger read: rows carry who issued an admin grant */
    adminView: boolean;
    /**
     * The viewer's own spendable balance. "Balance after" then counts back
     * from it, so the newest row ends at the balance the account shows.
     */
    ownBalance?: OwnBalance | null;
  }): Promise<{
    transactions: CreditTransactionOutput[];
    totalCount: number;
    totals: { spent: number; granted: number; gone?: number };
  }> {
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const poolLeadWalletIds = pool.leadWallets.map((w) => w.id);
    const poolWalletIds = [
      ...(pool.userWallet ? [pool.userWallet.id] : []),
      ...poolLeadWalletIds,
    ];
    const isFiltered = Boolean(
      filter?.type ||
      filter?.from ||
      filter?.to ||
      filter?.packId ||
      filter?.direction ||
      filter?.usageKind ||
      filter?.source,
    );

    // Free credits are drawn from whichever pool wallet holds them, so a usage
    // row belongs to the device that spent it (actorLeadId), not its wallet.
    const actor = sql`(${creditTransactions.metadata}->>'actorLeadId')`;
    const byOwnDevice =
      ownLeadIds.length > 0
        ? sql`COALESCE(${actor} IN (${sql.join(
            ownLeadIds.map((id) => sql`${id}`),
            sql`, `,
          )}), false)`
        : sql`false`;
    const ownRow = or(
      and(
        inArray(creditTransactions.walletId, ownWalletIds),
        or(sql`${actor} IS NULL`, byOwnDevice),
      ),
      and(inArray(creditTransactions.walletId, poolWalletIds), byOwnDevice),
      // Guest spend before signup belongs to the account itself
      and(
        inArray(creditTransactions.walletId, poolWalletIds),
        sql`(${creditTransactions.metadata}->>'signupCarryover') = 'true'`,
      ),
    );

    // The running balance needs the summary rows even where a filter hides them.
    const withSummaries = !isFiltered || ownBalance !== null;

    // This month's free-credit usage across the pool, split own / other devices
    const periodUsage =
      withSummaries && poolLeadWalletIds.length > 0
        ? await db
            .select({
              amount: creditTransactions.amount,
              createdAt: creditTransactions.createdAt,
              metadata: creditTransactions.metadata,
              isOwn: sql<boolean>`COALESCE(${ownRow ?? sql`false`}, false)`,
            })
            .from(creditTransactions)
            .where(
              and(
                inArray(creditTransactions.walletId, poolLeadWalletIds),
                eq(creditTransactions.freePeriodId, periodId),
                eq(creditTransactions.type, CreditTransactionType.USAGE),
              ),
            )
        : [];
    const otherUsage = periodUsage.filter((r) => !r.isOwn);
    const freeSpentThisPeriod = periodUsage.reduce(
      (sum, r) =>
        sum +
        ("freeCreditsUsed" in r.metadata
          ? (r.metadata.freeCreditsUsed ?? 0)
          : 0),
      0,
    );

    // Every device's first-visit grant is logged, but linked devices share ONE
    // monthly cap: what was granted above it this month is not spendable.
    let overCap = 0;
    let lastGrantAt: Date | null = null;
    if (withSummaries && cap !== null && poolLeadWalletIds.length > 0) {
      const grants = await db
        .select({
          amount: creditTransactions.amount,
          metadata: creditTransactions.metadata,
          createdAt: creditTransactions.createdAt,
        })
        .from(creditTransactions)
        .where(
          and(
            inArray(creditTransactions.walletId, poolLeadWalletIds),
            eq(creditTransactions.freePeriodId, periodId),
            eq(creditTransactions.type, CreditTransactionType.FREE_GRANT),
          ),
        );
      let granted = 0;
      for (const g of grants) {
        if ("reason" in g.metadata && g.metadata.reason !== "admin_grant") {
          granted += g.amount;
          if (lastGrantAt === null || g.createdAt > lastGrantAt) {
            lastGrantAt = g.createdAt;
          }
        }
      }
      // A signup wave is pooled quietly, without a row about shared limits.
      overCap = isSignupWavePool(pool.relatedFreePool?.anchor)
        ? 0
        : Math.max(0, granted - cap);
    }
    const otherSpending =
      Math.round(
        otherUsage.reduce((sum, r) => sum + Math.abs(r.amount), 0) * 1_000_000,
      ) / 1_000_000;
    const lastOtherUse = otherUsage.reduce<Date | null>(
      (latest, r) =>
        latest === null || r.createdAt > latest ? r.createdAt : latest,
      null,
    );

    const listed = or(
      archived ? inArray(creditTransactions.walletId, ownWalletIds) : ownRow,
      poolLeadWalletIds.length > 0
        ? and(
            inArray(creditTransactions.walletId, poolLeadWalletIds),
            eq(creditTransactions.type, CreditTransactionType.FREE_GRANT),
          )
        : undefined,
    );
    const filterZone = normalizeTimeZone(filter?.timeZone);
    const visible = and(
      listed,
      filter?.type ? eq(creditTransactions.type, filter.type) : undefined,
      filter?.packId ? eq(creditTransactions.packId, filter.packId) : undefined,
      filter?.from
        ? gte(
            creditTransactions.createdAt,
            startOfDayInTimeZone(filter.from, filterZone),
          )
        : undefined,
      filter?.to
        ? lt(
            creditTransactions.createdAt,
            startOfDayInTimeZone(nextDay(filter.to), filterZone),
          )
        : undefined,
      directionCondition(filter?.direction),
      usageKindCondition(filter?.usageKind),
      sourceCondition(filter?.source),
    );

    // Summary rows stand among the others at their own date.
    const balanceNow =
      ownBalance?.total ??
      summaryBalance +
        (cap === null
          ? 0
          : computeFreeAvailable({
              allowance: cap,
              spentThisPeriod: freeSpentThisPeriod,
              remainingInWallets: pool.leadWallets.reduce(
                (sum, w) => sum + w.freeCreditsRemaining,
                0,
              ),
            }));
    const summaries = [
      ...(otherSpending > 0
        ? [
            {
              id: "other-devices-summary",
              amount: -otherSpending,
              type: othersLabel,
              createdAt: lastOtherUse ?? now,
            },
          ]
        : []),
      ...(overCap > 0
        ? [
            {
              id: "shared-limit-adjustment",
              amount: -overCap,
              type: t("historyLabels.sharedLimit"),
              createdAt: lastGrantAt ?? now,
            },
          ]
        : []),
    ].toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    let summaryTotal = 0;
    const summariesById = new Map<string, CreditTransactionOutput>();
    const placedSummaries: (CreditTransactionOutput & { position: number })[] =
      [];
    for (const [index, summary] of summaries.entries()) {
      const [newer] = await db
        .select({
          count: sql<number>`count(*)::int`,
          amount: sql<number>`coalesce(sum(${creditTransactions.amount}), 0)::float8`,
        })
        .from(creditTransactions)
        .where(
          and(
            listed,
            sql`date_trunc('milliseconds', ${creditTransactions.createdAt}) > ${summary.createdAt.toISOString()}::timestamptz at time zone 'UTC'`,
          ),
        );
      const shown: CreditTransactionOutput = {
        ...summary,
        messageId: null,
        balanceAfter: ownBalance
          ? roundHoldCredits(balanceNow - (newer?.amount ?? 0) - summaryTotal)
          : balanceNow,
      };
      summariesById.set(shown.id, shown);
      placedSummaries.push({
        ...shown,
        position: (newer?.count ?? 0) + index,
      });
      summaryTotal += summary.amount;
    }
    const shownSummaries = isFiltered ? [] : placedSummaries;
    const pageSummaries = shownSummaries.filter(
      ({ position }) => position >= offset && position < offset + limit,
    );
    const adjustedOffset =
      offset -
      shownSummaries.filter(({ position }) => position < offset).length;
    const adjustedLimit = limit - pageSummaries.length;

    const rows =
      filter?.grouped || filter?.groupOf
        ? await CreditRepository.ledgerRows({
            visible,
            summaries: shownSummaries,
            groupOf: filter.groupOf,
            limit,
            offset,
          })
        : null;
    const rowEntryIds = rows?.rows.flatMap(({ entryId }) => entryId ?? []);

    const transactions = await db
      .select({
        transaction: creditTransactions,
        packSource: creditPacks.source,
        packKey: sql<string | null>`${creditPacks.metadata}->>'sessionId'`,
        grantActorUserId: creditGrantAudit.actorUserId,
        grantSurface: creditGrantAudit.surface,
        grantRemoteInstanceId: creditGrantAudit.remoteInstanceId,
        grantActorEmail: sql<string | null>`(
          select ${users.email} from ${users}
          where ${users.id} = ${creditGrantAudit.actorUserId}
          limit 1
        )`,
        // Processor payment behind an entry: its claim, or the pack's key
        paymentId: sql<string | null>`coalesce((
          select ${creditPaymentGrants.paymentTransactionId} from ${creditPaymentGrants}
          where ${creditPaymentGrants.transactionId} = ${creditTransactions.id}
          limit 1
        ), (
          select ${paymentTransactions.id} from ${paymentTransactions}
          where ${creditPacks.metadata}->>'sessionId' is not null
            and (${paymentTransactions.providerSessionId} = ${creditPacks.metadata}->>'sessionId'
              or ${paymentTransactions.providerInvoiceId} = ${creditPacks.metadata}->>'sessionId')
          limit 1
        ))`,
      })
      .from(creditTransactions)
      .leftJoin(creditPacks, eq(creditPacks.id, creditTransactions.packId))
      .leftJoin(
        creditGrantAudit,
        eq(creditGrantAudit.transactionId, creditTransactions.id),
      )
      .where(
        rowEntryIds ? inArray(creditTransactions.id, rowEntryIds) : visible,
      )
      .orderBy(desc(creditTransactions.createdAt), desc(creditTransactions.id))
      .limit(rowEntryIds ? rowEntryIds.length : adjustedLimit)
      .offset(rowEntryIds ? 0 : adjustedOffset);

    const [{ count, spent, granted, gone }] = await db
      .select({
        gone: sql<
          string | number
        >`coalesce(sum(-${creditTransactions.amount}) filter (where ${creditTransactions.amount} < 0 and ${creditTransactions.type} <> ${CreditTransactionType.USAGE}), 0)`,
        count: sql<string | number>`count(*)`,
        spent: sql<
          string | number
        >`coalesce(sum(-${creditTransactions.amount}) filter (where ${creditTransactions.amount} < 0), 0)`,
        granted: sql<
          string | number
        >`coalesce(sum(${creditTransactions.amount}) filter (where ${creditTransactions.amount} > 0), 0)`,
      })
      .from(creditTransactions)
      .where(visible);

    const runningBalances = ownBalance
      ? await CreditRepository.runningBalances({
          ids: transactions.map(({ transaction }) => transaction.id),
          listed,
          userWalletId: pool.userWallet?.id ?? null,
          ownBalance,
          periodId,
          summaries: placedSummaries,
        })
      : null;

    const paidFor = pool.userWallet?.userId
      ? await readPaidFor(
          pool.userWallet.userId,
          transactions.map(({ transaction, packKey }) => ({
            id: transaction.id,
            type: transaction.type,
            createdAt: transaction.createdAt,
            metadata: transaction.metadata,
            packKey,
          })),
        )
      : null;

    const featureLabels = await creditFeatureLabels(
      transactions.flatMap(({ transaction }) =>
        transaction.feature ? [transaction.feature] : [],
      ),
      locale,
    );
    const result: CreditTransactionOutput[] = transactions.map(
      ({
        transaction,
        packSource,
        paymentId,
        grantActorUserId,
        grantSurface,
        grantRemoteInstanceId,
        grantActorEmail,
      }) => {
        const isBonusGrant =
          transaction.type === CreditTransactionType.PURCHASE &&
          (packSource === "bonus" ||
            packSource === "admin_grant" ||
            "bonusGrant" in transaction.metadata);
        const grantLabel = isBonusGrant
          ? t("history.get.bonusGrant")
          : transaction.type === CreditTransactionType.FREE_GRANT
            ? CreditRepository.freeGrantLabel(
                transaction.metadata,
                t,
                pool.userWallet !== null,
              )
            : "signupCarryover" in transaction.metadata &&
                transaction.metadata.signupCarryover
              ? t("historyLabels.signupCarryover")
              : null;
        const feature = transaction.feature
          ? (featureLabels[transaction.feature] ?? transaction.feature)
          : null;
        const featureLabel = CreditRepository.getFetaureLabel(
          transaction.modelId,
          feature,
        );
        const attribution =
          transaction.type === CreditTransactionType.USAGE
            ? readCreditUsageAttribution(transaction.metadata)
            : undefined;
        const notCharged =
          "waived" in transaction.metadata && transaction.metadata.waived
            ? t("historyLabels.notCharged")
            : null;
        const withNote = (text: string | null): string | null =>
          notCharged ? [text, notCharged].filter(Boolean).join(" · ") : text;
        const type =
          grantLabel ??
          (featureLabel
            ? `${t(transaction.type)} (${featureLabel})`
            : t(transaction.type));
        return {
          id: transaction.id,
          amount: transaction.amount,
          balanceAfter:
            runningBalances?.get(transaction.id) ?? transaction.balanceAfter,
          type: withNote(type) ?? type,
          label: grantLabel ?? t(transaction.type),
          detail: withNote(
            CreditRepository.detailLabel(
              transaction.modelId,
              feature,
              adminView && ownBalance === null,
            ),
          ),
          typeKey: transaction.type,
          channel: attribution?.channel,
          usageAttribution: adminView ? attribution : undefined,
          paymentId,
          paidFor: isBonusGrant ? null : (paidFor?.get(transaction.id) ?? null),
          modelId: transaction.modelId,
          messageId: transaction.messageId,
          createdAt: transaction.createdAt,
          // Admin reads only
          grantedBy:
            adminView && grantSurface !== null
              ? {
                  actorUserId: grantActorUserId,
                  actorEmail: grantActorEmail,
                  surface: grantSurface,
                  remoteInstanceId: grantRemoteInstanceId,
                }
              : null,
        };
      },
    );

    const totals = {
      spent: Number(spent),
      granted: Number(granted),
      ...(Number(gone) > 0 ? { gone: Number(gone) } : {}),
    };
    if (rows) {
      const entries = new Map(result.map((entry) => [entry.id, entry]));
      return {
        transactions: rows.rows.flatMap((row) => {
          const summary = row.summaryId
            ? summariesById.get(row.summaryId)
            : undefined;
          if (summary) {
            return summary;
          }
          const newest = row.entryId ? entries.get(row.entryId) : undefined;
          if (!newest) {
            return [];
          }
          return row.entries > 1 && row.oldestId
            ? {
                ...newest,
                amount: row.amount,
                group: { count: row.entries, oldestId: row.oldestId },
              }
            : newest;
        }),
        totalCount: rows.count,
        totals,
      };
    }

    for (const { position, ...summary } of pageSummaries) {
      result.splice(position - offset, 0, summary);
    }

    return {
      transactions: result,
      totalCount: Number(count) + shownSummaries.length,
      totals,
    };
  }

  /**
   * Ledger detail: feature and model when both are recorded. A model without a
   * name (an embedding or search route) shows its id to admins only.
   */
  private static detailLabel(
    modelId: UsageAttribution["modelId"] | null,
    featureName: string | null,
    adminView: boolean,
  ): string | null {
    const knownName = modelId
      ? (findModelName(modelId) ??
        // Beside a feature name the text index behind it says nothing more.
        (featureName
          ? undefined
          : V1_EMBEDDING_MODELS.find(({ id }) => id === modelId)?.name))
      : undefined;
    const modelName = knownName ?? (featureName && !adminView ? null : modelId);
    if (featureName && modelName) {
      return `${featureName} · ${modelName}`;
    }
    return modelName ?? featureName;
  }

  private static getFetaureLabel(
    modelId: UsageAttribution["modelId"] | null,
    featureName: string | null,
  ): string | null {
    return modelId
      ? (chatModelOptionsIndex[modelId]?.name ?? featureName)
      : featureName;
  }

  /** Last 10 ledger entries platform-wide, with who they belong to. */
  private static async recentLedgerActivity(
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<
    Array<{
      id: string;
      createdAt: Date;
      amount: number;
      label: string;
      detail: string | null;
      email: string | null;
      userId: string | null;
      leadId: string | null;
      deletedUserRef: string | null;
      channel?: typeof CreditUsageChannelValue;
    }>
  > {
    const linkedUser = sql<string | null>`(
      select ${userLeadLinks.userId} from ${userLeadLinks}
      where ${userLeadLinks.leadId} = ${creditWallets.leadId} limit 1
    )`;
    const rows = await db
      .select({
        id: creditTransactions.id,
        createdAt: creditTransactions.createdAt,
        amount: creditTransactions.amount,
        type: creditTransactions.type,
        modelId: creditTransactions.modelId,
        feature: creditTransactions.feature,
        metadata: creditTransactions.metadata,
        deletedUserRef: creditWallets.deletedUserRef,
        userId: sql<
          string | null
        >`coalesce(${creditWallets.userId}, ${linkedUser})`,
        leadId: creditWallets.leadId,
        email: sql<string | null>`(
          select ${users.email} from ${users}
          where ${users.id} = coalesce(${creditWallets.userId}, ${linkedUser})
        )`,
      })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditWallets.id, creditTransactions.walletId),
      )
      // Guest first-visit grants are noise here: hidden
      .where(
        sql`not (${creditTransactions.type} = ${CreditTransactionType.FREE_GRANT} and coalesce(${creditWallets.userId}, ${linkedUser}) is null)`,
      )
      .orderBy(desc(creditTransactions.createdAt), desc(creditTransactions.id))
      .limit(10);
    const featureLabels = await creditFeatureLabels(
      rows.flatMap((row) => (row.feature ? [row.feature] : [])),
      locale,
    );
    return rows.map((row) => ({
      id: row.id,
      createdAt: row.createdAt,
      amount: row.amount,
      label: t(row.type),
      detail: CreditRepository.detailLabel(
        row.modelId,
        row.feature ? (featureLabels[row.feature] ?? row.feature) : null,
        true,
      ),
      email: row.email,
      userId: row.userId,
      leadId: row.leadId,
      deletedUserRef: row.deletedUserRef,
      channel:
        row.type === CreditTransactionType.USAGE
          ? readCreditUsageAttribution(row.metadata).channel
          : undefined,
    }));
  }

  /**
   * Admin view: what the pool holds now. Paid = account wallet balance; free =
   * free credits left on the account wallet and every linked device wallet
   * (or on the one lead wallet when no account is targeted).
   */
  static async adminPoolBalance(
    userId: string | undefined,
    leadId: string | undefined,
  ): Promise<{ paid: number; free: number }> {
    const where = userId
      ? or(
          eq(creditWallets.userId, userId),
          inArray(
            creditWallets.leadId,
            db
              .select({ id: userLeadLinks.leadId })
              .from(userLeadLinks)
              .where(eq(userLeadLinks.userId, userId)),
          ),
        )
      : leadId
        ? eq(creditWallets.leadId, leadId)
        : sql`false`;
    const [row] = await db
      .select({
        paid: sql<string | number>`coalesce(sum(${creditWallets.balance}), 0)`,
        free: sql<
          string | number
        >`coalesce(sum(${creditWallets.freeCreditsRemaining}), 0)`,
      })
      .from(creditWallets)
      .where(where);
    return { paid: Number(row?.paid ?? 0), free: Number(row?.free ?? 0) };
  }

  /**
   * Admin ledger lookup: an exact account email, a user ID or a lead ID.
   * Returns null when nothing matches (the caller reports "not found").
   */
  private static async resolveLedgerTarget(
    target: string,
    logger: EndpointLogger,
  ): Promise<{ userId: string | null; leadId: string | null } | null> {
    try {
      const value = target.trim();
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          value,
        );
      if (!isUuid) {
        const [account] = await db
          .select({ id: users.id })
          .from(users)
          .where(sql`lower(${users.email}) = lower(${value})`)
          .limit(1);
        return account ? { userId: account.id, leadId: null } : null;
      }
      const [account] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, value))
        .limit(1);
      if (account) {
        return { userId: account.id, leadId: null };
      }
      const [lead] = await db
        .select({ id: leads.id })
        .from(leads)
        .where(eq(leads.id, value))
        .limit(1);
      return lead ? { userId: null, leadId: lead.id } : null;
    } catch (error) {
      logger.error("Failed to resolve ledger target", parseError(error));
      return null;
    }
  }

  /**
   * Get transaction history (unified method for route handler)
   * Handles both authenticated users and public users
   */
  static async getTransactionHistory(
    data: CreditsHistoryGetRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditsHistoryGetResponseOutput>> {
    const { page, limit } = data.paginationInfo;
    const offset = (page - 1) * limit;
    const hasAdminRole =
      !user.isPublic && (user.roles?.includes(UserRole.ADMIN) ?? false);

    if (
      hasAdminRole &&
      (data.target || data.targetUserId) &&
      !data.targetLeadId
    ) {
      const lookup = data.targetUserId ?? data.target ?? "";
      const archivedRef = deletedAccountReferencePattern.test(lookup)
        ? lookup.toLowerCase()
        : /^[0-9a-f-]{36}$/i.test(lookup)
          ? deletedAccountReference(lookup)
          : undefined;
      if (archivedRef) {
        const [wallets, archivedBilling] = await Promise.all([
          db
            .select({ id: creditWallets.id, balance: creditWallets.balance })
            .from(creditWallets)
            .where(eq(creditWallets.deletedUserRef, archivedRef)),
          readArchivedBilling(archivedRef),
        ]);
        if (
          wallets.length ||
          archivedBilling.payments.length ||
          archivedBilling.refunds.length ||
          archivedBilling.subscriptions.length
        ) {
          const history = await CreditRepository.buildPoolHistory({
            pool: {
              userWallet: null,
              leadWallets: [],
              poolId: archivedRef,
              poolType: "USER_POOL",
            },
            ownWalletIds: wallets.map(({ id }) => id),
            ownLeadIds: [],
            othersLabel: "",
            summaryBalance: 0,
            cap: null,
            limit,
            offset,
            t,
            locale,
            filter: {
              direction: data.direction,
              usageKind: data.usageKind,
              source: data.source,
              from: data.from,
              to: data.to,
              timeZone: data.timeZone,
              type: data.typeFilter,
              packId: data.packId,
            },
            adminView: true,
            archived: true,
          });
          return success({
            resolvedTarget: {
              userId: null,
              leadId: null,
              email: null,
              deletedUserRef: archivedRef,
            },
            archivedBilling,
            currentBalance: {
              paid: wallets.reduce(
                (total, wallet) => total + wallet.balance,
                0,
              ),
              free: 0,
            },
            totals: history.totals,
            transactions: history.transactions,
            paginationInfo: {
              totalCount: history.totalCount,
              pageCount: Math.ceil(history.totalCount / limit),
            },
          });
        }
      }
    }

    // Admin lookup by email, user ID or lead ID resolves to a target first
    if (
      hasAdminRole &&
      data.target &&
      !data.targetUserId &&
      !data.targetLeadId
    ) {
      const resolved = await CreditRepository.resolveLedgerTarget(
        data.target,
        logger,
      );
      if (!resolved) {
        return fail({
          message: t("history.get.targetNotFound", { target: data.target }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return CreditRepository.getTransactionHistory(
        {
          ...data,
          target: undefined,
          targetUserId: resolved.userId ?? undefined,
          targetLeadId: resolved.userId
            ? undefined
            : (resolved.leadId ?? undefined),
        },
        user,
        logger,
        t,
        locale,
      );
    }

    // Admin without a target: platform-wide recent entries to pick from
    if (
      hasAdminRole &&
      !data.target &&
      !data.targetUserId &&
      !data.targetLeadId
    ) {
      return success({
        transactions: [],
        paginationInfo: { totalCount: 0, pageCount: 0 },
        recent: await CreditRepository.recentLedgerActivity(t, locale),
      });
    }

    // Only admins may use targetUserId / targetLeadId to view another entity's history
    const isAdmin =
      hasAdminRole && Boolean(data.targetLeadId ?? data.targetUserId);
    // When admin views a specific user, use the target lead if provided,
    // otherwise undefined means show all leads in the user's pool
    const effectiveLeadId = isAdmin ? data.targetLeadId : user.leadId;
    // Someone else's ledger keeps the raw figures, entry by entry.
    const isOwn = isAdmin
      ? !user.isPublic && data.targetUserId === user.id && !data.targetLeadId
      : true;
    const ledgerFilter: LedgerFilter = {
      grouped: isOwn && data.grouped,
      groupOf: isOwn ? data.groupOf : undefined,
      direction: data.direction,
      usageKind: data.usageKind,
      source: data.source,
      from: data.from,
      to: data.to,
      timeZone: data.timeZone,
      type: data.typeFilter,
      packId: isAdmin ? data.packId : undefined,
    };
    const effectiveUserId =
      (isAdmin ? data.targetUserId : user.id) || undefined;

    const ownRead = isOwn
      ? await CreditRepository.getBalance(user, logger, t, locale)
      : null;
    const ownBalance = ownRead?.success ? ownRead.data : null;

    const result =
      effectiveUserId !== undefined
        ? await CreditRepository.getTransactions(
            effectiveUserId,
            effectiveLeadId,
            limit,
            offset,
            logger,
            t,
            locale,
            isAdmin,
            ledgerFilter,
            ownBalance,
          )
        : effectiveLeadId !== undefined
          ? await CreditRepository.getTransactionsByLeadId(
              effectiveLeadId,
              limit,
              offset,
              logger,
              t,
              locale,
              isAdmin,
              ledgerFilter,
              ownBalance,
            )
          : fail({
              message: t("errors.invalidIdentifier"),
              errorType: ErrorResponseTypes.BAD_REQUEST,
            });

    if (!result.success) {
      return result;
    }

    const totalPages = Math.ceil(result.data.totalCount / limit);
    const resolvedTarget = isAdmin
      ? {
          userId: data.targetUserId ?? null,
          leadId: data.targetLeadId ?? null,
          email: data.targetUserId
            ? ((
                await db
                  .select({ email: users.email })
                  .from(users)
                  .where(eq(users.id, data.targetUserId))
                  .limit(1)
              )[0]?.email ?? null)
            : null,
          isPartner: data.targetUserId
            ? (
                await db
                  .select({ id: referralCodes.id })
                  .from(referralCodes)
                  .where(eq(referralCodes.ownerUserId, data.targetUserId))
                  .limit(1)
              ).length > 0
            : false,
        }
      : null;

    const currentBalance = isAdmin
      ? await CreditRepository.adminPoolBalance(
          data.targetUserId,
          data.targetLeadId,
        )
      : null;

    return {
      success: true,
      data: {
        resolvedTarget,
        currentBalance,
        totals: result.data.totals,
        transactions: result.data.transactions,
        paginationInfo: {
          totalCount: result.data.totalCount,
          pageCount: totalPages,
        },
      },
      message: result.message,
    };
  }

  /**
   * Transaction history for a logged-out device.
   * A guest pool: this device's own transactions, every grant, and spending
   * elsewhere as "Used on another device". A pool that belongs to an account
   * (the device was linked to it): the grants and one "Used by the linked
   * account" total. The lead id is not a login, so what the account used, and
   * when, is only listed after signing in; its paid transactions never are.
   */
  private static async getTransactionsByLeadId(
    leadId: string | undefined,
    limit: number,
    offset: number,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    readOnly: boolean,
    filter?: LedgerFilter,
    ownBalance?: OwnBalance | null,
  ): Promise<
    ResponseType<{
      transactions: CreditTransactionOutput[];
      totalCount: number;
      totals: { spent: number; granted: number; gone?: number };
    }>
  > {
    try {
      if (!leadId) {
        return fail({
          message: t("errors.invalidIdentifier"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      // Same pool as balance and deductions (may be the owning account's pool)
      const poolResult = await CreditRepository.getLeadPool(
        leadId,
        logger,
        t,
        locale,
        readOnly,
      );
      if (!poolResult.success) {
        return poolResult;
      }
      const cap = readOnly
        ? null
        : await CreditRepository.ensurePoolGrantVisible(
            poolResult.data,
            logger,
            locale,
          );
      const pool = readOnly
        ? poolResult.data
        : await CreditRepository.refetchPoolWallets(poolResult.data);

      const currentWallet = pool.leadWallets.find((w) => w.leadId === leadId);
      if (!currentWallet) {
        return success({
          transactions: [],
          totalCount: 0,
          totals: { spent: 0, granted: 0 },
        });
      }

      const summaryOnly = pool.poolType === "USER_POOL" && !readOnly;
      return success(
        await CreditRepository.buildPoolHistory({
          pool,
          ownWalletIds: summaryOnly ? [] : [currentWallet.id],
          ownLeadIds: summaryOnly ? [] : [leadId],
          othersLabel:
            pool.poolType === "USER_POOL"
              ? t("historyLabels.linkedAccount")
              : t("historyLabels.otherDevices"),
          summaryBalance: 0,
          cap,
          limit,
          filter,
          offset,
          t,
          locale,
          adminView: readOnly,
          ownBalance,
        }),
      );
    } catch (error) {
      logger.error("Failed to get transactions", parseError(error), { leadId });
      return fail({
        message: t("errors.getTransactionsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Expire old subscription credits (cron job)
   * Creates EXPIRY transaction before deleting packs
   * Each pack expiration is wrapped in a transaction for atomicity
   */
  static async expireCredits(
    logger: EndpointLogger,
    t: CreditsT,
  ): Promise<ResponseType<number>> {
    try {
      const expiredPacks = await db
        .select()
        .from(creditPacks)
        .where(
          and(
            eq(creditPacks.type, CreditPackType.SUBSCRIPTION),
            lt(creditPacks.expiresAt, new Date()),
          ),
        );

      let expiredCount = 0;

      for (const expired of expiredPacks) {
        try {
          const removed = await withTransaction(logger, async (tx) => {
            // Use the same wallet-before-pack order as deductions and refunds.
            const [wallet] = await tx
              .select()
              .from(creditWallets)
              .where(eq(creditWallets.id, expired.walletId))
              .for("no key update")
              .limit(1);
            // The list was read without a lock. Another run, a balance read
            // or a refund may have settled this pack since.
            const [pack] = await tx
              .select()
              .from(creditPacks)
              .where(
                and(
                  eq(creditPacks.id, expired.id),
                  lt(creditPacks.expiresAt, new Date()),
                ),
              )
              .for("update")
              .limit(1);
            if (!pack) {
              return false;
            }
            if (pack.remaining > 0) {
              if (wallet) {
                // Atomic balance update with floor
                await tx
                  .update(creditWallets)
                  .set({
                    balance: sql`GREATEST(0, ${creditWallets.balance} - ${pack.remaining})`,
                    updatedAt: new Date(),
                  })
                  .where(eq(creditWallets.id, wallet.id));

                // Re-read for accurate balanceAfter
                const [updated] = await tx
                  .select({ balance: creditWallets.balance })
                  .from(creditWallets)
                  .where(eq(creditWallets.id, wallet.id));

                // Create EXPIRY transaction (preserves history)
                await tx.insert(creditTransactions).values({
                  walletId: wallet.id,
                  amount: -pack.remaining,
                  balanceAfter: updated?.balance ?? 0,
                  type: CreditTransactionType.EXPIRY,
                  packId: pack.id,
                  freePeriodId: wallet.freePeriodId,
                  metadata: {
                    expiredPackId: pack.id,
                    expiredAmount: pack.remaining,
                    originalAmount: pack.originalAmount,
                    expiredAt: pack.expiresAt?.toISOString() ?? null,
                  },
                });
              }
            }

            // Delete the expired pack
            await tx.delete(creditPacks).where(eq(creditPacks.id, pack.id));
            return true;
          });

          if (removed) {
            expiredCount++;
          }
        } catch (packError) {
          // Log individual pack failure but continue with other packs
          logger.error(
            "Failed to expire individual pack",
            parseError(packError),
            {
              packId: expired.id,
              walletId: expired.walletId,
            },
          );
        }
      }

      logger.info("Expired credits cleanup completed", { expiredCount });
      return success(expiredCount);
    } catch (error) {
      logger.error("Failed to expire credits", parseError(error));
      return fail({
        message: t("errors.expireCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Deduct credits for a feature (high-level wrapper)
   */
  static async deductCreditsForFeature(
    user: JwtPayloadType,
    cost: number,
    feature: string,
    logger: EndpointLogger,
    t: CreditsT,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
    attribution?: UsageAttribution,
    upstreamCost?: UsageUpstreamCost & {
      reason?: typeof MEDIA_PROVIDER_REFUSAL_REASON;
    },
    holdIds?: readonly string[],
    publicCapReservationId?: string | null,
    executionLoad?: UsageExecutionLoad,
  ): Promise<ResponseType<DeductForModelResult>> {
    if (cost <= 0 && !isOwnerMetered(user, executionLoad)) {
      logger.debug("Skipping credit deduction - zero or negative cost", {
        feature,
        cost,
      });
      if (holdIds && holdIds.length > 0) {
        await CreditRepository.releaseCreditHolds(holdIds, logger);
      }
      return success({ charged: 0 });
    }

    try {
      const creditMessageId = crypto.randomUUID();
      let identifier: CreditIdentifier;

      if (user.isPublic && user.leadId) {
        // Public user: only leadId
        identifier = { leadId: user.leadId };
      } else if (user.id) {
        // Authenticated user: userId + leadId (for current lead's free credits)
        identifier = { userId: user.id, leadId: user.leadId };
      } else if (user.leadId) {
        // Fallback: leadId only
        identifier = { leadId: user.leadId };
      } else {
        logger.error("No identifier for credit deduction", { feature, cost });
        return fail({
          message: t("errors.getCreditIdentifierFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      const result = await CreditRepository.deductCredits(
        user,
        identifier,
        cost,
        attribution?.modelId,
        feature,
        creditMessageId,
        logger,
        t,
        locale,
        false,
        upstreamCost,
        attribution?.apiProvider,
        undefined,
        attribution
          ? {
              providerJobId: attribution.providerJobId,
              providerJobIds: attribution.providerJobIds,
            }
          : undefined,
        holdIds,
        undefined,
        publicCapReservationId,
        executionLoad,
      );

      if (!result.success) {
        if (
          result.inferenceAccess ||
          creditPolicyReason(result.errorType.errorKey)
        ) {
          return result;
        }
        // A refusal (4xx) was logged where it was decided: the free-tier gate
        // writes its "[PublicCap] <kind>" row with the pool math, an empty
        // wallet writes "Insufficient credits for tool/endpoint". Logging it
        // again here as an ERROR named every correct refusal a failed
        // deduction (2026-11-27: a 0.01 memoryWrite embedding charge refused
        // by the ip-cap at 130 of 130 credits). Pass the refusal's own
        // message on instead of "Failed to deduct, try again".
        if (result.errorType.errorCode < 500) {
          logger.debug(`Credit deduction refused for ${feature}`, {
            cost,
            errorKey: result.errorType.errorKey,
          });
          return fail({
            message: result.message,
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            cause: result,
          });
        }
        logger.error(`Failed to deduct credits for ${feature}`, {
          ...identifier,
          cost,
          reason: result.message,
          errorKey: result.errorType.errorKey,
          errorCode: result.errorType.errorCode,
          walletKind: user.isPublic ? "lead" : "account",
        });
        return fail({
          message: t("errors.deductionFailed", { cost }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          cause: result,
        });
      }

      logger.debug(`Credits deducted for ${feature}`, {
        ...identifier,
        cost,
        messageId: creditMessageId,
      });

      if (!isOwnerMetered(user, executionLoad)) {
        CreditRepository.emitBalanceUpdate(user, logger, t, locale);
      }
      return success({
        messageId: creditMessageId,
        deducted: result.data.deducted,
        charged: result.data.charged,
      });
    } catch (error) {
      logger.error(`Error deducting credits for ${feature}`, {
        error: error instanceof Error ? error.message : String(error),
        cost,
      });
      return fail({
        message: t("errors.deductionFailed", { cost }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Deduct credits for TTS (graceful - allows partial deduction to 0)
   */
  static async deductCreditsForTTS(
    user: JwtPayloadType,
    cost: number,
    logger: EndpointLogger,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
    t: CreditsT,
    attribution?: UsageAttribution,
    upstreamCost?: UsageUpstreamCost,
    holdId?: string,
    publicCapReservationId?: string | null,
    delivered?: DeliveredCharge,
  ): Promise<ResponseType<DeductForModelResult>> {
    if (cost <= 0 && !isOwnerMetered(user)) {
      logger.debug("Skipping TTS credit deduction - zero cost", { cost });
      return success({ charged: 0 });
    }

    try {
      const startedAt = new Date();
      const creditMessageId = delivered?.id ?? crypto.randomUUID();
      let identifier: CreditIdentifier;

      if (user.isPublic && user.leadId) {
        identifier = { leadId: user.leadId };
      } else if (user.id) {
        identifier = { userId: user.id, leadId: user.leadId };
      } else if (user.leadId) {
        identifier = { leadId: user.leadId };
      } else {
        logger.error("No identifier for TTS credit deduction", { cost });
        return fail({
          message: t("errors.getCreditIdentifierFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const result = await CreditRepository.deductCredits(
        user,
        identifier,
        cost,
        attribution?.modelId,
        CreditFeature.TEXT_TO_SPEECH, // ledger id, translated when shown
        creditMessageId,
        logger,
        t,
        locale,
        true, // allowPartial = true for TTS
        upstreamCost,
        attribution?.apiProvider,
        undefined,
        attribution
          ? {
              providerJobId: attribution.providerJobId,
              providerJobIds: attribution.providerJobIds,
            }
          : undefined,
        holdId ? [holdId] : undefined,
        undefined,
        publicCapReservationId,
        undefined,
        undefined,
        delivered?.attemptedSince,
      );

      if (!result.success) {
        if (delivered && isStorageFailure(result)) {
          CreditRepository.keepDelivered(
            delivered,
            {
              user,
              locale,
              cost,
              modelId: attribution?.modelId,
              feature: CreditFeature.TEXT_TO_SPEECH,
              upstreamCost,
              apiProvider: attribution?.apiProvider,
              providerJob: attribution
                ? {
                    providerJobId: attribution.providerJobId,
                    providerJobIds: attribution.providerJobIds,
                  }
                : undefined,
              publicCapReservationId,
            },
            logger,
            startedAt,
          );
          return result;
        }
        if (
          result.errorType.errorKey ===
            ErrorResponseTypes.PAYMENT_REQUIRED.errorKey ||
          creditPolicyReason(result.errorType.errorKey)
        ) {
          return result;
        }
        logger.warn("TTS credit deduction failed", {
          ...identifier,
          cost,
        });
        return fail({
          message: t("errors.deductionFailed", { cost }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }

      const partialDeduction = result.data?.partial ?? false;
      logger.debug("TTS credits deducted", {
        ...identifier,
        cost,
        messageId: creditMessageId,
        partialDeduction,
      });

      if (!isOwnerMetered(user)) {
        CreditRepository.emitBalanceUpdate(user, logger, t, locale);
      }
      return success({
        messageId: creditMessageId,
        partialDeduction,
        charged: result.data.charged,
      });
    } catch (error) {
      logger.error("Failed to deduct TTS credits", parseError(error), {
        cost,
      });
      return fail({
        message: t("errors.deductionFailed", { cost }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Deduct credits for STT (graceful - allows partial deduction to 0)
   */
  static async deductCreditsForSTT(
    user: JwtPayloadType,
    cost: number,
    logger: EndpointLogger,
    t: CreditsT,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
    attribution?: UsageAttribution,
    upstreamCost?: UsageUpstreamCost,
    holdId?: string,
    publicCapReservationId?: string | null,
  ): Promise<ResponseType<DeductForModelResult>> {
    if (cost <= 0 && !isOwnerMetered(user)) {
      logger.debug("Skipping STT credit deduction - zero cost", { cost });
      return success({ charged: 0 });
    }

    try {
      const creditMessageId = crypto.randomUUID();
      let identifier: CreditIdentifier;

      if (user.isPublic && user.leadId) {
        identifier = { leadId: user.leadId };
      } else if (user.id) {
        identifier = { userId: user.id, leadId: user.leadId };
      } else if (user.leadId) {
        identifier = { leadId: user.leadId };
      } else {
        logger.error("No identifier for STT credit deduction", { cost });
        return fail({
          message: t("errors.getCreditIdentifierFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const result = await CreditRepository.deductCredits(
        user,
        identifier,
        cost,
        attribution?.modelId,
        CreditFeature.SPEECH_TO_TEXT, // ledger id, translated when shown
        creditMessageId,
        logger,
        t,
        locale,
        true, // allowPartial = true for STT
        upstreamCost,
        attribution?.apiProvider,
        undefined,
        attribution
          ? {
              providerJobId: attribution.providerJobId,
              providerJobIds: attribution.providerJobIds,
            }
          : undefined,
        holdId ? [holdId] : undefined,
        undefined,
        publicCapReservationId,
      );

      if (!result.success) {
        if (creditPolicyReason(result.errorType.errorKey)) {
          return result;
        }
        logger.warn("STT credit deduction failed", {
          ...identifier,
          cost,
        });
        return fail({
          message: t("errors.deductionFailed", { cost }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }

      const partialDeduction = result.data?.partial ?? false;
      logger.debug("STT credits deducted", {
        ...identifier,
        cost,
        messageId: creditMessageId,
        partialDeduction,
      });

      if (!isOwnerMetered(user)) {
        CreditRepository.emitBalanceUpdate(user, logger, t, locale);
      }
      return success({
        messageId: creditMessageId,
        partialDeduction,
        charged: result.data.charged,
      });
    } catch (error) {
      logger.error("Failed to deduct STT credits", parseError(error), {
        cost,
      });
      return fail({
        message: t("errors.deductionFailed", { cost }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static keepDelivered(
    delivered: DeliveredCharge,
    charge: KeptCharge,
    logger: EndpointLogger,
    deliveredAt: Date,
  ): void {
    const kept = keepCharge(delivered.id, charge, logger, deliveredAt);
    logger.error(
      "Delivered usage not charged yet: the ledger was unavailable",
      {
        chargeId: delivered.id,
        cost: charge.cost,
        model: charge.modelId ?? null,
        feature: charge.feature ?? null,
        kept,
      },
    );
  }

  /**
   * A kept charge that is too old to book: the reader is not charged, the
   * error names the amount. A first attempt that did commit is no loss.
   */
  static async reportUnbookedCharge(
    delivered: { id: string; deliveredAt: Date },
    charge: KeptCharge,
    logger: EndpointLogger,
  ): Promise<KeptWriteResult> {
    try {
      const at = delivered.deliveredAt.getTime();
      const [landed] = await db
        .select({ id: creditTransactions.id })
        .from(creditTransactions)
        .where(
          and(
            eq(creditTransactions.type, CreditTransactionType.USAGE),
            gte(
              creditTransactions.createdAt,
              new Date(at - KEPT_CHARGE_LOOKBACK_MS),
            ),
            lte(
              creditTransactions.createdAt,
              new Date(at + KEPT_CHARGE_LOOKBACK_MS),
            ),
            eq(creditTransactions.messageId, delivered.id),
          ),
        )
        .limit(1);
      if (landed) {
        return "written";
      }
    } catch (error) {
      logger.warn("Kept charge could not be looked up", {
        chargeId: delivered.id,
        error: parseError(error).message,
      });
      return "unavailable";
    }
    logger.error(
      "Delivered usage never charged: the ledger was away too long",
      {
        chargeId: delivered.id,
        credits: charge.cost,
        model: charge.modelId ?? null,
        feature: charge.feature ?? null,
        upstreamCostUsd: charge.upstreamCost?.upstreamCostUsd ?? null,
        deliveredAt: delivered.deliveredAt.toISOString(),
      },
    );
    return "refused";
  }

  /** Debit a charge kept through a database failure, exactly once. */
  static async settleKeptCharge(
    delivered: DeliveredCharge,
    charge: KeptCharge,
    logger: EndpointLogger,
  ): Promise<KeptWriteResult> {
    const identifier = CreditRepository.identifierForUser(charge.user);
    if (!identifier) {
      logger.error("Kept charge names no wallet owner", {
        chargeId: delivered.id,
        cost: charge.cost,
      });
      return "refused";
    }
    const { t } = ledgerTranslation.scopedT(charge.locale);
    const result = await CreditRepository.deductCredits(
      charge.user,
      identifier,
      charge.cost,
      charge.modelId,
      charge.feature,
      delivered.id,
      logger,
      t,
      charge.locale,
      true,
      charge.upstreamCost,
      charge.apiProvider,
      charge.tokenUsage,
      charge.providerJob,
      charge.holdIds,
      undefined,
      charge.publicCapReservationId,
      charge.executionLoad,
      charge.assistantMessageId,
      delivered.attemptedSince,
      delivered.deliveredAt,
    );
    if (result.success) {
      if (!isOwnerMetered(charge.user, charge.executionLoad)) {
        CreditRepository.emitBalanceUpdate(
          charge.user,
          logger,
          t,
          charge.locale,
        );
      }
      return "written";
    }
    if (isStorageFailure(result)) {
      return "unavailable";
    }
    logger.error("Kept charge refused by the ledger", {
      chargeId: delivered.id,
      cost: charge.cost,
      model: charge.modelId ?? null,
      errorType: result.errorType.errorKey,
    });
    return "refused";
  }

  /**
   * Deduct credits for model usage with partial deduction allowed
   * If full amount cannot be deducted, deducts what's available (to 0) and returns success
   * This is ONLY for model costs at the end of streaming - we eat the cost difference
   */
  static async deductCreditsForModelUsage(
    user: JwtPayloadType,
    cost: number,
    model:
      | ChatModelId
      | ImageVisionModelId
      | VideoVisionModelId
      | AudioVisionModelId,
    logger: EndpointLogger,
    t: CreditsT,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
    /** Real upstream cost behind this charge (OpenRouter), for reconciliation. */
    upstreamCost?: UsageUpstreamCost,
    apiProvider?: UsageAttribution["apiProvider"],
    tokenUsage?: UsageCacheTokens,
    providerJob?: {
      providerJobId?: string;
      providerJobIds?: string[];
    },
    /**
     * Holds of the request(s) this charge settles (reserveModelRequest).
     * Deleted with the debit; released when the charge is skipped or fails.
     */
    holdIds?: readonly string[],
    nativeRun?: NativeWalletRunKey,
    publicCapReservationId?: string | null,
    executionLoad?: UsageExecutionLoad,
    assistantMessageId?: string,
    /**
     * The answer was delivered: a database that cannot take the debit now gets
     * it later (kept-charge.ts). A native run has its own recovery.
     */
    delivered?: DeliveredCharge,
  ): Promise<ResponseType<DeductForModelResult>> {
    if (cost <= 0 && !nativeRun && !isOwnerMetered(user, executionLoad)) {
      logger.debug("Skipping credit deduction - zero or negative cost", {
        model,
        cost,
      });
      await CreditRepository.releaseCreditHolds(holdIds, logger);
      return success({ charged: 0 });
    }

    try {
      const startedAt = new Date();
      const creditMessageId =
        nativeRun?.runId ?? delivered?.id ?? crypto.randomUUID();
      const identifier = CreditRepository.identifierForUser(user);
      if (!identifier) {
        logger.error("No identifier for credit deduction", { model, cost });
        await CreditRepository.releaseCreditHolds(holdIds, logger);
        return fail({
          message: t("errors.getCreditIdentifierFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const nativeScope =
        nativeRun &&
        !user.isPublic &&
        (apiProvider === ApiProvider.NATIVE_AGENT ||
          apiProvider === ApiProvider.CLAUDE_CODE)
          ? { ...nativeRun, actorId: user.id, modelId: model }
          : undefined;
      if (nativeRun && !nativeScope) {
        return fail({
          message: t("errors.invalidIdentifier"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (nativeScope) {
        const prior = await readNativeWalletRun(nativeScope.runId);
        if (prior && !ownsNativeWalletRun(prior, nativeScope)) {
          return fail({
            message: t("errors.invalidIdentifier"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (prior && prior.deducted !== null) {
          const deducted = Number(prior.deducted);
          return success({
            messageId: creditMessageId,
            deducted,
            partialDeduction:
              prior.partial ?? deducted < Number(prior.requested),
            charged: deducted,
            replayed: true,
          });
        }
      }

      // Call internal deduct method with allowPartial=true for model usage
      const result = await CreditRepository.deductCredits(
        user,
        identifier,
        cost,
        model,
        undefined,
        creditMessageId,
        logger,
        t,
        locale,
        true, // Allow partial deduction for model usage
        upstreamCost,
        apiProvider,
        tokenUsage,
        providerJob,
        holdIds,
        nativeScope,
        publicCapReservationId,
        executionLoad,
        assistantMessageId,
        nativeRun ? undefined : delivered?.attemptedSince,
      );

      if (!result.success) {
        // The debit rolled back with its hold deletion: free the holds, the
        // caller fails closed (stops the stream) on a failed model charge.
        await CreditRepository.releaseCreditHolds(holdIds, logger);
        if (
          result.errorType.errorKey === ErrorResponseTypes.NOT_FOUND.errorKey ||
          creditPolicyReason(result.errorType.errorKey)
        ) {
          return result;
        }
        if (isStorageFailure(result)) {
          if (delivered && !nativeRun) {
            CreditRepository.keepDelivered(
              delivered,
              {
                user,
                locale,
                cost,
                modelId: model,
                upstreamCost,
                apiProvider,
                tokenUsage,
                providerJob,
                publicCapReservationId,
                executionLoad,
                assistantMessageId,
              },
              logger,
              startedAt,
            );
          }
          return result;
        }
        // deductCredits has several silent fail paths (invalid amount, missing
        // identifier, pool/wallet lookup failures inside the transaction);
        // without the underlying reason this warning is not diagnosable.
        logger.warn(`Model usage: Credit deduction failed`, {
          ...identifier,
          requestedCost: cost,
          model,
          reason: result.message,
          errorType: result.errorType.errorKey,
          cause: result.cause?.message ?? null,
        });
        return fail({
          message: t("errors.deductionFailed", { cost }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }

      const partialDeduction = result.data?.partial ?? false;
      if (partialDeduction) {
        logger.debug("Model usage: Partial credit deduction", {
          ...identifier,
          requestedCost: cost,
          deducted: result.data.deducted,
          model,
        });
      }

      logger.debug(`Credits deducted for model usage`, {
        ...identifier,
        cost,
        model,
        messageId: creditMessageId,
        partialDeduction,
      });

      if (!result.data.replayed && cost > 0) {
        if (!isOwnerMetered(user, executionLoad)) {
          CreditRepository.emitBalanceUpdate(user, logger, t, locale);
        }
      }
      if (delivered?.attemptedSince) {
        dropKeptWrite("credit-charge", delivered.id, logger);
      }
      return success({
        messageId: creditMessageId,
        partialDeduction,
        deducted: result.data.deducted,
        charged: result.data.charged,
        ...(result.data.replayed ? { replayed: true } : {}),
      });
    } catch (error) {
      logger.error(`Error deducting credits for model`, {
        error: error instanceof Error ? error.message : String(error),
        cost,
        model,
      });
      await CreditRepository.releaseCreditHolds(holdIds, logger);
      return fail({
        message: t("errors.deductionFailed", { cost }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Handle credit pack purchase from webhook
   * CRITICAL: Includes idempotency check to prevent duplicate credit additions
   */
  static async handleCreditPackPurchase(
    session: CreditPackCheckoutSession,
    logger: EndpointLogger,
    t: CreditsT,
  ): Promise<void> {
    try {
      const userId = session.metadata?.userId;
      const totalCredits = parseInt(session.metadata?.totalCredits || "0", 10);

      if (!userId || !totalCredits) {
        logger.error("Invalid credit pack metadata", {
          sessionId: session.id,
          metadata: session.metadata,
        });
        return;
      }

      // IDEMPOTENCY CHECK: Verify this session hasn't been processed already
      const [existingPack] = await db
        .select()
        .from(creditPacks)
        .where(sql`${creditPacks.metadata}->>'sessionId' = ${session.id}`)
        .limit(1);

      if (existingPack) {
        logger.info("Credit pack already processed for session", {
          sessionId: session.id,
          packId: existingPack.id,
          userId,
        });
        return; // Idempotent - already processed
      }

      const result = await CreditRepository.addUserCredits(
        userId,
        totalCredits,
        "permanent",
        logger,
        t,
        undefined, // no expiration for permanent packs
        session.id, // sessionId for idempotency tracking
        undefined,
        undefined,
        creditGrantPayment(session.paid?.amountMinor, session.paid?.currency),
        undefined,
        session.paymentTransactionId,
      );

      if (!result.success) {
        logger.error("Failed to add credits after purchase", {
          sessionId: session.id,
          userId,
          totalCredits,
        });
      } else if (!result.data.granted) {
        // A concurrent path (webhook vs success redirect) granted it first and
        // sent the emails.
        logger.info("Credit pack already granted by a concurrent handler", {
          sessionId: session.id,
          packId: result.data.packId,
          userId,
        });
      } else {
        logger.debug("Credits added after purchase", {
          sessionId: session.id,
          userId,
          totalCredits,
        });

        // Send confirmation emails (user + admin)
        try {
          const { users: usersTable } =
            await import("next-vibe/identity/user/db");
          const [fullUser] = await db
            .select({
              email: usersTable.email,
              privateName: usersTable.privateName,
              locale: usersTable.locale,
            })
            .from(usersTable)
            .where(eq(usersTable.id, userId))
            .limit(1);

          const [leadLink] = await db
            .select({ leadId: userLeadLinks.leadId })
            .from(userLeadLinks)
            .where(eq(userLeadLinks.userId, userId))
            .orderBy(...accountLeadOrder)
            .limit(1);

          if (fullUser) {
            const userLocale = fullUser.locale;
            const { scopedTranslation: creditsScopedTranslation } =
              await import("./i18n");
            const { t: emailT } = creditsScopedTranslation.scopedT(userLocale);

            const { creditPackSubject, creditPackUserEmailTemplate } =
              await import("./email");
            const { EmailSendingRepository } =
              await import("../messenger/providers/email/smtp-client/email-sending/repository");
            const { createTrackingContext } =
              await import("../messenger/providers/email/smtp-client/components/tracking_context.email");
            const leadId = leadLink?.leadId ?? userId;

            const userJsx = creditPackUserEmailTemplate.component({
              props: {
                privateName: fullUser.privateName,
                userId,
                leadId,
                credits: totalCredits,
                userEmail: fullUser.email,
              },
              t: emailT,
              locale: userLocale,
              recipientEmail: fullUser.email,
              tracking: createTrackingContext(userLocale, leadId, userId),
            });
            await EmailSendingRepository.sendEmail(
              {
                jsx: userJsx,
                subject: creditPackSubject(totalCredits, userLocale),
                templateId: creditPackUserEmailTemplate.meta.id,
                toEmail: fullUser.email,
                toName: fullUser.privateName,
                locale: userLocale,
              },
              logger,
              userLocale,
            );

            // Ops mail (hi@ + thea@): attribution, value and risk.
            const [transaction] = await db
              .select({
                amount: paymentTransactions.amount,
                currency: paymentTransactions.currency,
                provider: paymentTransactions.provider,
              })
              .from(paymentTransactions)
              .where(eq(paymentTransactions.providerSessionId, session.id))
              .limit(1);
            const { scopedTranslation: paymentScopedTranslation } =
              await import("@/payment/i18n");
            const { getInternalMailLocale } =
              await import("@/messenger/internal-mail-locale");
            const { stableIntlLocale } =
              await import("next-vibe/core/i18n/core/language-utils");
            const mailLocale = getInternalMailLocale();
            const { ConversionKind } =
              await import("@/leads/growth/conversion-mail/conversion.email");
            const { sendConversionAdminMail } =
              await import("@/leads/growth/conversion-mail/send");
            const opsT = creditsScopedTranslation.scopedT(mailLocale).t;
            await sendConversionAdminMail(
              {
                kind: ConversionKind.PACK,
                userId,
                offer: opsT("email.creditPack.admin.offer", {
                  credits: totalCredits.toLocaleString(
                    stableIntlLocale(mailLocale),
                  ),
                }),
                amountMinor:
                  session.paid?.amountMinor ??
                  (transaction ? decimalToMinor(transaction.amount) : null),
                currency:
                  session.paid?.currency ?? transaction?.currency ?? null,
                provider: transaction
                  ? paymentScopedTranslation
                      .scopedT(mailLocale)
                      .t(transaction.provider)
                  : undefined,
                providerSessionId: session.id,
              },
              logger,
            );

            logger.info("Sent credit pack confirmation emails", { userId });
          }
        } catch (emailError) {
          logger.error("Failed to send credit pack emails", {
            error: parseError(emailError),
            sessionId: session.id,
            userId,
          });
        }
      }
    } catch (error) {
      logger.error("Failed to handle credit pack purchase", {
        error: parseError(error),
        sessionId: session.id,
      });
    }
  }

  /**
   * Handle NOWPayments success redirect for credit pack purchases.
   * Token is encoded in the `type` param as "credits.TOKEN" — NowPayments
   * preserves the `type` param through the redirect, so the token always arrives.
   * Idempotent via providerInvoiceId.
   */
  static async handleNowPaymentsCreditSuccessRedirect(
    callbackToken: string,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.callbackToken, callbackToken))
        .limit(1);

      if (!invoice?.metadata) {
        logger.warn("No invoice found for NOWPayments credit redirect", {
          lookup: invoice ? "missing-invoice-metadata" : "missing-invoice",
          refusalDetail: {
            suppliedTokenChars: callbackToken.length,
            tokenHasUuidShape:
              /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(
                callbackToken,
              ),
            userId,
          },
        });
        return;
      }

      const meta: Record<string, string> = {};
      for (const [key, value] of Object.entries(invoice.metadata)) {
        if (typeof value === "string") {
          meta[key] = value;
        } else if (typeof value === "number" || typeof value === "boolean") {
          meta[key] = String(value);
        }
      }

      if (meta.type !== "credit_pack") {
        logger.info("Invoice is not a credit_pack, skipping", {
          type: meta.type,
        });
        return;
      }

      if (invoice.userId !== userId) {
        logger.warn("User mismatch on NOWPayments credit redirect", {
          invoiceUserId: invoice.userId,
          requestUserId: userId,
        });
        return;
      }

      const { isNowPaymentsInvoicePaid } =
        await import("@/payment/providers/nowpayments/invoice-paid");
      if (
        !(await isNowPaymentsInvoicePaid(invoice.providerInvoiceId, userId))
      ) {
        // The signed IPN webhook fulfils the payment once NOWPayments confirms it.
        logger.info("NOWPayments credit redirect before confirmed payment", {
          invoiceId: invoice.providerInvoiceId,
          userId,
        });
        return;
      }

      const { scopedTranslation: creditsScopedTranslation } =
        await import("./i18n");
      const { t } = creditsScopedTranslation.scopedT(locale);

      await CreditRepository.handleCreditPackPurchase(
        {
          id: invoice.providerInvoiceId,
          paymentTransactionId: await paymentIdForSession(
            PaymentProvider.NOWPAYMENTS,
            invoice.providerInvoiceId,
          ),
          metadata: { ...meta, userId },
        },
        logger,
        t,
      );

      logger.info("NOWPayments credit pack processed on redirect", {
        invoiceId: invoice.providerInvoiceId,
        userId,
      });

      // Growth funnel: first payment (write-once on the user's journey)
      const { GrowthJourneyRepository } =
        await import("@/leads/growth/repository");
      const { FunnelStep, PaidKind } = await import("@/leads/growth/enum");
      await GrowthJourneyRepository.markStep(
        { userId },
        FunnelStep.PAID,
        logger,
        PaidKind.PACK,
      );
    } catch (error) {
      logger.error("Failed to process NOWPayments credit redirect", {
        error: String(error),
        userId,
      });
    }
  }

  /**
   * Initialize wallets for the account's saved lead links at signup or login.
   * The account pool resolver determines which lead wallets belong to it.
   */
  static async mergePendingLeadWallets(
    userId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<void>> {
    try {
      // Get user pool (this will create user wallet if it doesn't exist)
      const poolResult = await CreditRepository.getUserPool(
        userId,
        logger,
        t,
        locale,
      );
      if (!poolResult.success) {
        logger.error("Failed to get user pool during signup", {
          userId,
          error: poolResult.message,
        });
        return poolResult;
      }

      logger.debug("Account wallet pool initialized during signup/login", {
        userId,
        poolLeadCount: poolResult.data.leadWallets.length,
      });

      return success();
    } catch (error) {
      logger.error(
        "Failed to initialize account wallet pool during signup/login",
        parseError(error),
        { userId },
      );
      return fail({
        message: t("errors.mergeLeadWalletsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Check if identifier has sufficient credits (repository-level business logic)
   * Moved from BaseCreditHandler to enforce repository-first architecture
   */
  /**
   * Pre-generation gate for the public free-tier daily cap. No-op for pools that
   * hold paid credits. Fails CLOSED (PAYMENT_REQUIRED, drives the out-of-credits
   * nudge) when the pool, the lead or the IP has hit its daily ceiling.
   */
  /**
   * Pre-generation free-tier gate for model usage. For a free pool it also
   * reserves `expectedCost` atomically (see PublicCapRepository.gate), so
   * parallel requests of one pool cannot all spend the same allowance.
   * `spendable` = the pool's spendable credits from the balance check, in
   * listed credits like `expectedCost` and the returned `remaining`.
   */
  static async gateFreeTierCap(
    user: JwtPayloadType,
    ipAddress: string | undefined,
    expectedCost: number,
    model: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    spendable: number | undefined,
    exactReservation: boolean,
    /** Provider the later charge names (spendable.ts). */
    apiProvider: string | undefined,
  ): Promise<ResponseType<PublicCapAllowance | null>> {
    if (expectedCost <= 0) {
      return success(null);
    }
    const poolResult =
      !user.isPublic && user.id
        ? await CreditRepository.getUserPool(user.id, logger, t, locale)
        : user.leadId
          ? await CreditRepository.getLeadPool(user.leadId, logger, t, locale)
          : undefined;
    if (!poolResult) {
      return success(null);
    }
    if (!poolResult.success) {
      // Cannot tell whether this is a free pool: fail closed and keep the
      // lookup failure distinct from an exhausted daily allowance.
      return poolResult;
    }
    const pool = poolResult.data;
    const isFreeTierPool =
      (pool.userWallet?.balance ?? 0) === 0 &&
      pool.leadWallets.every((w) => w.balance === 0);
    if (!isFreeTierPool) {
      return success(null);
    }
    if (exactReservation && !ipAddress && user.leadId) {
      const [lead] = await db
        .select({ ipAddress: leads.ipAddress })
        .from(leads)
        .where(eq(leads.id, user.leadId))
        .limit(1);
      ipAddress = lead?.ipAddress ?? undefined;
    }
    return CreditRepository.gateDailyAllowance(
      {
        leadId: user.leadId,
        ipAddress,
        expectedCost,
        model,
        reservation: {
          poolKey: freeTierPoolKey(pool),
          spendable,
          exact: exactReservation,
        },
        actor: {
          userId: user.isPublic ? undefined : user.id,
          isSignedIn: !user.isPublic,
        },
        freeHistory: freeHistoryOf(pool),
      },
      apiProvider,
      logger,
      locale,
    );
  }

  /**
   * The daily free limits count free credits as they are spent, so a listed
   * cost is measured at its free price. What the caller gets back is in listed
   * credits again: model prices and turn budgets are compared with it.
   */
  private static async gateDailyAllowance(
    params: PublicCapGateParams,
    apiProvider: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PublicCapAllowance>> {
    const { expectedCost, reservation } = params;
    const freeSpendable =
      reservation?.spendable === undefined
        ? undefined
        : freeCreditCost(reservation.spendable, apiProvider);
    const listed = (free: number): number =>
      listedSpendable({ free, paid: 0 }, apiProvider);
    const result = await PublicCapRepository.gate(
      {
        ...params,
        expectedCost: freeCreditCost(expectedCost, apiProvider),
        ...(reservation && {
          reservation: { ...reservation, spendable: freeSpendable },
        }),
      },
      logger,
      locale,
    );
    if (result.success) {
      return success({
        ...result.data,
        remaining:
          reservation?.spendable !== undefined &&
          result.data.remaining === freeSpendable
            ? reservation.spendable
            : listed(result.data.remaining),
      });
    }
    if (!result.allowance) {
      return result;
    }
    return {
      ...result,
      allowance: {
        ...result.allowance,
        remaining: listed(result.allowance.remaining),
        ...(result.allowance.requestedCredits !== undefined && {
          requestedCredits: expectedCost,
        }),
      },
    };
  }

  /** Check today's free-tier ceiling before dispatching post-billed work. */
  static async checkFeatureFreeTierCap(
    user: JwtPayloadType,
    expectedCost: number,
    model: string,
    apiProvider: string | undefined,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<void>> {
    const identifier = CreditRepository.identifierForUser(user);
    if (expectedCost <= 0 || !identifier) {
      return success();
    }

    try {
      const spendingPool = await CreditRepository.resolveSpendingPool(
        identifier,
        logger,
        t,
        locale,
      );
      if (!spendingPool.success) {
        return spendingPool;
      }

      const { pool, currentLeadId } = spendingPool.data;
      if (
        (pool.userWallet?.balance ?? 0) !== 0 ||
        pool.leadWallets.some((wallet) => wallet.balance !== 0)
      ) {
        return success();
      }

      const [capLead] = currentLeadId
        ? await db
            .select({ ipAddress: leads.ipAddress })
            .from(leads)
            .where(eq(leads.id, currentLeadId))
            .limit(1)
        : [];
      const result = await CreditRepository.gateDailyAllowance(
        {
          leadId: currentLeadId,
          ipAddress: capLead?.ipAddress ?? undefined,
          expectedCost,
          model,
          actor: {
            userId: identifier.userId,
            isSignedIn: !user.isPublic,
          },
          freeHistory: freeHistoryOf(pool),
        },
        apiProvider,
        logger,
        locale,
      );
      return result.success ? success() : result;
    } catch (error) {
      logger.error(
        "Failed to check free-tier cap before feature execution",
        parseError(error),
        { model },
      );
      return fail({
        message: t("errors.getBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async hasSufficientCredits(
    user: JwtPayloadType,
    required: number,
    logger: EndpointLogger,
    t: CreditsT,
    // oxlint-disable-next-line no-unused-vars -- locale is unused on server, but required on native
    locale: CountryLanguage,
  ): Promise<boolean> {
    const balanceResult = await CreditRepository.getBalance(
      user,
      logger,
      t,
      locale,
    );
    if (!balanceResult.success) {
      return false;
    }
    const { total, free } = balanceResult.data;
    return listedSpendable({ free, paid: total - free }, undefined) >= required;
  }

  /**
   * Add earned credits from referral commission
   * Creates an "earned" credit pack with REFERRAL_EARNING transaction
   */
  static async addEarnedCredits(
    userId: string,
    amountCents: number,
    sourceUserId: string,
    transactionId: string,
    commissionPercent: number,
    originalAmountCents: number,
    logger: EndpointLogger,
    t: CreditsT,
    sourceUserEmail?: string,
  ): Promise<ResponseType<AddReferralBonusResult>> {
    try {
      // Get or create user wallet
      const walletResult = await CreditRepository.getOrCreateUserWallet(
        userId,
        logger,
        t,
      );
      if (!walletResult.success) {
        return walletResult;
      }

      const wallet = walletResult.data;

      // Atomic: insert pack, increment balance, create transaction in one transaction
      const result = await withTransaction(logger, async (tx) => {
        const [newPack] = await tx
          .insert(creditPacks)
          .values({
            walletId: wallet.id,
            originalAmount: amountCents,
            remaining: amountCents,
            type: CreditPackType.EARNED,
            expiresAt: null,
            source: "referral_earning",
            metadata: {
              sourceUserId,
              transactionId,
            },
          })
          .returning();

        // Atomic SQL increment - prevents lost updates from concurrent writes
        const [updated] = await tx
          .update(creditWallets)
          .set({
            balance: sql`${creditWallets.balance} + ${amountCents}`,
            updatedAt: new Date(),
          })
          .where(eq(creditWallets.id, wallet.id))
          .returning({ balance: creditWallets.balance });

        const [txRecord] = await tx
          .insert(creditTransactions)
          .values({
            walletId: wallet.id,
            amount: amountCents,
            balanceAfter: updated.balance,
            type: CreditTransactionType.REFERRAL_EARNING,
            packId: newPack.id,
            freePeriodId: wallet.freePeriodId,
            metadata: {
              sourceUserId,
              sourceUserEmail,
              transactionId,
              commissionPercent,
              originalAmountCents,
            },
          })
          .returning();

        return { packId: newPack.id, transactionId: txRecord.id };
      });

      logger.info("Earned credits added from referral", {
        userId,
        amountCents,
        sourceUserId,
        packId: result.packId,
        transactionId: result.transactionId,
      });

      return success(result);
    } catch (error) {
      logger.error("Failed to add earned credits", parseError(error), {
        userId,
        amountCents,
        sourceUserId,
      });
      return fail({
        message: t("errors.addEarnedCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get earned credits balance for a user
   * Returns total earned, available (not locked), and locked amounts
   */
  static async getEarnedCreditsBalance(
    userId: string,
    logger: EndpointLogger,
    t: CreditsT,
  ): Promise<
    ResponseType<{
      total: number;
      available: number;
      locked: number;
    }>
  > {
    try {
      const walletResult = await CreditRepository.getOrCreateUserWallet(
        userId,
        logger,
        t,
      );
      if (!walletResult.success) {
        return walletResult;
      }

      const wallet = walletResult.data;

      // Sum all earned credit packs
      const earnedPacks = await db
        .select()
        .from(creditPacks)
        .where(
          and(
            eq(creditPacks.walletId, wallet.id),
            eq(creditPacks.type, CreditPackType.EARNED),
          ),
        );

      const total = earnedPacks.reduce((sum, pack) => sum + pack.remaining, 0);

      // Calculate locked amount from pending/approved/processing payout requests
      const pendingPayouts = await db
        .select({ amountCents: payoutRequests.amountCents })
        .from(payoutRequests)
        .where(
          and(
            eq(payoutRequests.userId, userId),
            inArray(payoutRequests.status, [
              PayoutStatus.PENDING,
              PayoutStatus.APPROVED,
              PayoutStatus.PROCESSING,
            ]),
            // Approved payouts already took their credits off the packs.
            payoutStillReserved(),
          ),
        );

      const locked = pendingPayouts.reduce((sum, p) => sum + p.amountCents, 0);
      const available = Math.max(0, total - locked);

      return success({
        total,
        available,
        locked,
      });
    } catch (error) {
      logger.error("Failed to get earned credits balance", parseError(error), {
        userId,
      });
      return fail({
        message: t("errors.getEarnedBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Deduct earned credits for payout
   * Creates REFERRAL_PAYOUT transaction
   */
  static async deductEarnedCredits(
    userId: string,
    amountCents: number,
    payoutRequestId: string,
    currency: ReferralPayoutMetadata["currency"],
    logger: EndpointLogger,
    t: CreditsT,
    transaction?: Parameters<Parameters<typeof db.transaction>[0]>[0],
  ): Promise<ResponseType<void>> {
    try {
      const deduct = async (
        tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
      ): Promise<ResponseType<void>> => {
        // Lock wallet row to prevent concurrent deductions
        const [lockedWallet] = await tx
          .select()
          .from(creditWallets)
          .where(eq(creditWallets.userId, userId))
          .for("no key update")
          .limit(1);

        if (!lockedWallet) {
          return fail({
            message: t("errors.deductEarnedCreditsFailed"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        // Get earned packs ordered by creation (FIFO), locked to prevent concurrent reads
        const earnedPacks = await tx
          .select()
          .from(creditPacks)
          .where(
            and(
              eq(creditPacks.walletId, lockedWallet.id),
              eq(creditPacks.type, CreditPackType.EARNED),
            ),
          )
          .orderBy(creditPacks.createdAt)
          .for("update");

        // Check coverage BEFORE mutating: a fail() returned mid-loop would
        // commit the partial pack deductions (only a throw rolls back).
        const earnedTotal = earnedPacks.reduce(
          (sum, pack) => sum + pack.remaining,
          0,
        );
        if (earnedTotal < amountCents) {
          return fail({
            message: t("errors.deductEarnedCreditsFailed"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }

        let remaining = amountCents;

        for (const pack of earnedPacks) {
          if (remaining <= 0) {
            break;
          }

          const deduction = Math.min(pack.remaining, remaining);

          if (deduction === pack.remaining) {
            await tx.delete(creditPacks).where(eq(creditPacks.id, pack.id));
          } else {
            await tx
              .update(creditPacks)
              .set({
                remaining: pack.remaining - deduction,
                updatedAt: new Date(),
              })
              .where(eq(creditPacks.id, pack.id));
          }

          remaining -= deduction;
        }

        if (remaining > 0) {
          return fail({
            message: t("errors.deductEarnedCreditsFailed"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }

        // Update wallet balance atomically with floor
        await tx
          .update(creditWallets)
          .set({
            balance: sql`GREATEST(0, ${creditWallets.balance} - ${amountCents})`,
            updatedAt: new Date(),
          })
          .where(eq(creditWallets.id, lockedWallet.id));

        // Re-read for accurate balanceAfter
        const [updatedWallet] = await tx
          .select({ balance: creditWallets.balance })
          .from(creditWallets)
          .where(eq(creditWallets.id, lockedWallet.id));

        // Create REFERRAL_PAYOUT transaction
        await tx.insert(creditTransactions).values({
          walletId: lockedWallet.id,
          amount: -amountCents,
          balanceAfter: updatedWallet?.balance ?? 0,
          type: CreditTransactionType.REFERRAL_PAYOUT,
          freePeriodId: lockedWallet.freePeriodId,
          metadata: {
            payoutRequestId,
            currency,
            amountCents,
          },
        });

        return success();
      };

      const txResult = await (transaction
        ? deduct(transaction)
        : withTransaction(logger, deduct));
      if (!txResult.success) {
        return txResult;
      }

      logger.info("Earned credits deducted for payout", {
        userId,
        amountCents,
        payoutRequestId,
        currency,
      });

      return success();
    } catch (error) {
      logger.error("Failed to deduct earned credits", parseError(error), {
        userId,
        amountCents,
        payoutRequestId,
      });
      return fail({
        message: t("errors.deductEarnedCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Fire-and-forget: fetch updated balance and broadcast it on the credits WS channel.
   * Called after every credit deduction so the client balance updates in real time.
   */
  static async emitUserBalanceUpdate(
    userId: string,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<void> {
    const [link] = await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, userId))
      .orderBy(...accountLeadOrder)
      .limit(1);
    if (link) {
      CreditRepository.emitBalanceUpdate(
        { isPublic: false, id: userId, leadId: link.leadId, roles: [] },
        logger,
        t,
        locale,
      );
    }
  }

  /** Broadcast a balance already settled by the canonical read. */
  static publishBalanceUpdate(
    user: JwtPayloadType,
    balance: CreditsGetResponseOutput,
    logger: EndpointLogger,
  ): void {
    const emitCredits = createEndpointEmitter(
      creditsDefinitions.GET,
      logger,
      user,
    );
    emitCredits("credits-balance-updated", { responseData: balance });
  }

  private static emitBalanceUpdate(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
  ): void {
    const work = CreditRepository.getBalance(user, logger, t, locale).then(
      (result) => {
        if (!result.success) {
          return undefined;
        }
        CreditRepository.publishBalanceUpdate(user, result.data, logger);
        return undefined;
      },
    );
    // Short-lived processes (CLI) must not close the pool under this lookup.
    trackPendingDbWork(work);
  }
}

// Type for native repository type checking
/**
 * The cross-platform credit API — the statics BOTH the server repository and
 * repository.native.ts implement. Shared code must only depend on these;
 * server-only internals (wallet/pool plumbing, balance emits) stay out.
 */
export type CreditRepositoryType = Pick<
  typeof CreditRepository,
  | "addCredits"
  | "addEarnedCredits"
  | "addUserCredits"
  | "deductCreditsForFeature"
  | "deductCreditsForModelUsage"
  | "deductCreditsForSTT"
  | "deductCreditsForTTS"
  | "deductEarnedCredits"
  | "expireCredits"
  | "getBalance"
  | "getCreditBalanceForUser"
  | "getEarnedCreditsBalance"
  | "getLeadBalance"
  | "getLeadPool"
  | "getLeadPoolOnly"
  | "getOrCreateLeadByIp"
  | "getTransactionHistory"
  | "getUserPool"
  | "handleCreditPackPurchase"
  | "handleNowPaymentsCreditSuccessRedirect"
  | "hasSufficientCredits"
  | "mergePendingLeadWallets"
>;
