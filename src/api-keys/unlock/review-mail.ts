/**
 * Mails of the API unlock ID check:
 *  - the review mail to Thea's mailbox: the document photo (and selfie) as
 *    attachments, the account, and the card holder names from our Whop
 *    payments, plus the exact commands to approve or reject. The review
 *    endpoint cleans up the review mailbox after the decision.
 *  - the person-review notice to the ops inbox (the user chose a person over
 *    Thea): the same account and payment details with a link to the web
 *    admin review, never the images (they stay in our database);
 *  - the decision mail to the user, in their own locale.
 * Internal review mail text is English (ops audience, like the cancellation
 * alert); the user mail is translated.
 */

import "server-only";

import { and, desc, eq, inArray, lte, sql } from "drizzle-orm";
import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createElement } from "react";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { getWhopPayment } from "@/payment/providers/whop/api";
import { loadWhopEvidence } from "@/payment/risk/provider-evidence";

import {
  API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
  API_UNLOCK_PERSON_REVIEW_RECIPIENT,
  API_UNLOCK_REVIEW_ALIAS,
  API_UNLOCK_REVIEW_RECIPIENT,
} from "./constants";
import { ApiDecisionEmail } from "./decision-email";
import {
  ApiVerificationKind,
  type ApiVerificationKindValue,
  ApiVerificationReviewer,
  type ApiVerificationReviewerValue,
  ApiVerificationStatus,
  type IdDocumentTypeValue,
} from "./enum";
import type { ApiUnlockT } from "./i18n";

/** Card payments we look up for the holder name (newest first). */
const MAX_PAYMENTS_LOOKED_UP = 5;

export interface UnlockUpload {
  bytes: Buffer;
  mime: string;
  extension: string;
}

export interface CardPaymentDetail {
  provider: string;
  status: string;
  amount: string;
  currency: string;
  createdAt: Date;
  /** Name on the card / billing address from Whop; null = unknown. */
  holderName: string | null;
  card: string | null;
  checks: string | null;
}

/**
 * The account's card payments with the holder name Whop recorded. Whop API
 * failures degrade to "unknown" (the reviewer still sees the payment).
 */
export async function loadCardPaymentDetails(
  userId: string,
  logger: EndpointLogger,
): Promise<CardPaymentDetail[]> {
  const rows = await db
    .select({
      provider: paymentTransactions.provider,
      status: paymentTransactions.status,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      createdAt: paymentTransactions.createdAt,
      paymentId: paymentTransactions.providerPaymentIntentId,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        inArray(paymentTransactions.provider, [
          PaymentProvider.WHOP,
          PaymentProvider.STRIPE,
        ]),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
          PaymentStatus.FAILED,
        ]),
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(MAX_PAYMENTS_LOOKED_UP);

  return Promise.all(
    rows.map(async (row): Promise<CardPaymentDetail> => {
      const base: CardPaymentDetail = {
        provider: row.provider.split(".").pop() ?? row.provider,
        status: row.status.split(".").pop() ?? row.status,
        amount: row.amount,
        currency: row.currency,
        createdAt: row.createdAt,
        holderName: null,
        card: null,
        checks: null,
      };
      if (
        row.provider !== PaymentProvider.WHOP ||
        !row.paymentId?.startsWith("pay_")
      ) {
        return base;
      }
      const payment = await getWhopPayment(row.paymentId);
      if (!payment.ok) {
        // Logged without the payment payload: only the status and reason.
        logger.warn("Whop payment lookup for ID review failed", {
          status: payment.status,
          message: payment.message.slice(0, 200),
        });
        return base;
      }
      const card = payment.data.payment_instrument?.card;
      const issuingCountry =
        formatCountryDisplayName(card?.issuing_country, defaultLocale) || "?";
      const billingCountry =
        formatCountryDisplayName(
          payment.data.billing_address?.country,
          defaultLocale,
        ) || "?";
      return {
        ...base,
        holderName: payment.data.billing_address?.name ?? null,
        card: card
          ? `${card.brand ?? "card"} ****${card.last4 ?? "?"} (issued in ${issuingCountry}, billing country ${billingCountry})`
          : null,
        checks: [
          `3-D Secure ${payment.data.three_ds_verified ? "passed" : "not done"}`,
          `holder name check ${payment.data.verification_checks?.card_holder_name ?? "n/a"}`,
          payment.data.dispute_alerted_at
            ? `DISPUTE ALERT ${payment.data.dispute_alerted_at}`
            : null,
        ]
          .filter((part): part is string => part !== null)
          .join(", "),
      };
    }),
  );
}

