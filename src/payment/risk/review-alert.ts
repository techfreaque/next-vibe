import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import { type InternalMailContent, renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  isProductionMailer,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { paymentTransactions } from "../db";
import { scopedTranslation } from "../i18n";

/** Why a person has to decide on a payment. One alert per payment and reason. */
export type RiskReviewReason = "clearScore" | "issuerFlag";

const claimKeys: Record<RiskReviewReason, string> = {
  clearScore: "riskReviewAlertedAt",
  issuerFlag: "issuerFlagReviewedAt",
};

/** The account's card attempts, scores, blocks and linked accounts. */
export function dossierUrl(
  userId: string,
  locale: CountryLanguage = getInternalMailLocale(),
): string {
  const base = coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  return `${base}/${locale}/ops/payment-risk/${userId}`;
}

/**
 * Ask the ops inboxes to decide on a captured payment that no approved rule
 * refunds on its own. The payment row owns the claim, so webhook redeliveries
 * and later re-scoring send one mail. A mail that did not leave gives the
 * claim back, so the next delivery sends it.
 */
export async function sendRiskReviewAlert(
  input: {
    paymentId: string;
    userId: string;
    reason: RiskReviewReason;
    subject: string;
    content: Pick<InternalMailContent, "headline" | "figures" | "tables" | "sections">;
    action?: string;
  },
  logger: EndpointLogger,
  enabled: boolean = isProductionMailer() && !coreEnv.IS_PREVIEW_MODE,
): Promise<boolean> {
  const [to, ccEmail] = conversionMailRecipients();
  if (!enabled || !to) {
    return false;
  }
  const key = claimKeys[input.reason];
  const payment = paymentTransactions;
  const [claimed] = await db
    .update(payment)
    .set({
      metadata: sql`coalesce(${payment.metadata}, '{}'::jsonb) || jsonb_build_object(${key}::text, now())`,
    })
    .where(
      and(
        eq(payment.id, input.paymentId),
        sql`not (coalesce(${payment.metadata}, '{}'::jsonb) ? ${key}::text)`,
      ),
    )
    .returning({ amount: payment.amount, currency: payment.currency });
  if (!claimed) {
    return false;
  }
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const sent = await sendViaPlatformMailer(
    {
      to,
      ccEmail,
      subject: input.subject,
      ...renderInternalMail({
        locale,
        ...input.content,
        figures: [
          {
            label: t("reviewMail.amount"),
            value: new Intl.NumberFormat(toIntlLocale(locale), {
              style: "currency",
              currency: claimed.currency,
            }).format(Number(claimed.amount)),
          },
          ...(input.content.figures ?? []),
        ],
        ...(input.action ? { action: { title: t("reviewMail.action"), text: input.action } } : {}),
        buttons: [{ label: t("reviewMail.dossier"), href: dossierUrl(input.userId, locale) }],
        details: [{ label: t("reviewMail.account"), value: input.userId.slice(0, 8) }],
      }),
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
