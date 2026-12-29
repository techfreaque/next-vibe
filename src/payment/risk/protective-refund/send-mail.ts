import "server-only";

import { and, asc, eq, isNotNull, isNull } from "drizzle-orm";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountCorrespondenceLocale } from "@/contact/tickets/requester-locale";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { paymentTransactions } from "../../db";
import { PaymentProvider } from "../../enum";
import { buildProtectiveRefundAppealPath } from "../appeal/constants";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
  protectiveRefundPayments,
} from "./db";
import { ProtectiveRefundEmail, type RefundMailAmount } from "./email";
import type { ProtectiveRefundResult } from "./engine";
import { scopedTranslation } from "./i18n";

export type RefundNotice = "pending" | "sent" | "unconfirmed";

async function sendCaseOpsMail(
  caseId: string,
  notice: RefundNotice,
  logger: EndpointLogger,
): Promise<void> {
  const { sendReversalOpsMail } = await import("../../refund/ops-mail");
  await sendReversalOpsMail({ kind: "protective", caseId }, notice, logger);
}

/** An uncertain SMTP attempt keeps its claim so another request cannot send a duplicate. */
export async function sendProtectiveRefundNotice(
  caseId: string,
  userId: string,
  refunds: readonly RefundMailAmount[],
  logger: EndpointLogger,
): Promise<RefundNotice> {
  if (refunds.length === 0) {
    return "pending";
  }
  let ownedNotice: RefundNotice | null = null;
  try {
    const [buyer] = await db
      .select({ locale: users.locale, email: users.email })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!buyer?.email) {
      return "pending";
    }
    const [endedMembership] = await db
      .select({ id: protectiveRefundMemberships.id })
      .from(protectiveRefundMemberships)
      .where(
        and(
          eq(protectiveRefundMemberships.caseId, caseId),
          eq(protectiveRefundMemberships.status, "canceled"),
        ),
      )
      .limit(1);
    const [crypto] = await db
      .select({ id: paymentTransactions.id })
      .from(protectiveRefundPayments)
      .innerJoin(
        paymentTransactions,
        eq(paymentTransactions.id, protectiveRefundPayments.paymentId),
      )
      .where(
        and(
          eq(protectiveRefundPayments.caseId, caseId),
          eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        ),
      )
      .limit(1);
    const cardOnly = !crypto;
    const locale = await accountCorrespondenceLocale(
      userId,
      buyer.locale,
      logger,
    );
    const [claimed] = await db
      .update(protectiveRefundCases)
      .set({ mailClaimedAt: new Date() })
      .where(
        and(
          eq(protectiveRefundCases.id, caseId),
          eq(protectiveRefundCases.userId, userId),
          isNull(protectiveRefundCases.mailClaimedAt),
          isNull(protectiveRefundCases.mailSentAt),
        ),
      )
      .returning({ id: protectiveRefundCases.id });
    if (!claimed) {
      const [prior] = await db
        .select({ sentAt: protectiveRefundCases.mailSentAt })
        .from(protectiveRefundCases)
        .where(
          and(
            eq(protectiveRefundCases.id, caseId),
            eq(protectiveRefundCases.userId, userId),
          ),
        )
        .limit(1);
      if (prior?.sentAt) {
        // The customer notice may predate the ops mail or a process interruption.
        await sendCaseOpsMail(caseId, "sent", logger);
        return "sent";
      }
      return "unconfirmed";
    }
    ownedNotice = "unconfirmed";
    const { email } = buyer;
    const { t } = scopedTranslation.scopedT(locale);
    const result = await sendViaPlatformMailer(
      {
        to: email,
        subject: t(cardOnly ? "email.subject" : "email.paymentSubject"),
        replyToEmail: PLATFORM_SENDER,
        jsx: ProtectiveRefundEmail({
          locale,
          recipientEmail: email,
          tracking: createTrackingContext(locale),
          cryptoUrl: new URL(
            `/${locale}/subscription/buy`,
            envClient.NEXT_PUBLIC_APP_URL,
          ).href,
          appealUrl: new URL(
            buildProtectiveRefundAppealPath(locale, caseId),
            envClient.NEXT_PUBLIC_APP_URL,
          ).href,
          refunds,
          endedPlan: !!endedMembership,
          cardOnly,
        }),
      },
      logger,
      locale,
    );
    if (result.deferred) {
      // Nothing left the app (prod 2026-12-21 08:12: the sixth notice to one
      // mail provider in a minute was held by the send pace and never sent).
      // Give the claim back: the resume task sends the notice on its next run.
      await db
        .update(protectiveRefundCases)
        .set({ mailClaimedAt: null })
        .where(eq(protectiveRefundCases.id, caseId));
      ownedNotice = null;
      return "pending";
    }
    if (!result.ok) {
      logger.error("Protective refund notice could not be confirmed", {
        caseId,
        detail: result.detail,
      });
      return "unconfirmed";
    }
    await db
      .update(protectiveRefundCases)
      .set({ mailSentAt: new Date() })
      .where(eq(protectiveRefundCases.id, caseId));
    ownedNotice = "sent";
    return "sent";
  } catch (error) {
    logger.error("Protective refund notice failed", {
      caseId,
      error: parseError(error),
    });
    return "unconfirmed";
  } finally {
    // The owner knows whether customer SMTP succeeded. A concurrent caller
    // sees the outstanding claim and must not send an earlier ops verdict.
    if (ownedNotice) {
      await sendCaseOpsMail(caseId, ownedNotice, logger);
    }
  }
}

export async function maybeSendCompletedProtectiveRefund(
  result: ProtectiveRefundResult,
  logger: EndpointLogger,
): Promise<RefundNotice> {
  const { caseId, userId, payments, complete } = result;
  const amounts = payments.flatMap(({ amountMinor, currency }) =>
    amountMinor && currency ? [{ amountMinor, currency }] : [],
  );
  const notice =
    complete && amounts.length === payments.length
      ? await sendProtectiveRefundNotice(caseId, userId, amounts, logger)
      : "pending";
  if (notice === "pending") {
    await sendCaseOpsMail(caseId, notice, logger);
  }
  return notice;
}

/** Send the notices of finished cases that no run has sent yet (deferred). */
export async function sendDeferredProtectiveRefundNotices(
  limit: number,
  logger: EndpointLogger,
): Promise<number> {
  const cases = await db
    .select({
      id: protectiveRefundCases.id,
      userId: protectiveRefundCases.userId,
    })
    .from(protectiveRefundCases)
    .where(
      and(
        isNotNull(protectiveRefundCases.completedAt),
        isNotNull(protectiveRefundCases.userId),
        isNull(protectiveRefundCases.mailClaimedAt),
        isNull(protectiveRefundCases.mailSentAt),
      ),
    )
    .orderBy(asc(protectiveRefundCases.completedAt))
    .limit(limit);
  let sent = 0;
  for (const { id, userId } of cases) {
    if (!userId) {
      continue;
    }
    const payments = await db
      .select({
        amountMinor: protectiveRefundPayments.confirmedAmountMinor,
        currency: protectiveRefundPayments.confirmedCurrency,
      })
      .from(protectiveRefundPayments)
      .where(eq(protectiveRefundPayments.caseId, id));
    const refunds = payments.flatMap(({ amountMinor, currency }) =>
      amountMinor && currency ? [{ amountMinor, currency }] : [],
    );
    if (
      refunds.length === payments.length &&
      (await sendProtectiveRefundNotice(id, userId, refunds, logger)) === "sent"
    ) {
      sent += 1;
    }
  }
  return sent;
}