/** Show recorded names in the queue without a provider request for every payment. */
export async function loadRecordedCardHolderNames(
  userIds: string[],
): Promise<Map<string, string[]>> {
  const namesByUser = new Map<string, string[]>();
  if (userIds.length === 0) {
    return namesByUser;
  }
  const recent = db
    .select({
      userId: paymentTransactions.userId,
      paymentId: paymentTransactions.providerPaymentIntentId,
      rank: sql<number>`row_number() over (
        partition by ${paymentTransactions.userId}
        order by ${paymentTransactions.createdAt} desc, ${paymentTransactions.id} desc
      )`.as("payment_rank"),
    })
    .from(paymentTransactions)
    .where(
      and(
        inArray(paymentTransactions.userId, [...new Set(userIds)]),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
          PaymentStatus.FAILED,
        ]),
      ),
    )
    .as("recent_card_payments");
  const rows = await db
    .select({ userId: recent.userId, paymentId: recent.paymentId })
    .from(recent)
    .where(lte(recent.rank, MAX_PAYMENTS_LOOKED_UP))
    .orderBy(recent.rank);
  const evidence = await loadWhopEvidence(
    rows.flatMap(({ paymentId }) => (paymentId ? [paymentId] : [])),
  );
  for (const { userId, paymentId } of rows) {
    const name = paymentId
      ? evidence.get(paymentId)?.cardholderName
      : undefined;
    if (name && userId) {
      const names = namesByUser.get(userId) ?? [];
      if (!names.includes(name)) {
        namesByUser.set(userId, [...names, name]);
      }
    }
  }
  return namesByUser;
}

export interface ReviewMailParams {
  verificationId: string;
  kind: typeof ApiVerificationKindValue;
  userId: string;
  email: string;
  accountName: string;
  accountCreatedAt: Date;
  documentType: typeof IdDocumentTypeValue | null;
  /** Null = an appeal without a document. */
  document: UnlockUpload | null;
  selfie: UnlockUpload | null;
  sameDocumentAccounts: number;
  payments: CardPaymentDetail[];
  /** Appeals: the user's message and the reason of the last rejection. */
  appealMessage: string | null;
  lastRejectReason: string | null;
  /** The one-time code the selfie must show; null = no document. */
  selfieCode: string | null;
}

/** Text of the review mail (pure, so the code line is testable). */
export function buildReviewMailLines(params: ReviewMailParams): string[] {
  const short = params.verificationId;
  const appeal = params.kind === ApiVerificationKind.APPEAL;
  return [
    appeal
      ? `Appeal ${short} of an API ID check used to stop credit purchases with stolen cards. The human reviewer reads the message, checks any new photos against the payment details and code, and decides.`
      : `ID check ${short} to stop credit purchases with stolen cards. Thea compares the name on the document with the card holder names below, matches the face in the selfie and checks the code before deciding.`,
    `Account: ${params.email} (name on account: ${params.accountName}), created ${params.accountCreatedAt.toISOString().slice(0, 10)}, user ${params.userId}`,
    ...(appeal
      ? [
          `Last rejection reason: ${params.lastRejectReason?.split(".").pop() ?? "unknown"}`,
          `Message from the user: ${params.appealMessage ?? ""}`,
        ]
      : []),
    params.document
      ? `Document: ${params.documentType?.split(".").pop() ?? "unknown"}${params.selfie ? ", selfie with document and code slip attached" : ", no selfie"}`
      : "Document: none attached",
    ...(params.selfieCode
      ? [
          `Expected code on the handwritten slip: ${params.selfieCode}. The selfie must show the user's face, the document and this exact code; reject (other) if any is missing or the code differs.`,
        ]
      : []),
    ...(params.document
      ? [
          params.sameDocumentAccounts > 0
            ? `WARNING: the same document file was already submitted by ${params.sameDocumentAccounts} other account(s).`
            : "This document file was not submitted by any other account.",
        ]
      : []),
    "Card payments (newest first):",
    ...(params.payments.length === 0
      ? ["  none found"]
      : params.payments.map(
          (p) =>
            `  ${p.createdAt.toISOString().slice(0, 16)} ${p.provider} ${p.status} ${p.amount} ${p.currency}: holder ${p.holderName ?? "unknown"}${p.card ? `, ${p.card}` : ""}${p.checks ? `, ${p.checks}` : ""}`,
        )),
    `Approve: vibe --hermes --thea api-unlock-decide --verificationId=${short} --decision=enums.decision.approve`,
    appeal
      ? `Reject (account stays limited, next appeal possible in 7 days): vibe --hermes --thea api-unlock-decide --verificationId=${short} --decision=enums.decision.reject [--rejectReason=enums.rejectReason.other]`
      : `Reject: vibe --hermes --thea api-unlock-decide --verificationId=${short} --decision=enums.decision.reject --rejectReason=enums.rejectReason.nameMismatch (or unreadable, notAnId, expired, other)`,
    ...(params.document
      ? [
          "Keep the attachments in the review mailbox for this check.",
          "The decision attempts to remove this mail and its attachments from the review mailbox. If cleanup fails, delete the message there yourself.",
        ]
      : ["The decision triggers cleanup of this mailbox."]),
  ];
}

