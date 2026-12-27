import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import {
  isProductionMailer,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { paymentTransactions } from "../db";
import { PAYMENT_ATTEMPT_DOSSIER_ALIAS } from "./attempt-dossier/definition";

/** Why a person has to decide on a payment. One alert per payment and reason. */
export type RiskReviewReason = "clearScore" | "issuerFlag";

const claimKeys: Record<RiskReviewReason, string> = {
  clearScore: "riskReviewAlertedAt",
  issuerFlag: "issuerFlagReviewedAt",
};

/** The account's card attempts, scores, blocks and linked accounts. */
export function dossierUrl(userId: string): string {
  const base = coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  return `${base}/${getInternalMailLocale()}/tools/${PAYMENT_ATTEMPT_DOSSIER_ALIAS}?arg.userId=${userId}`;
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
    lines: readonly string[];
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
    .returning({ id: payment.id });
  if (!claimed) {
    return false;
  }
  const sent = await sendViaPlatformMailer(
    {
      to,
      ccEmail,
      subject: input.subject,
      text: [
        ...input.lines,
        `Account: ${input.userId}`,
        `Dossier: ${dossierUrl(input.userId)}`,
      ].join("\n"),
    },
    logger,
    getInternalMailLocale(),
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
