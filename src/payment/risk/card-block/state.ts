import "server-only";

import { and, desc, eq, inArray, ne, or, type SQL, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PaymentProvider, type PaymentProviderValue } from "../../enum";
import { paymentEnv } from "../../env";
import { resolveRelatedCardPaymentAnchors } from "../card-identity/resolver";
import { cardPaymentBlockDecisions, cardPaymentBlockReasons } from "./db";
import { scopedTranslation } from "./i18n";

type CardPaymentDb = Pick<typeof db, "insert" | "select">;

const decisions = cardPaymentBlockDecisions;
const decisionOrder = [
  desc(decisions.decidedAt),
  desc(decisions.blocked),
  desc(decisions.id),
];

export { cardPaymentBlockReasons } from "./db";

interface SetCardPaymentsBlockParams {
  userId: string;
  blocked: boolean;
  reason: string;
  actorUserId: string | null;
  /** Stable case or approval ID, so a replay cannot move the decision forward. */
  sourceId?: string;
  /** Original approval time. A hold at the same time or later still applies. */
  decidedAt?: Date | SQL;
}

/** Use the caller's transaction to commit the decision alongside its source. */
export async function setCardPaymentsBlock(
  params: SetCardPaymentsBlockParams,
  client: CardPaymentDb = db,
): Promise<{ auditId: string } | undefined> {
  const [recorded] = await client
    .insert(decisions)
    .values(params)
    .onConflictDoNothing({ target: decisions.sourceId })
    .returning({ auditId: decisions.id });
  if (recorded || !params.sourceId) {
    return recorded;
  }
  const [existing] = await client
    .select({ auditId: decisions.id })
    .from(decisions)
    .where(eq(decisions.sourceId, params.sourceId));
  return existing;
}

/**
 * An API-only identity approval cannot override a protective refund hold.
 * Apply the same rule to a direct account and to every linked anchor.
 */
function effectiveCardDecision(
  anchor: "userId" | "deletedUserRef",
): SQL | undefined {
  const prior = alias(decisions, "non_api_card_decision");
  const latestProtectiveDecisionReason = db
    .select({ reason: prior.reason })
    .from(prior)
    .where(
      and(
        eq(prior[anchor], decisions[anchor]),
        or(
          eq(prior.reason, cardPaymentBlockReasons.protectiveRefund),
          and(
            eq(prior.blocked, false),
            ne(prior.reason, cardPaymentBlockReasons.identityApproval),
          ),
        ),
      ),
    )
    .orderBy(desc(prior.decidedAt), desc(prior.blocked), desc(prior.id))
    .limit(1);
  return or(
    ne(decisions.reason, cardPaymentBlockReasons.identityApproval),
    sql`(${latestProtectiveDecisionReason}) is distinct from ${cardPaymentBlockReasons.protectiveRefund}`,
  );
}

async function loadLatestCardPaymentDecision(
  userId: string,
): Promise<
  | Pick<typeof decisions.$inferSelect, "blocked" | "reason" | "decidedAt">
  | undefined
> {
  const [decision] = await db
    .select({
      blocked: decisions.blocked,
      reason: decisions.reason,
      decidedAt: decisions.decidedAt,
    })
    .from(decisions)
    .where(and(eq(decisions.userId, userId), effectiveCardDecision("userId")))
    .orderBy(...decisionOrder)
    .limit(1);
  return decision;
}

export async function loadCardPaymentsBlock(
  userId: string,
): Promise<{ blocked: boolean; reason?: string }> {
  const latest = await loadLatestCardPaymentDecision(userId);
  return latest?.blocked
    ? { blocked: true, reason: latest.reason }
    : { blocked: false };
}

export interface CardPaymentAnchors {
  /** The same card or the same device. Never a shared network alone. */
  userIds?: readonly string[];
  /** Accounts of the same browser (identity/lead/same-visitor.ts). */
  sameVisitorUserIds?: readonly string[];
  deletedUserRefs?: readonly string[];
}

/** Match only each anchor's latest decision, including retained deleted accounts. */
export async function findBlockedCardPaymentAnchors({
  userIds: cardOrDeviceUserIds = [],
  sameVisitorUserIds = [],
  deletedUserRefs = [],
}: CardPaymentAnchors): Promise<
  Pick<
    typeof decisions.$inferSelect,
    "userId" | "deletedUserRef" | "decidedAt" | "reason"
  >[]
> {
  const userIds = [...new Set([...cardOrDeviceUserIds, ...sameVisitorUserIds])];
  const columns = {
    userId: decisions.userId,
    deletedUserRef: decisions.deletedUserRef,
    decidedAt: decisions.decidedAt,
    blocked: decisions.blocked,
    reason: decisions.reason,
  };
  const [active, deleted] = await Promise.all([
    userIds.length
      ? db
          .selectDistinctOn([decisions.userId], columns)
          .from(decisions)
          .where(
            and(
              inArray(decisions.userId, userIds),
              effectiveCardDecision("userId"),
            ),
          )
          .orderBy(decisions.userId, ...decisionOrder)
      : [],
    deletedUserRefs.length
      ? db
          .selectDistinctOn([decisions.deletedUserRef], columns)
          .from(decisions)
          .where(
            and(
              inArray(decisions.deletedUserRef, deletedUserRefs),
              effectiveCardDecision("deletedUserRef"),
            ),
          )
          .orderBy(decisions.deletedUserRef, ...decisionOrder)
      : [],
  ]);
  return [...active, ...deleted].filter(({ blocked }) => blocked);
}

export type ResolveRelatedCardPaymentAnchors = (
  userId: string,
  logger: EndpointLogger,
) => Promise<CardPaymentAnchors>;

/** A hosted checkout that can take a card must pass the card policy. */
export async function checkCardCheckout(
  userId: string,
  provider: typeof PaymentProviderValue,
  locale: CountryLanguage,
  logger: EndpointLogger,
  resolveRelatedAnchors: ResolveRelatedCardPaymentAnchors = resolveRelatedCardPaymentAnchors,
): Promise<ErrorResponseType | null> {
  if (
    provider === PaymentProvider.NOWPAYMENTS &&
    paymentEnv.NOWPAYMENTS_FIAT_ENABLED !== "true"
  ) {
    return null;
  }
  const latest = await loadLatestCardPaymentDecision(userId);
  if (!latest?.blocked) {
    const anchors = await resolveRelatedAnchors(userId, logger);
    const blocked = await findBlockedCardPaymentAnchors(anchors);
    if (
      !blocked.some(
        ({ decidedAt, reason }) =>
          !latest ||
          decidedAt >= latest.decidedAt ||
          (reason === cardPaymentBlockReasons.protectiveRefund &&
            latest.reason === cardPaymentBlockReasons.identityApproval),
      )
    ) {
      return null;
    }
  }
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.checkoutBlocked"),
    errorType: ErrorResponseTypes.FORBIDDEN,
    cardPaymentAccess: { reason: "CARD_PAYMENTS_BLOCKED" },
    expected: true,
  });
}
