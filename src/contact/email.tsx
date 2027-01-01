import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLocaleDisplayName } from "next-vibe/core/i18n/core/display-names";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { success } from "next-vibe/core/route/response.schema";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
import type { ReactElement, ReactNode } from "react";
import { z } from "zod";

import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import { type TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "./constants";
import type definition from "./definition";
import type { ContactRequest, ContactResponse } from "./definition";
import { ContactPriority, ContactSubject } from "./enum";
import { type ContactT, scopedTranslation } from "./i18n";
import { contactClientRepository } from "./repository-client";
import type { ContactThreadAttachmentSummary } from "./thread-attachment/repository";
import {
  formatTicketRef,
  formatTicketSubjectTag,
  parseTicketRef,
} from "./tickets/constants";

const contactFormPropsSchema = z.object({
  name: z.string(),
  email: z.email(),
  company: z.string().optional(),
  subject: z.string(),
  priority: z.string().optional(),
  message: z.string(),
});

const adminContactPropsSchema = contactFormPropsSchema.extend({
  email: z.email().optional(),
  userId: z.string().optional(),
  leadId: z.string(),
  locale: z.string(),
  page: z.string().optional(),
  contactId: z.string().optional(),
  ticketRef: z.string().optional(),
  ticketUrl: z.string().optional(),
  threadId: z.string().optional(),
  threadTitle: z.string().optional(),
  threadMessageCount: z.number().optional(),
  threadAttachmentId: z.string().optional(),
  threadExpiresAt: z.string().optional(),
});

type ContactFormProps = z.infer<typeof contactFormPropsSchema>;
type AdminContactProps = z.infer<typeof adminContactPropsSchema>;
export type ContactMailRequest = ContactRequest & {
  page?: string;
  contactId?: string;
  /** Ticket the submission opened; adds "[#T-n]" and the ticket link. */
  ticketNumber?: number;
  threadAttachment?: ContactThreadAttachmentSummary;
};

function ContactMessage({
  rows,
  message,
  t,
  heading,
}: {
  rows: [string, ReactNode][];
  message: string;
  t: ContactT;
  heading?: string;
}): ReactElement {
  return (
    <Section
      style={{
        backgroundColor: "#f9fafb",
        padding: "16px",
        borderRadius: "8px",
      }}
    >
      {heading ? (
        <Text style={{ fontWeight: 700, margin: "0 0 8px" }}>{heading}</Text>
      ) : null}
      <table style={{ borderCollapse: "collapse", fontSize: "14px" }}>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th
                scope="row"
                style={{
                  textAlign: "left",
                  verticalAlign: "top",
                  padding: "0 16px 8px 0",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </th>
              <td style={{ verticalAlign: "top", paddingBottom: "8px" }}>
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Text style={{ fontWeight: 700 }}>{t("email.partner.message")}</Text>
      <Text style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
        {message}
      </Text>
    </Section>
  );
}

function contactRows(
  props: Pick<ContactFormProps, "subject" | "priority" | "company">,
  t: ContactT,
): [string, ReactNode][] {
  const subject = isValidEnumValue(ContactSubject, props.subject)
    ? t(props.subject)
    : props.subject;
  const rows: [string, ReactNode][] = [
    [t("email.company.contactSubject"), subject],
  ];
  if (props.priority) {
    const priority = isValidEnumValue(ContactPriority, props.priority)
      ? t(props.priority)
      : props.priority;
    rows.push([t("email.admin_notification.priority"), priority]);
  }
  if (props.company) {
    rows.push([t("email.company.company"), props.company]);
  }
  return rows;
}

function ContactConfirmationEmail({
  props,
  ticketRef,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: ContactFormProps;
  /** "T-n" once the submission opened a ticket. */
  ticketRef?: string;
  t: ContactT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  return (
    <EmailTemplate
      locale={locale}
      title={t("email.user_confirmation.title")}
      previewText={t("email.user_confirmation.previewText")}
      recipientEmail={recipientEmail}
      tracking={tracking}
      showFeedback={false}
    >
      <Text>
        <MailGreeting locale={locale} tone="hello" name={props.name} />
      </Text>
      <Text>{t("email.user_confirmation.confirmation")}</Text>
      <ContactMessage
        heading={t("email.user_confirmation.overviewTitle")}
        rows={[
          ...(ticketRef
            ? ([
                [t("email.user_confirmation.ticketLabel"), ticketRef],
              ] satisfies [string, ReactNode][])
            : []),
          ...contactRows(props, t),
        ]}
        message={props.message}
        t={t}
      />
    </EmailTemplate>
  );
}

function AdminContactEmail({
  props,
  t,
  locale,
}: {
  props: AdminContactProps;
  t: ContactT;
  locale: CountryLanguage;
}): ReactElement {
  const priority =
    props.priority && isValidEnumValue(ContactPriority, props.priority)
      ? t(props.priority)
      : "";
  const subject = isValidEnumValue(ContactSubject, props.subject)
    ? t(props.subject)
    : props.subject;
  return renderInternalMail({
    locale,
    headline: t("email.admin_notification.previewText", {
      name: props.name,
      email: props.email ?? t("email.admin_notification.noEmail"),
    }),
    figures: [
      {
        label: t("email.admin_notification.ticket"),
        value: props.ticketRef ?? "",
      },
      { label: t("form.fields.subject.label"), value: subject },
      { label: t("email.admin_notification.priority"), value: priority },
    ],
    sections: [
      { title: t("form.fields.message.label"), paragraphs: [props.message] },
      ...(props.threadAttachmentId
        ? [
            {
              title: t("email.admin_notification.thread.title"),
              paragraphs: [
                t("email.admin_notification.thread.summary", {
                  title: props.threadTitle ?? "",
                  count: props.threadMessageCount ?? 0,
                }),
                ...(props.threadExpiresAt
                  ? [
                      t("email.admin_notification.thread.retention", {
                        date: props.threadExpiresAt,
                      }),
                    ]
                  : []),
              ],
            },
          ]
        : []),
    ],
    action: {
      title: "",
      text: t("email.admin_notification.reviewBeforeReply"),
    },
    buttons: [
      {
        label: props.ticketUrl
          ? t("email.admin_notification.openTicket")
          : t("email.admin_notification.title"),
        href:
          props.ticketUrl ??
          adminToolUrl(
            coreClientEnv.NEXT_PUBLIC_APP_URL,
            locale,
            "support-tickets-admin",
          ),
      },
      ...(props.userId
        ? [
            {
              label: t("email.admin_notification.userId"),
              href: adminToolUrl(
                coreClientEnv.NEXT_PUBLIC_APP_URL,
                locale,
                "users-view",
                { userId: props.userId },
              ),
            },
          ]
        : []),
    ],
    details: [
      ...(!props.userId
        ? [
            {
              label: t("email.admin_notification.userId"),
              value: t("email.admin_notification.guest"),
            },
          ]
        : []),
      {
        label: t("email.admin_notification.locale"),
        value: formatLocaleDisplayName(props.locale, locale),
      },
      {
        label: t("email.admin_notification.page"),
        value: props.page ?? t("email.admin_notification.pageUnavailable"),
      },
      { label: t("email.admin_notification.leadId"), value: props.leadId },
    ],
  }).jsx;
}

function contactConfirmationSubject(
  ticketNumber: number | undefined,
  t: ContactT,
): string {
  return t("email.user_confirmation.subject", {
    tag:
      ticketNumber === undefined
        ? ""
        : `${formatTicketSubjectTag(ticketNumber)} `,
  });
}

export const contactFormEmailTemplate: EmailTemplateDefinition<
  ContactFormProps,
  typeof scopedTranslation,
  ContactMailRequest,
  ContactResponse,
  undefined,
  typeof definition.POST.allowedRoles
> = {
  scopedTranslation,
  meta: {
    id: "contact-form",
    version: "1.0.1",
    name: "emailTemplates.contactForm.meta.name",
    description: "emailTemplates.contactForm.meta.description",
    category: "emailTemplates.contactForm.meta.category",
    path: "/contact/email.tsx",
    defaultSubject: "email.user_confirmation.subject",
    previewFields: {
      name: {
        type: "text",
        label: "emailTemplates.contactForm.preview.name.label",
        required: true,
      },
      email: {
        type: "email",
        label: "emailTemplates.contactForm.preview.email.label",
        required: true,
      },
      company: {
        type: "text",
        label: "emailTemplates.contactForm.preview.company.label",
      },
      subject: {
        type: "text",
        label: "emailTemplates.contactForm.preview.subject.label",
        required: true,
      },
      priority: {
        type: "text",
        label: "emailTemplates.contactForm.preview.priority.label",
      },
      message: {
        type: "textarea",
        label: "emailTemplates.contactForm.preview.message.label",
        required: true,
        rows: 5,
      },
    },
  },
  schema: contactFormPropsSchema,
  component: ContactConfirmationEmail,
  subject: ({ t }) => contactConfirmationSubject(undefined, t),
  exampleProps: {
    name: "Max Mustermann",
    email: "max@example.com",
    company: "Musterfirma GmbH",
    subject: ContactSubject.HELP_SUPPORT,
    priority: ContactPriority.MEDIUM,
    message: "I would like to know more about your subscription plans.",
  },
  render: (params) => {
    const { requestData, locale, user, tracking } = params;
    const t: typeof params.t = (key, values) => params.t(key, values);
    const { email, name } = requestData;
    if (!email) {
      return success({
        skip: true as const,
        reason: "contact form submitted without an email address",
      });
    }

    return success({
      toEmail: email,
      toName: name,
      subject: contactConfirmationSubject(requestData.ticketNumber, t),
      replyToEmail: contactClientRepository.getSupportEmail(locale),
      leadId: user.leadId,
      jsx: ContactConfirmationEmail({
        props: { ...requestData, email },
        ticketRef:
          requestData.ticketNumber === undefined
            ? undefined
            : formatTicketRef(requestData.ticketNumber),
        t,
        locale,
        recipientEmail: email,
        tracking,
      }),
    });
  },
};

function adminContactSubject(
  props: Pick<AdminContactProps, "name" | "subject" | "ticketRef">,
  t: ContactT,
): string {
  const subject = t("email.admin_notification.subject", {
    name: props.name,
    subject: isValidEnumValue(ContactSubject, props.subject)
      ? t(props.subject)
      : props.subject,
  });
  const ticketNumber = props.ticketRef
    ? parseTicketRef(props.ticketRef)
    : undefined;
  return ticketNumber === undefined
    ? subject
    : `${formatTicketSubjectTag(ticketNumber)} ${subject}`;
}

export const adminContactFormEmailTemplate: EmailTemplateDefinition<
  AdminContactProps,
  typeof scopedTranslation,
  ContactMailRequest,
  ContactResponse,
  undefined,
  typeof definition.POST.allowedRoles
> = {
  scopedTranslation,
  meta: {
    id: "admin-contact-form-notification",
    version: "1.0.1",
    name: "emailTemplates.adminContact.meta.name",
    description: "emailTemplates.adminContact.meta.description",
    category: "emailTemplates.adminContact.meta.category",
    path: "/contact/email.tsx",
    defaultSubject: "email.admin_notification.subject",
    previewFields: {
      name: {
        type: "text",
        label: "emailTemplates.adminContact.preview.name.label",
        required: true,
      },
      email: {
        type: "email",
        label: "emailTemplates.adminContact.preview.email.label",
      },
      subject: {
        type: "text",
        label: "emailTemplates.adminContact.preview.subject.label",
        required: true,
      },
      priority: {
        type: "text",
        label: "emailTemplates.adminContact.preview.priority.label",
      },
      message: {
        type: "textarea",
        label: "emailTemplates.adminContact.preview.message.label",
        required: true,
        rows: 5,
      },
      company: {
        type: "text",
        label: "emailTemplates.adminContact.preview.company.label",
      },
      userId: { type: "text", label: "email.admin_notification.userId" },
      leadId: {
        type: "text",
        label: "email.admin_notification.leadId",
        required: true,
      },
      locale: {
        type: "text",
        label: "email.admin_notification.locale",
        required: true,
      },
      page: { type: "text", label: "email.admin_notification.page" },
    },
  },
  schema: adminContactPropsSchema,
  subject: ({ props, t }) => adminContactSubject(props, t),
  component: AdminContactEmail,
  exampleProps: {
    name: "Max Mustermann",
    email: "max@example.com",
    subject: ContactSubject.GENERAL_INQUIRY,
    priority: ContactPriority.HIGH,
    message: "I would like to know more about your subscription plans.",
    company: "Acme Corp",
    userId: "example-user-id-123",
    leadId: "example-lead-id-456",
    locale: "en-US",
    ticketRef: "T-42",
    page: "/en-US/help",
  },
  render: (params) => {
    const { requestData, locale: requesterLocale, user } = params;
    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const toEmail = CONTACT_NOTIFICATION_RECIPIENTS[0];
    const { t: configT } = configScopedTranslation.scopedT(locale);
    return success({
      mailLocale: locale,
      toEmail,
      toName: configT("appName"),
      subject: adminContactSubject(
        {
          name: requestData.name,
          subject: requestData.subject,
          ticketRef:
            requestData.ticketNumber === undefined
              ? undefined
              : formatTicketRef(requestData.ticketNumber),
        },
        t,
      ),
      replyToEmail: requestData.email || undefined,
      leadId: user.leadId,
      jsx: AdminContactEmail({
        props: {
          name: requestData.name,
          subject: requestData.subject,
          priority: requestData.priority,
          message: requestData.message,
          page: requestData.page,
          email: requestData.email || undefined,
          userId: user.id,
          leadId: user.leadId,
          locale: requesterLocale,
          contactId: requestData.contactId,
          ticketRef:
            requestData.ticketNumber === undefined
              ? undefined
              : formatTicketRef(requestData.ticketNumber),
          ticketUrl:
            requestData.ticketNumber === undefined
              ? undefined
              : adminToolUrl(
                  coreClientEnv.NEXT_PUBLIC_APP_URL,
                  locale,
                  "support-ticket-admin",
                  { ticketId: formatTicketRef(requestData.ticketNumber) },
                ),
          threadId: requestData.threadAttachment?.threadId,
          threadTitle: requestData.threadAttachment?.title,
          threadMessageCount: requestData.threadAttachment?.messageCount,
          threadAttachmentId: requestData.threadAttachment?.attachmentId,
          threadExpiresAt:
            requestData.threadAttachment?.expiresAt.toLocaleDateString(
              stableIntlLocale(locale),
              { timeZone: "UTC" },
            ),
        },
        t,
        locale,
      }),
    });
  },
};
