/**
 * Payment accounting capture with a durable retry.
 * Server-only.
 *
 * A verified payment webhook is turned into accounting evidence and posted.
 * When that does not finish on delivery (Whop's ledger does not show the
 * sale yet, a Stripe fee is not settled, the local transaction is missing),
 * the delivery is stored and the retry task re-runs the same capture with
 * backoff. Capture and posting are idempotent: evidence is unique per
 * provider/merchant/kind/external id and posting returns alreadyPosted.
 */

import "server-only";

import { and, asc, eq, inArray, lte, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { subscriptions } from "@/subscription/db";

import { paymentTransactions, paymentWebhooks } from "../../db";
import {
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "../../enum";
import { decimalToMinor } from "../../money";
import type { WebhookEvent } from "../../providers/types";
import { getWhopAccountId } from "../../providers/whop/api";
import { readVerifiedWhopSaleScope } from "../evidence";
import { paymentAccountingCaptureRetries } from "./db";
import type {
  CaptureRetryRequestOutput,
  CaptureRetryResponseOutput,
} from "./definition";
import type { CaptureRetryT } from "./i18n";
import {
  type CaptureAttemptResult,
  isAccountingCaptureEvent,
  isSettledPostStatus,
  nextCaptureRetryState,
} from "./policy";

/** A claimed row is skipped by other runners for this long. */
const CLAIM_LEASE_MS = 30 * 60 * 1000;

export class PaymentAccountingCaptureRepository {
  /** Whether webhook accounting capture is switched on for this instance. */
  static async captureEnabled(): Promise<boolean> {
    const { paymentAccountingEnv } = await import("../env");
    return paymentAccountingEnv.PAYMENT_ACCOUNTING_WEBHOOK_CAPTURE === "true";
  }

  /** Capture evidence from a verified delivery and post it. Never throws. */
  static async attempt(
    provider: typeof PaymentProviderValue,
    body: string,
    event: WebhookEvent,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<CaptureAttemptResult> {
    if (!isAccountingCaptureEvent(provider, event.type, event.data)) {
      return { kind: "notApplicable" };
    }
    let evidenceId: string | undefined;
    try {
      const { captureVerifiedAccountingEvidence } = await import("../capture");
      evidenceId = await captureVerifiedAccountingEvidence(
        provider,
        body,
        event,
      );
    } catch (error) {
      logger.error("Verified payment accounting evidence could not be saved", {
        provider,
        eventType: event.type,
        eventId: event.id,
        error: parseError(error),
      });
      return { kind: "captureMissing" };
    }
    if (!evidenceId) {
      return { kind: "captureMissing" };
    }
    try {
      const { SalesAccountingRepository } = await import("../repository");
      const { status } = await SalesAccountingRepository.postConfigured(
        evidenceId,
        logger,
        locale,
      );
      // Our receipt / refund mail goes out once the invoice or credit note
      // exists (providers whose own customer mails are off).
      if (status === "posted" || status === "alreadyPosted") {
        const { CustomerNoticeRepository, sendsCustomerNotices } =
          await import("../../customer-notice/repository");
        if (sendsCustomerNotices(provider)) {
          await CustomerNoticeRepository.sendDocumentNotice(
            evidenceId,
            provider,
            logger,
          );
        }
      }
      if (isSettledPostStatus(status)) {
        return { kind: "posted", evidenceId, status };
      }
      // Logged here because the webhook and the retry task both pass through.
      // Only a person can open a period, so waiting for one is a failure now,
      // not after the last retry.
      if (status === "periodMissing" || status === "periodClosed") {
        logger.error(
          status === "periodMissing"
            ? "Payment cannot be booked: no accounting period covers its date"
            : "Payment cannot be booked: the accounting period of its date is closed",
          { evidenceId, status },
        );
      } else {
        logger.warn(
          "Verified accounting evidence is waiting for reconciliation",
          {
            evidenceId,
            status,
          },
        );
      }
      return { kind: "postPending", evidenceId, status };
    } catch (error) {
      logger.error("Verified accounting evidence could not be posted", {
        evidenceId,
        error: parseError(error),
      });
      return { kind: "postPending", evidenceId, status: "postingFailed" };
    }
  }

  /**
   * Webhook path: capture and post, and store the delivery for the retry
   * task when that did not finish. A redelivery that finishes closes the row.
   */
  static async captureOnDelivery(
    provider: typeof PaymentProviderValue,
    body: string,
    event: WebhookEvent,
    logger: EndpointLogger,
    locale: CountryLanguage,
    now: Date = new Date(),
  ): Promise<CaptureAttemptResult> {
    const result = await PaymentAccountingCaptureRepository.attempt(
      provider,
      body,
      event,
      logger,
      locale,
    );
    try {
      await PaymentAccountingCaptureRepository.recordDelivery(
        provider,
        event,
        result,
        now,
      );
    } catch (error) {
      logger.error("Payment accounting capture retry could not be stored", {
        provider,
        eventType: event.type,
        eventId: event.id,
        error: parseError(error),
      });
    }
    if (result.kind === "captureMissing") {
      logger.warn("Payment accounting capture deferred to the retry task", {
        provider,
        eventType: event.type,
        eventId: event.id,
      });
    }
    return result;
  }

  static async recordDelivery(
    provider: typeof PaymentProviderValue,
    event: WebhookEvent,
    result: CaptureAttemptResult,
    now: Date,
  ): Promise<void> {
    const table = paymentAccountingCaptureRetries;
    if (result.kind === "notApplicable") {
      return;
    }
    if (result.kind === "posted") {
      await db
        .update(table)
        .set({
          status: "done",
          stage: "post",
          evidenceId: result.evidenceId,
          lastOutcome: result.status,
          updatedAt: now,
        })
        .where(
          and(
            eq(table.provider, provider),
            eq(table.providerEventId, event.id),
            eq(table.status, "pending"),
          ),
        );
      return;
    }
    const next = nextCaptureRetryState({ result, attemptsBefore: 0, now });
    if (next.status === "done") {
      return;
    }
    const lastOutcome =
      result.kind === "postPending" ? result.status : "captureMissing";
    // A redelivery of a row that is already waiting keeps its schedule and
    // attempt count; only its stage and outcome are refreshed.
    await db
      .insert(table)
      .values({
        provider,
        providerEventId: event.id,
        eventType: event.type,
        eventData: event.data,
        stage: next.stage,
        status: next.status,
        evidenceId: next.evidenceId,
        lastOutcome,
        attempts: next.attempts,
        nextAttemptAt: next.nextAttemptAt,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [table.provider, table.providerEventId],
        set: {
          stage: next.stage,
          evidenceId: next.evidenceId,
          lastOutcome,
          updatedAt: now,
        },
        where: eq(table.status, "pending"),
      });
  }

  /** Cron/admin: re-run due captures until the provider ledger has them. */
  static async run(
    data: CaptureRetryRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: CaptureRetryT,
    now: Date = new Date(),
  ): Promise<ResponseType<CaptureRetryResponseOutput>> {
    const table = paymentAccountingCaptureRetries;
    const counts = {
      dueCount: 0,
      postedCount: 0,
      pendingCount: 0,
      abandonedCount: 0,
      dryRunApplied: data.dryRun,
    };
    try {
      if (data.whopPaymentId) {
        const replay = await this.replayWhopSale(
          data.whopPaymentId,
          data.dryRun,
          logger,
          locale,
          now,
        );
        if (!replay) {
          return fail({
            message: t("post.errors.saleNotFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        return success({ ...counts, ...replay });
      }
      if (!(await PaymentAccountingCaptureRepository.captureEnabled())) {
        return success(counts);
      }
      // Only a new offer mapping can post a sale that has none, and that can
      // arrive after the last retry: such a row keeps its daily attempt.
      // Six Whop sales and refunds of 2026-12-20/21 were given up for good
      // before their offer could be mapped (prod Y4tkpvtlAFSSK9V6).
      const dueWhere = and(
        or(
          eq(table.status, "pending"),
          and(
            eq(table.status, "abandoned"),
            eq(table.lastOutcome, "missingMapping"),
          ),
        ),
        lte(table.nextAttemptAt, now),
      );
      if (data.dryRun) {
        const [due] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(table)
          .where(dueWhere);
        return success({ ...counts, dueCount: due?.count ?? 0 });
      }
      const claimed = await db.transaction(async (tx) => {
        const due = await tx
          .select({ id: table.id })
          .from(table)
          .where(dueWhere)
          .orderBy(asc(table.nextAttemptAt))
          .limit(data.limit)
          .for("update", { skipLocked: true });
        if (due.length === 0) {
          return [];
        }
        return tx
          .update(table)
          .set({ nextAttemptAt: new Date(now.getTime() + CLAIM_LEASE_MS) })
          .where(
            inArray(
              table.id,
              due.map(({ id }) => id),
            ),
          )
          .returning();
      });
      counts.dueCount = claimed.length;
      for (const row of claimed) {
        const [webhook] = await db
          .select({ body: paymentWebhooks.data })
          .from(paymentWebhooks)
          .where(eq(paymentWebhooks.providerEventId, row.providerEventId));
        const result: CaptureAttemptResult = webhook
          ? await PaymentAccountingCaptureRepository.attempt(
              row.provider,
              typeof webhook.body === "string"
                ? webhook.body
                : JSON.stringify(webhook.body),
              {
                id: row.providerEventId,
                type: row.eventType,
                data: row.eventData,
              },
              logger,
              locale,
            )
          : { kind: "captureMissing" };
        const next = nextCaptureRetryState({
          result,
          attemptsBefore: row.attempts,
          now,
        });
        const lastOutcome = !webhook
          ? "webhookMissing"
          : result.kind === "posted" || result.kind === "postPending"
            ? result.status
            : result.kind;
        await db
          .update(table)
          .set(
            next.status === "done"
              ? {
                  status: next.status,
                  stage: next.stage,
                  evidenceId: next.evidenceId ?? row.evidenceId,
                  lastOutcome,
                  attempts: row.attempts + 1,
                  updatedAt: now,
                }
              : {
                  status: next.status,
                  stage: next.stage,
                  evidenceId: next.evidenceId ?? row.evidenceId,
                  lastOutcome,
                  attempts: next.attempts,
                  nextAttemptAt: next.nextAttemptAt,
                  updatedAt: now,
                },
          )
          .where(eq(table.id, row.id));
        if (next.status === "done") {
          counts.postedCount++;
        } else if (next.status === "pending") {
          counts.pendingCount++;
        } else {
          counts.abandonedCount++;
          logger.error(
            lastOutcome === "missingMapping"
              ? "Payment accounting waits for an offer mapping; retried daily until it exists"
              : "Payment accounting capture gave up after all retries; book it by hand",
            {
              provider: row.provider,
              eventType: row.eventType,
              eventId: row.providerEventId,
              lastOutcome,
              attempts: next.attempts,
            },
          );
        }
      }
      return success(counts);
    } catch (error) {
      logger.error("Payment accounting capture retry failed", {
        error: parseError(error),
      });
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Backfill one previously verified sale without replaying purchase side effects. */
  private static async replayWhopSale(
    paymentId: string,
    dryRun: boolean,
    logger: EndpointLogger,
    locale: CountryLanguage,
    now: Date,
  ): Promise<Pick<
    CaptureRetryResponseOutput,
    "dueCount" | "postedCount" | "pendingCount"
  > | null> {
    const eventId = `whop_payment_${paymentId}`;
    const [row] = await db
      .select({
        transactionId: paymentTransactions.id,
        eventType: paymentWebhooks.eventType,
        data: paymentWebhooks.data,
        amount: paymentTransactions.amount,
        currency: paymentTransactions.currency,
      })
      .from(paymentWebhooks)
      .innerJoin(
        paymentTransactions,
        and(
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.providerPaymentIntentId, paymentId),
          inArray(paymentTransactions.status, [
            PaymentStatus.SUCCEEDED,
            PaymentStatus.REFUNDED,
          ]),
        ),
      )
      .where(
        and(
          eq(paymentWebhooks.providerEventId, eventId),
          eq(paymentWebhooks.processed, true),
          inArray(paymentWebhooks.eventType, [
            "checkout.session.completed",
            "invoice.paid",
          ]),
        ),
      )
      .limit(1);
    if (!row) {
      return null;
    }
    const body =
      typeof row.data === "string" ? row.data : JSON.stringify(row.data);
    const scope = readVerifiedWhopSaleScope(body);
    if (
      !scope ||
      scope.paymentId !== paymentId ||
      scope.currency !== row.currency ||
      scope.subtotalMinor !== decimalToMinor(row.amount)
    ) {
      return null;
    }
    if (dryRun) {
      return { dueCount: 1, postedCount: 0, pendingCount: 0 };
    }
    if (scope.subscriptionId) {
      const account = await getWhopAccountId();
      if (!account.ok || scope.accountId !== account.data) {
        return null;
      }
      await db
        .update(paymentTransactions)
        .set({
          metadata: sql`COALESCE(${paymentTransactions.metadata}, '{}'::jsonb) ||
            jsonb_build_object('subscriptionId', ${scope.subscriptionId}::text)`,
        })
        .where(
          and(
            eq(paymentTransactions.id, row.transactionId),
            sql`${paymentTransactions.metadata}->>'subscriptionId' IS NULL`,
            sql`EXISTS (
              SELECT 1 FROM ${subscriptions}
              WHERE ${subscriptions.provider} = ${PaymentProvider.WHOP}
                AND ${subscriptions.providerSubscriptionId} = ${scope.subscriptionId}
                AND ${subscriptions.userId} = ${paymentTransactions.userId}
            )`,
          ),
        );
    }
    const result = await this.captureOnDelivery(
      PaymentProvider.WHOP,
      body,
      {
        id: eventId,
        type: row.eventType,
        data: { id: paymentId, payment_intent: paymentId },
      },
      logger,
      locale,
      now,
    );
    return {
      dueCount: 1,
      postedCount: result.kind === "posted" ? 1 : 0,
      pendingCount:
        result.kind === "captureMissing" || result.kind === "postPending"
          ? 1
          : 0,
    };
  }
}