export async function sendReviewMail(
  params: ReviewMailParams,
  logger: EndpointLogger,
): Promise<{ ok: true; messageId: string } | { ok: false; message: string }> {
  const short = params.verificationId;
  const appeal = params.kind === ApiVerificationKind.APPEAL;
  const lines = buildReviewMailLines(params);
  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const { CampaignType } = await import("@/messenger/accounts/enum");
  const attachments = [
    ...(params.document
      ? [
          {
            filename: `id-${short}.${params.document.extension}`,
            content: params.document.bytes,
            contentType: params.document.mime,
          },
        ]
      : []),
    ...(params.selfie
      ? [
          {
            filename: `selfie-${short}.${params.selfie.extension}`,
            content: params.selfie.bytes,
            contentType: params.selfie.mime,
          },
        ]
      : []),
  ];
  const sent = await EmailSendingRepository.sendEmail(
    {
      jsx: createElement(
        "div",
        { style: { fontFamily: "sans-serif", lineHeight: "1.6" } },
        ...lines.map((line, index) =>
          createElement("p", { key: String(index) }, line),
        ),
      ),
      text: lines.join("\n\n"),
      subject: appeal
        ? `API unlock appeal ${short}`
        : `API unlock ID check ${short}`,
      toEmail: API_UNLOCK_REVIEW_RECIPIENT,
      toName: API_UNLOCK_REVIEW_RECIPIENT,
      locale: defaultLocale,
      campaignType: CampaignType.SYSTEM,
      skipRateLimitCheck: true,
      attachments,
    },
    logger,
    defaultLocale,
  );
  if (!sent.success) {
    return { ok: false, message: sent.message };
  }
  return { ok: true, messageId: sent.data.result.messageId };
}

/** Admin review page of pending ID checks (web only; images open there). */
export function personReviewUrl(): string {
  return `${coreClientEnv.NEXT_PUBLIC_APP_URL}/${defaultLocale}/tools/${API_UNLOCK_REVIEW_ALIAS}`;
}

/** Lines after the account and payment details in the person notice. */
export const PERSON_NOTICE_CLOSING_LINES = 3;

/** Text of the person-review notice (pure, testable): no images, a link. */
export function buildPersonReviewNoticeLines(
  params: ReviewMailParams,
): string[] {
  const review = buildReviewMailLines(params);
  // Keep the account, code, duplicate-file and payment lines; drop the AI
  // intro and the CLI/mailbox instructions that belong to Thea's review.
  const firstCommand = review.findIndex((line) => line.startsWith("Approve:"));
  const details = review.slice(
    1,
    firstCommand === -1 ? undefined : firstCommand,
  );
  return [
    `ID check ${params.verificationId} to stop credit purchases with stolen cards. The user asked for a person instead of AI: compare the name on the document with the card holder names below, the face in the selfie with the document photo, and check the code. Thea and no other AI may review or decide it.`,
    ...details,
    `Answer within ${API_UNLOCK_PERSON_REVIEW_MAX_HOURS} h of the submission: the user was told it can take up to ${API_UNLOCK_PERSON_REVIEW_MAX_HOURS} hours.`,
    `Open the photos and decide in the web admin: ${personReviewUrl()}`,
    "The photos are in our database, not attached to this mail. The decision deletes them.",
  ];
}

/** Notifies the ops inbox of an ID check a person reviews. */
export async function sendPersonReviewNotice(
  params: ReviewMailParams,
  logger: EndpointLogger,
): Promise<{ ok: true } | { ok: false; message: string }> {
  return await sendPersonNotice(
    `API unlock ID check for a person ${params.verificationId}`,
    buildPersonReviewNoticeLines(params),
    logger,
  );
}

/** The refund queue already holds the uploads and remains actionable if mail fails. */
export async function sendRefundAppealReviewNotice(
  appealId: string,
  logger: EndpointLogger,
): Promise<void> {
  const subject = `Protective refund appeal ${appealId}`;
  try {
    const result = await sendPersonNotice(
      subject,
      [
        `Review appeal ${appealId} in Payment Risk Appeals. The ID and selfie are available in the admin view and will be deleted when you decide.`,
      ],
      logger,
    );
    if (!result.ok) {
      logger.error("Protective refund review notice failed", { appealId });
    }
  } catch (error) {
    logger.error("Protective refund review notice failed", {
      appealId,
      error: parseError(error).message,
    });
  }
}

