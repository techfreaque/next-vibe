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
 * Operator notices use the operator locale. The decision mail uses the customer locale.
 */

import "server-only";

import { and, desc, eq, inArray, lte, sql } from "drizzle-orm";
import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { EndpointLogger } from "next-vibe/logger/types";

import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { paymentTransactions } from "@/payment/db";
import {
  PaymentProvider,
  PaymentProviderDB,
  PaymentStatus,
  PaymentStatusDB,
} from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { getWhopPayment } from "@/payment/providers/whop/api";
import { OversightView } from "@/payment/risk/oversight/enum";
import { loadWhopEvidence } from "@/payment/risk/provider-evidence";

import {
  API_UNLOCK_APPEAL_COOLDOWN_DAYS,
  API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
  API_UNLOCK_PERSON_REVIEW_RECIPIENT,
  API_UNLOCK_REVIEW_RECIPIENT,
} from "./constants";
import { ApiDecisionEmail } from "./decision-email";
import {
  ApiVerificationKind,
  type ApiVerificationKindValue,
  ApiVerificationRejectReasonDB,
  ApiVerificationReviewer,
  type ApiVerificationReviewerValue,
  ApiVerificationStatus,
  type IdDocumentTypeValue,
} from "./enum";
import { type ApiUnlockT, scopedTranslation } from "./i18n";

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
  const locale = getInternalMailLocale();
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
        formatCountryDisplayName(card?.issuing_country, locale) || "?";
      const billingCountry =
        formatCountryDisplayName(
          payment.data.billing_address?.country,
          locale,
        ) || "?";
      return {
        ...base,
        holderName: payment.data.billing_address?.name ?? null,
        card: card
          ? `${card.brand ?? ""} ****${card.last4 ?? "?"} · ${issuingCountry} → ${billingCountry}`
          : null,
        checks: [
          `3-D Secure: ${payment.data.three_ds_verified ? "✓" : "-"}`,
          `card_holder_name: ${payment.data.verification_checks?.card_holder_name ?? "-"}`,
          payment.data.dispute_alerted_at
            ? `dispute_alerted_at: ${payment.data.dispute_alerted_at}`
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

function buildReviewDetails(
  params: ReviewMailParams,
  locale: CountryLanguage,
): string[] {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: payT } = paymentTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const date = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const timestamp = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const number = new Intl.NumberFormat(intl);
  const rejection = ApiVerificationRejectReasonDB.find(
    (key) => key === params.lastRejectReason,
  );
  return [
    `${payT("anomalyMail.account")}: ${params.email} (${params.accountName}) · ${date.format(params.accountCreatedAt)} · ${params.userId}`,
    ...(params.kind === ApiVerificationKind.APPEAL
      ? [
          `${t("reviewMail.rejectReason")}: ${rejection ? t(rejection) : (params.lastRejectReason ?? "-")}`,
          `${t("reviewMail.message")}: ${params.appealMessage ?? ""}`,
        ]
      : []),
    `${t("reviewMail.document")}: ${
      params.document
        ? [
            params.documentType ? t(params.documentType) : "-",
            t(params.selfie ? "reviewMail.selfie" : "reviewMail.noSelfie"),
          ].join(" · ")
        : t("reviewMail.absent")
    }`,
    ...(params.selfieCode
      ? [t("reviewMail.code", { code: params.selfieCode })]
      : []),
    ...(params.document
      ? [
          params.sameDocumentAccounts > 0
            ? t("reviewMail.duplicates", {
                count: number.format(params.sameDocumentAccounts),
              })
            : t("reviewMail.unique"),
        ]
      : []),
    t("reviewMail.cards"),
    ...(params.payments.length === 0
      ? [t("reviewMail.noCards")]
      : params.payments.map((payment) => {
          const amount = new Intl.NumberFormat(intl, {
            style: "currency",
            currency: payment.currency,
          }).format(Number(payment.amount));
          const provider = PaymentProviderDB.find(
            (key) => key === payment.provider,
          );
          const status = PaymentStatusDB.find((key) => key === payment.status);
          return [
            `${timestamp.format(payment.createdAt)} UTC`,
            provider ? payT(provider) : payment.provider,
            status ? payT(status) : payment.status,
            amount,
            `${t("reviewMail.holder")}: ${payment.holderName ?? "-"}`,
            payment.card,
            payment.checks,
          ]
            .filter(Boolean)
            .join(" · ");
        })),
  ];
}

/** Text of the review mail (pure, so the code line is testable). */
export function buildReviewMailLines(
  params: ReviewMailParams,
  locale: CountryLanguage = defaultLocale,
): string[] {
  const { t } = scopedTranslation.scopedT(locale);
  const appeal = params.kind === ApiVerificationKind.APPEAL;
  const command = `vibe --hermes --thea api-unlock-decide --verificationId=${params.verificationId}`;
  return [
    t("reviewMail.instructions"),
    ...buildReviewDetails(params, locale),
    `${t("reviewMail.approve")}: ${command} --decision=enums.decision.approve`,
    `${t("reviewMail.reject")}: ${command} --decision=enums.decision.reject --rejectReason=enums.rejectReason.${appeal ? "other" : "nameMismatch"}`,
    ...(appeal
      ? [
          t("reviewMail.appealCooldown", {
            days: new Intl.NumberFormat(toIntlLocale(locale)).format(
              API_UNLOCK_APPEAL_COOLDOWN_DAYS,
            ),
          }),
        ]
      : []),
    ...(params.document ? [t("reviewMail.keep")] : []),
    t("reviewMail.cleanup"),
  ];
}

export async function sendReviewMail(
  params: ReviewMailParams,
  logger: EndpointLogger,
): Promise<{ ok: true; messageId: string } | { ok: false; message: string }> {
  const short = params.verificationId;
  const appeal = params.kind === ApiVerificationKind.APPEAL;
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const lines = buildReviewMailLines(params, locale);
  const title = t(appeal ? "reviewMail.appeal" : "reviewMail.check", {
    id: short,
  });
  const button = { label: t("reviewMail.open"), href: personReviewUrl(locale) };
  const mail = renderInternalMail({
    locale,
    headline: title,
    action: { title: "", text: t("reviewMail.instructions") },
    buttons: [button],
    sections: [{ title: "", paragraphs: lines.slice(1) }],
  });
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
      ...mail,
      templateId: "api-unlock-review",
      subject: `[unbottled] ${title}`,
      toEmail: API_UNLOCK_REVIEW_RECIPIENT,
      toName: API_UNLOCK_REVIEW_RECIPIENT,
      locale,
      campaignType: CampaignType.SYSTEM,
      attachments,
    },
    logger,
    locale,
  );
  if (!sent.success) {
    return { ok: false, message: sent.message };
  }
  return { ok: true, messageId: sent.data.result.messageId };
}

