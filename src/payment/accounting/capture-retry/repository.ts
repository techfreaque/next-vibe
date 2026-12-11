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

import { and, asc, eq, inArray, lte, sql } from "drizzle-orm";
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

import { paymentWebhooks } from "../../db";
import type { PaymentProviderValue } from "../../enum";
import type { WebhookEvent } from "../../providers/types";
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
      const { captureVerifiedAccountingEvidence } =
        await import("../capture");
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
      return isSettledPostStatus(status)
        ? { kind: "posted", evidenceId, status }
        : { kind: "postPending", evidenceId, status };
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
    } else if (result.kind === "postPending") {
      logger.warn(
        "Verified accounting evidence is waiting for reconciliation",
        {
          evidenceId: result.evidenceId,
          status: result.status,
        },
      );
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
      if (!(await PaymentAccountingCaptureRepository.captureEnabled())) {
        return success(counts);
      }
      const dueWhere = and(
        eq(table.status, "pending"),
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
            "Payment accounting capture gave up after all retries; book it by hand",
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
}
