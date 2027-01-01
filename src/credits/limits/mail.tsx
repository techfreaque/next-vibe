import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { JSX } from "react";

import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { renderInternalMail } from "@/messenger/internal-mail";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { formatCreditAmount } from "@/products/credit-money";

import { USER_CREDIT_LIMITS_ALIAS, USER_LIMITS_PATH } from "./constants";
import { LimitWindow } from "./enum";
import type { LimitRequestOutput } from "./fields";
import { scopedTranslation } from "./i18n";
import type { LimitState } from "./policy";
import { asksText } from "./text";

export interface LimitPerson {
  id: string;
  name: string;
  email: string;
  locale: CountryLanguage;
}

export interface LimitMail {
  subject: string;
  jsx: JSX.Element;
  text?: string;
}

/** To every administrator: who asks, what they used, and where to decide. */
export function limitRequestMail(
  person: LimitPerson,
  request: Pick<LimitRequestOutput, "window" | "amount" | "reason">,
  limits: readonly LimitState[],
  locale: CountryLanguage,
): LimitMail {
  const { t } = scopedTranslation.scopedT(locale);
  const credits = (value: number): string => formatCreditAmount(value, locale);
  const mail = renderInternalMail({
    locale,
    headline: asksText(t, person.name, request, locale),
    figures: [{ label: t("fields.user"), value: person.email }],
    sections: [{ title: t("mail.reason"), paragraphs: [request.reason] }],
    tables: [
      {
        title: t("mail.usage"),
        columns: [t("mail.window"), t("mail.used"), t("mail.limit")],
        rows: limits.map(({ window, used, amount }) => [
          t(window),
          credits(used),
          amount === null ? t("enums.source.none") : credits(amount),
        ]),
      },
    ],
    buttons: [
      {
        label: t("mail.requestButton"),
        href: adminToolUrl(
          coreEnv.NEXT_PUBLIC_APP_URL,
          locale,
          USER_CREDIT_LIMITS_ALIAS,
          { userId: person.id },
        ),
      },
    ],
  });
  return { subject: t("mail.requestSubject", { name: person.name }), ...mail };
}

/** To the person who asked. An empty amount means "no limit from now on". */
export function limitAnswerMail(
  person: LimitPerson,
  answer: {
    approved: boolean;
    window: LimitRequestOutput["window"];
    amount: number | null;
    note: string | null;
  },
): LimitMail {
  const { locale } = person;
  const { t } = scopedTranslation.scopedT(locale);
  const amount =
    answer.amount === null ? "" : formatCreditAmount(answer.amount, locale);
  const subject = !answer.approved
    ? t("mail.declinedSubject")
    : answer.amount === null
      ? t("mail.approvedNone")
      : t(
          answer.window === LimitWindow.DAY
            ? "mail.approvedSubjectDay"
            : answer.window === LimitWindow.WEEK
              ? "mail.approvedSubjectWeek"
              : "mail.approvedSubjectMonth",
          { amount },
        );
  const body = t(answer.approved ? "mail.approvedBody" : "mail.declinedBody");
  return {
    subject,
    jsx: AnswerEmail({ person, title: subject, body, note: answer.note }),
  };
}

function AnswerEmail({
  person: { id, name, email, locale },
  title,
  body,
  note,
}: {
  person: LimitPerson;
  title: string;
  body: string;
  note: string | null;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <EmailTemplate
      locale={locale}
      title={title}
      previewText={body}
      recipientEmail={email}
      tracking={createTrackingContext(locale, undefined, id)}
      showFeedback={false}
    >
      <Text>
        <MailGreeting locale={locale} tone="hello" name={name} />
      </Text>
      <Text>{body}</Text>
      {note && (
        <Section
          style={{
            backgroundColor: "#f9fafb",
            borderRadius: "8px",
            margin: "16px 0",
            padding: "16px",
          }}
        >
          <Text style={{ fontWeight: 600, margin: "0 0 8px" }}>
            {t("mail.noteTitle")}
          </Text>
          <Text
            style={{
              margin: 0,
              overflowWrap: "anywhere",
              whiteSpace: "pre-wrap",
            }}
          >
            {note}
          </Text>
        </Section>
      )}
      <Button
        href={publicLink(USER_LIMITS_PATH, {
          origin: coreEnv.NEXT_PUBLIC_APP_URL,
          reader: locale,
        })}
        style={{
          backgroundColor: "#2563eb",
          borderRadius: "6px",
          color: "#ffffff",
          fontWeight: 600,
          padding: "10px 20px",
        }}
      >
        {t("mail.answerButton")}
      </Button>
    </EmailTemplate>
  );
}