/** Admin review page of pending ID checks (web only; images open there). */
export function personReviewUrl(
  locale: CountryLanguage = defaultLocale,
): string {
  return adminToolUrl(
    coreClientEnv.NEXT_PUBLIC_APP_URL,
    locale,
    "api-unlock-review",
  );
}

/** Lines after the account and payment details in the person notice. */
export const PERSON_NOTICE_CLOSING_LINES = 3;

/** Text of the person-review notice (pure, testable): no images, a link. */
export function buildPersonReviewNoticeLines(
  params: ReviewMailParams,
  locale: CountryLanguage = defaultLocale,
): string[] {
  const { t } = scopedTranslation.scopedT(locale);
  return [
    t("reviewMail.personInstructions"),
    ...buildReviewDetails(params, locale),
    t("reviewMail.personTime", {
      hours: new Intl.NumberFormat(toIntlLocale(locale)).format(
        API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
      ),
    }),
    `${t("reviewMail.open")}: ${personReviewUrl(locale)}`,
    t("reviewMail.database"),
  ];
}

/** Notifies the ops inbox of an ID check a person reviews. */
export async function sendPersonReviewNotice(
  params: ReviewMailParams,
  logger: EndpointLogger,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const headline = t("reviewMail.person", { id: params.verificationId });
  const lines = buildPersonReviewNoticeLines(params, locale);
  const due = lines.at(-PERSON_NOTICE_CLOSING_LINES) ?? "";
  return await sendPersonNotice(
    `[unbottled] ${headline}`,
    renderInternalMail({
      locale,
      headline,
      action: {
        title: "",
        text: `${t("reviewMail.personInstructions")} ${due}`,
      },
      buttons: [{ label: t("reviewMail.open"), href: personReviewUrl(locale) }],
      sections: [
        {
          title: "",
          paragraphs: [
            ...lines.slice(1, -PERSON_NOTICE_CLOSING_LINES),
            t("reviewMail.database"),
          ],
        },
      ],
    }),
    logger,
    locale,
  );
}

/** The refund queue already holds the uploads and remains actionable if mail fails. */
export async function sendRefundAppealReviewNotice(
  appealId: string,
  logger: EndpointLogger,
): Promise<void> {
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  try {
    const headline = t("reviewMail.refund", { id: appealId });
    const result = await sendPersonNotice(
      `[unbottled] ${headline}`,
      renderInternalMail({
        locale,
        headline,
        action: {
          title: "",
          text: t("reviewMail.refundDetails", { id: appealId }),
        },
        buttons: [
          {
            label: t("reviewMail.open"),
            href: adminToolUrl(
              coreClientEnv.NEXT_PUBLIC_APP_URL,
              locale,
              "payment-risk-oversight",
              { view: OversightView.REFUND_APPEALS },
            ),
          },
        ],
      }),
      logger,
      locale,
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
  mail: ReturnType<typeof renderInternalMail>,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const { CampaignType } = await import("@/messenger/accounts/enum");
  const sent = await EmailSendingRepository.sendEmail(
    {
      ...mail,
      templateId: "api-unlock-person-review",
      subject,
      toEmail: API_UNLOCK_PERSON_REVIEW_RECIPIENT,
      toName: API_UNLOCK_PERSON_REVIEW_RECIPIENT,
      locale,
      campaignType: CampaignType.SYSTEM,
    },
    logger,
    locale,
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
    href: publicLink("/subscription/buy", {
      origin: params.url,
      reader: params.locale,
    }),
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
      templateId: "api-unlock-decision",
      toEmail: params.email,
      toName: params.name,
      locale: params.locale,
      campaignType: CampaignType.SYSTEM,
    },
    logger,
    params.locale,
  );
  if (!sent.success) {
    logger.error("API unlock decision mail failed", { error: sent.message });
  }
}