async function sendPersonNotice(
  subject: string,
  lines: string[],
  logger: EndpointLogger,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const { CampaignType } = await import("@/messenger/accounts/enum");
  const sent = await EmailSendingRepository.sendEmail(
    {
      jsx: createElement(
        "div",
        { style: { fontFamily: "sans-serif", lineHeight: "1.6" } },
        ...lines.map((line, index) =>
          createElement("p", { key: String(index) }, line),
        ),
      ),
      text: lines.join("\n\n"),
      subject,
      toEmail: API_UNLOCK_PERSON_REVIEW_RECIPIENT,
      toName: API_UNLOCK_PERSON_REVIEW_RECIPIENT,
      locale: defaultLocale,
      campaignType: CampaignType.SYSTEM,
      skipRateLimitCheck: true,
    },
    logger,
    defaultLocale,
  );
  if (!sent.success) {
    return { ok: false, message: sent.message };
  }
  return { ok: true };
}

/** Tells the user how their ID check or appeal was decided, in their locale. */
export async function sendDecisionMail(
  params: {
    email: string;
    name: string;
    locale: CountryLanguage;
    kind: typeof ApiVerificationKindValue;
    /** Who reviewed: Thea (AI) or a person. */
    reviewer: typeof ApiVerificationReviewerValue;
    status:
      | typeof ApiVerificationStatus.APPROVED
      | typeof ApiVerificationStatus.REJECTED;
    documentCleanup: "noDocument" | "confirmed" | "unconfirmed";
    /** Rejected appeals: when the next appeal is possible, formatted. */
    nextAppealAt: string | null;
    url: string;
  },
  t: ApiUnlockT,
  logger: EndpointLogger,
): Promise<void> {
  const approved = params.status === ApiVerificationStatus.APPROVED;
  const appeal = params.kind === ApiVerificationKind.APPEAL;
  const person = params.reviewer === ApiVerificationReviewer.PERSON;
  const cleanup =
    params.documentCleanup === "noDocument"
      ? []
      : [
          params.documentCleanup === "confirmed"
            ? person
              ? t("mail.deletedPerson")
              : t("mail.deleted")
            : person
              ? t("mail.deletionUnconfirmedPerson")
              : t("mail.deletionUnconfirmed"),
        ];
  const resultLines = appeal
    ? approved
      ? [
          t("mail.appealApproved.greeting", { name: params.name }),
          t("mail.appealApproved.body"),
        ]
      : [
          t("mail.appealRejected.greeting", { name: params.name }),
          t("mail.appealRejected.body"),
          t("mail.appealRejected.next", { date: params.nextAppealAt ?? "" }),
        ]
    : approved
      ? [
          t("mail.approved.greeting", { name: params.name }),
          t("mail.approved.body"),
        ]
      : [
          t("mail.rejected.greeting", { name: params.name }),
          t("mail.rejected.body"),
          t("mail.rejected.next"),
        ];
  const notes = [
    appeal
      ? t("mail.appealReview")
      : person
        ? t("mail.idReviewPerson")
        : t("mail.idReview"),
    ...(appeal && params.documentCleanup !== "noDocument"
      ? [t("mail.appealPhotoReview")]
      : []),
    ...cleanup,
  ];
  const cryptoButton = {
    href: new URL(`/${params.locale}/subscription/buy`, params.url).href,
    label: t("mail.cta.crypto"),
  };
  const buttons = approved
    ? [{ href: params.url, label: t("mail.cta.keys") }]
    : appeal
      ? [cryptoButton]
      : [{ href: params.url, label: t("mail.cta.appeal") }, cryptoButton];
  const subject = appeal
    ? approved
      ? t("mail.appealApproved.subject")
      : t("mail.appealRejected.subject")
    : approved
      ? t("mail.approved.subject")
      : t("mail.rejected.subject");
  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const { CampaignType } = await import("@/messenger/accounts/enum");
  const sent = await EmailSendingRepository.sendEmail(
    {
      jsx: ApiDecisionEmail({
        locale: params.locale,
        tracking: createTrackingContext(params.locale),
        recipientEmail: params.email,
        subject,
        lines: resultLines,
        buttons,
        notes,
      }),
      text: [
        ...resultLines,
        ...buttons.map((button) => `${button.label}: ${button.href}`),
        ...notes,
      ].join("\n\n"),
      subject,
      toEmail: params.email,
      toName: params.name,
      locale: params.locale,
      campaignType: CampaignType.SYSTEM,
      skipRateLimitCheck: true,
    },
    logger,
    params.locale,
  );
  if (!sent.success) {
    logger.error("API unlock decision mail failed", { error: sent.message });
  }
}
