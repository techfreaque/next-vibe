import "server-only";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";

import closeDefinition from "@/messenger/alert-cases/definition";
import {
  type AlertContext,
  type AlertReport,
  type AlertStep,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";
import { MailListFolder } from "@/messenger/system-mailbox/enum";
import inboxDefinition from "@/messenger/system-mailbox/inbox/definition";

import { loadAttemptReportForAlert } from "../attempt-dossier/account-report";
import dossierDefinition from "../attempt-dossier/definition";
import { scopedTranslation as dossierTranslation } from "../attempt-dossier/i18n";
import { attemptReportMail, reportReason } from "../attempt-dossier/report";
import blockDefinition from "../card-block/definition";
import { REVIEW_AUTO_CAPTURE_MS } from "../hold-review/sweep/constants";
import sweepDefinition from "../hold-review/sweep/definition";
import { scopedTranslation as riskTranslation } from "../i18n";
import oversightDefinition from "../oversight/definition";
import { OversightView } from "../oversight/enum";
import refundDefinition from "../protective-refund/definition";
import { scopedTranslation as refundTranslation } from "../protective-refund/i18n";
import { refundReasonText } from "../protective-refund/reason";
import { PAYMENT_RISK_SCORE_MAX } from "../rules";
import { FlaggedBy, PaymentAlertEvent } from "./enum";
import { type PaymentAlertFacts, paymentAlertFactsSchema } from "./facts";
import { scopedTranslation } from "./i18n";
import {
  type AlertPayment,
  customerEmail,
  isPaymentAlertOver,
  loadAlertPayments,
} from "./state";

/** Attempts without a purchase stop being news after a day. */
const METHODS_QUIET_MINUTES = 24 * 60;

type CaseText =
  | "fraudRule"
  | "flagged"
  | "flaggedReturned"
  | "methodsPaid"
  | "methodsUnpaid"
  | "refunded"
  | "refundedUntold"
  | "disputed"
  | "disputeClosed"
  | "held";

async function compose(
  facts: PaymentAlertFacts,
  context: AlertContext,
): Promise<AlertReport> {
  const { locale, logger } = context;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: riskT } = riskTranslation.scopedT(locale);
  const { t: refundT } = refundTranslation.scopedT(locale);
  const { t: dossierT } = dossierTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const dates = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: getDefaultTimezone(locale),
  });
  const money = (amount: number, currency: string): string =>
    new Intl.NumberFormat(intl, { style: "currency", currency }).format(amount);
  /** One figure per currency: different currencies have no sum. */
  const total = (payments: readonly AlertPayment[]): string =>
    [...Map.groupBy(payments, ({ currency }) => currency)]
      .map(([currency, rows]) =>
        money(
          rows.reduce((sum, { amount }) => sum + Number(amount), 0),
          currency,
        ),
      )
      .join(" + ");

  const { userId, event } = facts;
  const [payments, attempts, email] = await Promise.all([
    loadAlertPayments(facts),
    userId ? loadAttemptReportForAlert(userId, logger) : null,
    userId ? customerEmail(userId) : null,
  ]);
  const own = payments.filter(({ id }) => facts.paymentIds.includes(id));
  const solved = context.solvedAt !== null;
  const account = userId?.slice(0, 8) ?? t("deleted");
  const kept = own.filter((payment) => payment.kept);
  const amount =
    event === PaymentAlertEvent.HELD
      ? facts.hold?.money &&
        money(Number(facts.hold.money.amount), facts.hold.money.currency)
      : event === PaymentAlertEvent.REFUNDED
        ? facts.refund &&
          money(Number(facts.refund.total.amount), facts.refund.total.currency)
        : total(kept.length ? kept : own);
  const dueBy = own.find(({ dispute }) => dispute?.open)?.dispute?.dueBy;
  const values = {
    account,
    amount: amount || t("noAmount"),
    count: (kept.length || own.length).toString(),
    returning: (facts.returning?.length ?? 0).toString(),
    minutes: (facts.hold?.sinceMinutes ?? 0).toString(),
    who: facts.flaggedBy ? t(facts.flaggedBy) : t(FlaggedBy.ISSUER),
    hours: (REVIEW_AUTO_CAPTURE_MS / 3_600_000).toString(),
    deadline: dueBy ? dates.format(dueBy) : t("noDeadline"),
  };

  const dossierCall =
    userId && toolCall(dossierDefinition.GET, { userId }, context);
  const dossier: AlertStep | null = dossierCall
    ? {
        title: t("steps.dossier.title"),
        effect: t("steps.dossier.effect"),
        command: dossierCall.command,
        link: { label: t("steps.dossier.link"), href: dossierCall.href },
      }
    : null;
  // One refund is one account.
  const refundCalls = [...Map.groupBy(kept, (payment) => payment.userId)].map(
    ([, rows]) =>
      toolCall(
        refundDefinition.POST,
        { paymentIds: rows.map(({ id }) => id).join(","), reason: t(event) },
        context,
      ),
  );
  const refund: AlertStep = {
    title: t("steps.refund.title", { amount: total(kept) }),
    effect: t("steps.refund.effect"),
    command: refundCalls.map(({ command }) => command).join("\n"),
    link: refundCalls[0] && {
      label: t("steps.refund.link"),
      href: refundCalls[0].href,
    },
  };
  const close = (title: string, effect: string, note: string): AlertStep => {
    const call = toolCall(
      closeDefinition.POST,
      { id: context.caseId, note },
      context,
    );
    return {
      title,
      effect,
      command: call.command,
      link: { label: t("steps.keep.link"), href: call.href },
    };
  };
  const keep = close(
    t("steps.keep.title"),
    t("steps.keep.effect"),
    t("steps.keep.note"),
  );
  const block = userId
    ? ((): AlertStep => {
        const call = (blocked: boolean): ReturnType<typeof toolCall> =>
          toolCall(
            blockDefinition.POST,
            {
              userId,
              blocked,
              reason: t(
                blocked ? "steps.block.reason" : "steps.block.undoReason",
              ),
            },
            context,
          );
        return {
          title: t("steps.block.title"),
          effect: t("steps.block.effect"),
          undo: call(false).command,
          command: call(true).command,
          link: { label: t("steps.block.link"), href: call(true).href },
        };
      })()
    : null;
  const disputeCall = toolCall(
    oversightDefinition.GET,
    { view: OversightView.DISPUTES, search: own[0]?.id },
    context,
  );
  const sweepCall = toolCall(sweepDefinition.POST, { dryRun: false }, context);
  const mailCall =
    email &&
    toolCall(
      inboxDefinition.GET,
      { folder: MailListFolder.SENT, search: email },
      context,
    );

  const steps = ((): (AlertStep | null | "")[] => {
    switch (event) {
      case PaymentAlertEvent.MANY_METHODS:
        return kept.length ? [refund, keep, dossier] : [block, dossier];
      case PaymentAlertEvent.HELD:
        return [
          {
            title: t("steps.sweep.title"),
            effect: t("steps.sweep.effect"),
            command: sweepCall.command,
            link: { label: t("steps.sweep.link"), href: sweepCall.href },
          },
          dossier,
        ];
      case PaymentAlertEvent.DISPUTED:
        return [
          {
            title: t("steps.dispute.title", values),
            effect: t("steps.dispute.effect"),
            command: disputeCall.command,
            link: { label: t("steps.dispute.link"), href: disputeCall.href },
          },
          dossier,
        ];
      case PaymentAlertEvent.REFUNDED:
        return [
          mailCall && {
            title: t("steps.told.title"),
            effect: t("steps.told.effect", { email: email ?? "" }),
            command: mailCall.command,
            link: { label: t("steps.told.link"), href: mailCall.href },
          },
          close(
            t("steps.told.close"),
            t("steps.told.closeEffect"),
            t("steps.told.closeNote"),
          ),
        ];
      default:
        return kept.length ? [refund, keep, dossier] : [dossier];
    }
  })().flatMap((step) => (step ? [step] : []));

  const scored = own.find(({ score }) => score !== null);
  const signals = (scored?.signals ?? [])
    .filter(({ points }) => points > 0)
    .toSorted((a, b) => b.points - a.points)
    .slice(0, 3)
    .map(({ code }) => riskT(code));
  const { refund: returned } = facts;
  const text = ((): CaseText => {
    switch (event) {
      case PaymentAlertEvent.FRAUD_RULE:
        return "fraudRule";
      case PaymentAlertEvent.FLAGGED:
        return kept.length ? "flagged" : "flaggedReturned";
      case PaymentAlertEvent.MANY_METHODS:
        return kept.length ? "methodsPaid" : "methodsUnpaid";
      case PaymentAlertEvent.REFUNDED:
        return returned?.customerTold === false ? "refundedUntold" : "refunded";
      case PaymentAlertEvent.DISPUTED:
        return dueBy === undefined ? "disputeClosed" : "disputed";
      default:
        return "held";
    }
  })();
  const decided =
    solved &&
    text !== "flaggedReturned" &&
    text !== "refunded" &&
    text !== "disputeClosed";
  const mail = attempts?.attempts.length
    ? attemptReportMail(attempts, locale)
    : null;
  return {
    subject: decided
      ? t("cases.decided.subject", values)
      : t(`cases.${text}.subject`, values),
    summary: decided
      ? t("cases.decided.summary", values)
      : t(`cases.${text}.summary`, values),
    effects: [
      { label: t("figures.amount"), value: amount || "" },
      {
        label: t("figures.paid"),
        value: total(payments),
      },
      {
        label: t("figures.attempts"),
        value: attempts?.attempts.length
          ? String(attempts.attempts.length)
          : "",
      },
      {
        label: t("figures.score"),
        value: scored ? `${scored.score} / ${PAYMENT_RISK_SCORE_MAX}` : "",
      },
      {
        label: t("figures.fee"),
        value: returned?.fee
          ? money(Number(returned.fee.amount), returned.fee.currency)
          : "",
      },
      {
        label: t("figures.told"),
        value:
          returned && returned.customerTold !== null
            ? t(returned.customerTold ? "figures.yes" : "figures.no")
            : "",
      },
      {
        label: t("figures.deadline"),
        value: text === "disputed" ? values.deadline : "",
      },
    ].filter(({ value }) => value !== ""),
    cause: {
      text: returned
        ? [
            t(returned.trigger),
            returned.reason && refundReasonText(returned.reason, refundT),
          ]
            .filter(Boolean)
            .join(" ")
        : attempts
          ? reportReason(attempts, dossierT)
          : t(event),
      proof: signals,
    },
    steps: solved ? [] : steps,
    ifNothing: solved ? "" : t(`cases.${text}.ifNothing`, values),
    details: [
      { label: t("figures.account"), value: userId ?? t("deleted") },
      {
        label: t("figures.payments"),
        value: facts.paymentIds.join(", "),
      },
    ].filter(({ value }) => value !== ""),
    tables: mail?.tables,
  };
}

export const paymentAlert = defineAlert({
  schema: paymentAlertFactsSchema,
  tag: "risk review",
  compose,
  isOver: isPaymentAlertOver,
  quietMinutes: ({ event }) =>
    event === PaymentAlertEvent.MANY_METHODS
      ? METHODS_QUIET_MINUTES
      : Number.POSITIVE_INFINITY,
});
