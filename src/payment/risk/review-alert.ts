import "server-only";

import { and, eq, gte, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import {
  type InternalMailContent,
  renderInternalMail,
} from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  isProductionMailer,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { paymentTransactions } from "../db";
import { scopedTranslation } from "../i18n";
import { loadAttemptReportMail } from "./attempt-dossier/account-report";
import { METHOD_REVIEW_WINDOW_MS } from "./attempt-rules";
import type { WhopMethodAttempt } from "./whop-attempts";

/** Why a person has to decide on a payment. One alert per payment and reason. */
export type RiskReviewReason = "clearScore" | "issuerFlag" | "methodVelocity";

const claimKeys: Record<RiskReviewReason, string> = {
  clearScore: "riskReviewAlertedAt",
  issuerFlag: "issuerFlagReviewedAt",
  methodVelocity: "methodVelocityAlertedAt",
};

const reviewSubjectTags: Record<RiskReviewReason, string> = {
  clearScore: "[clear-score]",
  issuerFlag: "[issuer-flag]",
  methodVelocity: "[payment-methods]",
};

/** The account's card attempts, scores, blocks and linked accounts. */
export function dossierUrl(
  userId: string,
  locale: CountryLanguage = getInternalMailLocale(),
): string {
  const base = coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  return adminToolUrl(base, locale, "payment-attempt-dossier", { userId });
}

interface RiskReviewAlertInput {
  paymentId: string;
  userId: string;
  reason: RiskReviewReason;
  subject: string;
  content: Pick<
    InternalMailContent,
    "headline" | "figures" | "tables" | "sections"
  >;
  action?: string;
  /** The delivery being handled, which may not be stored yet. */
  current?: WhopMethodAttempt;
}

export function composeRiskReviewAlertMail(
  input: RiskReviewAlertInput,
  payment: { amount: string; currency: string },
  locale: CountryLanguage,
  report: Awaited<ReturnType<typeof loadAttemptReportMail>> = null,
): ReturnType<typeof renderInternalMail> & { subject: string } {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    subject: `[risk review] ${reviewSubjectTags[input.reason]} ${input.subject}`,
    ...renderInternalMail({
      locale,
      ...input.content,
      tables: [...(report?.tables ?? []), ...(input.content.tables ?? [])],
      figures: [
        ...(report?.figures ?? []),
        {
          label: t("reviewMail.amount"),
          value: new Intl.NumberFormat(toIntlLocale(locale), {
            style: "currency",
            currency: payment.currency,
          }).format(Number(payment.amount)),
        },
        ...(input.content.figures ?? []),
      ],
      action: {
        title: t("reviewMail.action"),
        text: input.action ?? t("reviewMail.verifyOutcome"),
      },
      buttons: [
        {
          label: t("reviewMail.dossier"),
          href: dossierUrl(input.userId, locale),
        },
      ],
      details: [
        { label: t("reviewMail.payment"), value: input.paymentId },
        {
          label: t("reviewMail.account"),
          value:
            input.reason === "methodVelocity"
              ? input.userId
              : input.userId.slice(0, 8),
        },
      ],
    }),
  };
}

/**
 * Ask the ops inboxes to decide on a captured payment that no approved rule
 * refunds on its own. The payment row owns the claim, so webhook redeliveries
 * and later re-scoring send one mail. A mail that did not leave gives the
 * claim back, so the next delivery sends it.
 */
export async function sendRiskReviewAlert(
  input: RiskReviewAlertInput,
  logger: EndpointLogger,
  enabled: boolean = isProductionMailer() && !coreEnv.IS_PREVIEW_MODE,
): Promise<boolean> {
  const [to, ccEmail] = conversionMailRecipients();
  if (!enabled || !to) {
    return false;
  }
  const key = claimKeys[input.reason];
  const payment = paymentTransactions;
  const claimed = await db.transaction(async (tx) => {
    if (input.reason === "methodVelocity") {
      // Different provider events on one account can reach the same window
      // concurrently, even when they belong to separate checkout rows.
      await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.userId))
        .for("no key update");
      const [recent] = await tx
        .select({ id: payment.id })
        .from(payment)
        .where(
          and(
            eq(payment.userId, input.userId),
            gte(
              sql`(${payment.metadata}->>${key}::text)::timestamptz`,
              new Date(Date.now() - METHOD_REVIEW_WINDOW_MS).toISOString(),
            ),
          ),
        )
        .limit(1);
      if (recent) {
        return undefined;
      }
    }
    const [row] = await tx
      .update(payment)
      .set({
        metadata: sql`coalesce(${payment.metadata}, '{}'::jsonb) || jsonb_build_object(${key}::text, now())`,
      })
      .where(
        and(
          eq(payment.id, input.paymentId),
          input.reason === "methodVelocity"
            ? eq(payment.userId, input.userId)
            : sql`not (coalesce(${payment.metadata}, '{}'::jsonb) ? ${key}::text)`,
        ),
      )
      .returning({ amount: payment.amount, currency: payment.currency });
    return row;
  });
  if (!claimed) {
    return false;
  }
  const locale = getInternalMailLocale();
  const report = await loadAttemptReportMail(
    input.userId,
    locale,
    logger,
    input.current,
  );
  const sent = await sendViaPlatformMailer(
    {
      to,
      ccEmail,
      ...composeRiskReviewAlertMail(input, claimed, locale, report),
    },
    logger,
    locale,
  );
  if (sent.deferred) {
    await db
      .update(payment)
      .set({ metadata: sql`${payment.metadata} - ${key}::text` })
      .where(eq(payment.id, input.paymentId));
  }
  if (!sent.ok) {
    logger.error("Payment review alert could not be confirmed", {
      paymentId: input.paymentId,
      reason: input.reason,
      detail: sent.detail,
    });
  }
  return sent.ok;
}
