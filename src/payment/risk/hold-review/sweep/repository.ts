import "server-only";

import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";

import { paymentTransactions } from "../../../db";
import { minorToDecimal } from "../../../money";
import {
  getWhopAccountId,
  getWhopPayment,
  isWhopPaymentHeld,
  isWhopReviewHold,
  listWhopPayments,
} from "../../../providers/whop/api";
import { PaymentAlertEvent } from "../../alert/enum";
import type { PaymentAlertFacts } from "../../alert/facts";
import { paymentEvidenceDate } from "../../provider-evidence";
import { paymentHoldReviews } from "../db";
import {
  decideWhopHold,
  reconcileSettledWhopHold,
  whopHeldBuyerAmount,
} from "../decide";
import { HoldOutcome } from "../enum";
import { REVIEW_AUTO_CAPTURE_MS } from "./constants";
import type { WhopHoldSweepResponse } from "./definition";
import type { WhopHoldSweepT } from "./i18n";

const OVERDUE_MS = 5 * 60_000;

export async function sweepWhopHolds(
  dryRun: boolean,
  logger: EndpointLogger,
  t: WhopHoldSweepT,
  now = new Date(),
  signal?: AbortSignal,
  overdueOnly = false,
): Promise<ResponseType<WhopHoldSweepResponse>> {
  const account = await getWhopAccountId();
  if (!account.ok) {
    logger.error("Could not identify Whop account for hold sweep", {
      status: account.status,
    });
    return fail({
      message: t("error"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }

  // Read every page before changing payments, so captures cannot shift the list
  // while it is being paginated. An old checkout can be authorized at any time.
  const totals = { matched: 0, handled: 0, overdue: 0 };
  const paymentIds = new Set<string>();
  const seenCursors = new Set<string>();
  let cursor: string | undefined;
  do {
    if (signal?.aborted) {
      return success(totals);
    }
    const page = await listWhopPayments({
      accountId: account.data,
      cursor,
      heldOnly: true,
    });
    if (!page.ok) {
      logger.error("Could not list Whop authorizations for hold sweep", {
        status: page.status,
      });
      return fail({
        message: t("error"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    for (const payment of page.data.data) {
      if (isWhopPaymentHeld(payment)) {
        paymentIds.add(payment.id);
      }
    }
    const { end_cursor: next, has_next_page: more } = page.data.page_info;
    if (more && (!next || seenCursors.has(next))) {
      logger.error("Whop hold sweep received an invalid pagination cursor");
      return fail({
        message: t("error"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    cursor = more ? (next ?? undefined) : undefined;
    if (cursor) {
      seenCursors.add(cursor);
    }
  } while (cursor);

  // A node can stop after Whop settles a payment but before it finalizes
  // the local review. That payment is no longer in the held-only inventory.
  let failed = false;
  const pending = dryRun
    ? []
    : await db
        .select({ paymentId: paymentHoldReviews.providerPaymentId })
        .from(paymentHoldReviews)
        .where(eq(paymentHoldReviews.outcome, HoldOutcome.PENDING))
        .catch((error) => {
          logger.error(
            "Could not load pending Whop hold decisions for recovery",
            parseError(error),
          );
          failed = true;
          return [];
        });
  const pendingIds = new Set(pending.map(({ paymentId }) => paymentId));
  for (const paymentId of pendingIds) {
    paymentIds.add(paymentId);
  }
  for (const paymentId of paymentIds) {
    if (signal?.aborted) {
      break;
    }
    const lookup = await getWhopPayment(paymentId);
    if (!lookup.ok) {
      logger.error("Could not retrieve Whop authorization for hold sweep", {
        paymentId,
        status: lookup.status,
      });
      failed = true;
      continue;
    }
    const payment = lookup.data;
    if (
      payment.id !== paymentId ||
      (payment.account_id && payment.account_id !== account.data)
    ) {
      continue;
    }
    if (!isWhopPaymentHeld(payment)) {
      if (pendingIds.has(paymentId)) {
        const reconciled = await reconcileSettledWhopHold(payment, logger, now);
        if (!reconciled.success) {
          failed = true;
        } else if (reconciled.data.outcome !== HoldOutcome.HELD) {
          totals.matched += 1;
          totals.handled += 1;
        }
      }
      continue;
    }
    if (!isWhopReviewHold(payment)) {
      continue;
    }
    const autoCapture = paymentEvidenceDate(payment.auto_capture_at);
    const authorizedAt =
      paymentEvidenceDate(payment.last_payment_attempt_at)?.getTime() ??
      (autoCapture
        ? autoCapture.getTime() - REVIEW_AUTO_CAPTURE_MS
        : undefined);
    const overdue =
      authorizedAt !== undefined && now.getTime() - authorizedAt >= OVERDUE_MS;
    if (overdueOnly && !overdue) {
      continue;
    }
    totals.matched += 1;
    if (overdue) {
      totals.overdue += 1;
    }
    if (dryRun) {
      continue;
    }
    const result = await decideWhopHold(
      {
        paymentId,
        checkoutSessionId: payment.checkout_configuration_id ?? undefined,
        payment,
        authorizedAt:
          authorizedAt === undefined ? undefined : new Date(authorizedAt),
      },
      logger,
      now,
    );
    if (result.success) {
      totals.handled += 1;
    } else {
      failed = true;
    }
    if (!overdue) {
      continue;
    }
    const outcome = result.success ? result.data.outcome : "decision-failed";
    const ageMs = now.getTime() - authorizedAt;
    logger.error("Whop payment authorization is more than five minutes old", {
      paymentId,
      ageMs,
      outcome,
    });
    if (
      result.success &&
      outcome !== HoldOutcome.HELD &&
      outcome !== HoldOutcome.PENDING
    ) {
      continue;
    }
    const [checkout] = await db
      .select({
        id: paymentTransactions.id,
        userId: paymentTransactions.userId,
      })
      .from(paymentHoldReviews)
      .innerJoin(
        paymentTransactions,
        eq(paymentTransactions.id, paymentHoldReviews.paymentTransactionId),
      )
      .where(eq(paymentHoldReviews.providerPaymentId, paymentId))
      .limit(1);
    const amount = whopHeldBuyerAmount(payment);
    await AlertCasesRepository.raise(
      {
        kind: AlertKind.PAYMENT,
        key: checkout?.userId ?? paymentId,
        severity: 2,
        causes: [`hold:${paymentId}`],
        facts: {
          event: PaymentAlertEvent.HELD,
          at: now.toISOString(),
          userId: checkout?.userId ?? null,
          paymentIds: checkout ? [checkout.id] : [],
          hold: {
            providerPaymentId: paymentId,
            money: amount && {
              amount: minorToDecimal(amount.amountMinor),
              currency: amount.currency,
            },
            sinceMinutes: Math.floor(ageMs / 60_000),
          },
        } satisfies PaymentAlertFacts,
      },
      logger,
      now,
    );
  }
  if (failed) {
    return fail({
      message: t("error"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
  return success(totals);
}
