/**
 * Newsletter Unsubscribe Email Templates
 * Refactored to separate template from business logic
 */

import { Button } from "@react-email/button";
import { Hr } from "@react-email/hr";
import { Link } from "@react-email/link";
import { Section } from "@react-email/section";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { ReactElement } from "react";
import { z } from "zod";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { contactClientRepository } from "@/contact/repository-client";
import { configScopedTranslation } from "@/env/i18n";
import { InternalMailRequesterLocale } from "@/messenger/providers/email/smtp-client/components/internal-mail-requester-locale.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import { EmailTemplate } from "../../messenger/providers/email/smtp-client/components/template.email";
import {
  createTrackingContext,
  type TrackingContext,
} from "../../messenger/providers/email/smtp-client/components/tracking_context.email";
import type definition from "./definition";
import {
  type UnsubscribePostRequestOutput as NewsletterUnsubscribeType,
  type UnsubscribePostResponseOutput as NewsletterUnsubscribeResponseType,
} from "./definition";
import { scopedTranslation } from "./i18n";

type ModuleT = ReturnType<typeof scopedTranslation.scopedT>["t"];

// ============================================================================
// TEMPLATE DEFINITION (Pure Component + Schema + Metadata)
// ============================================================================

const newsletterUnsubscribePropsSchema = z.object({
  email: z.email(),
});

type NewsletterUnsubscribeProps = z.infer<
  typeof newsletterUnsubscribePropsSchema
>;

function NewsletterUnsubscribeEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: NewsletterUnsubscribeProps;
  t: ModuleT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  return (
    <EmailTemplate
      locale={locale}
      title={t("email.unsubscribe.title")}
      previewText={t("email.unsubscribe.preview")}
      recipientEmail={recipientEmail}
      tracking={tracking}
      showFeedback={false}
    >
      <div
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "16px",
        }}
      >
        {t("email.unsubscribe.greeting")}
      </div>

      <div
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "16px",
        }}
      >
        {t("email.unsubscribe.confirmation", {
          email: props.email,
        })}
      </div>

      <div
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "24px",
        }}
      >
        {t("email.unsubscribe.resubscribe_info")}
      </div>

      <div style={{ textAlign: "center", marginTop: "8px" }}>
        <Link
          href={`${coreEnv.NEXT_PUBLIC_APP_URL}/${locale}/story/newsletter`}
          style={{ color: "#2563eb", fontSize: "14px" }}
        >
          {t("email.unsubscribe.resubscribe_button")}
        </Link>
      </div>
    </EmailTemplate>
  );
}

// Template Definition Export
export const newsletterUnsubscribeEmailTemplate: EmailTemplateDefinition<
  NewsletterUnsubscribeProps,
  typeof scopedTranslation,
  NewsletterUnsubscribeType,
  NewsletterUnsubscribeResponseType,
  undefined,
  typeof definition.POST.allowedRoles
> = {
  meta: {
    id: "newsletter-unsubscribe",
    version: "1.0.0",
    name: "emailTemplates.unsubscribe.name",
    description: "emailTemplates.unsubscribe.description",
    category: "emailTemplates.unsubscribe.category",
    path: "/newsletter/unsubscribe/email.tsx",
    defaultSubject: "email.unsubscribe.subject",
    previewFields: {
      email: {
        type: "email",
        label: "emailTemplates.unsubscribe.preview.email.label",
        description: "emailTemplates.unsubscribe.preview.email.description",
        defaultValue: "max@example.com",
        required: true,
      },
    },
  },
  scopedTranslation,
  schema: newsletterUnsubscribePropsSchema,
  component: NewsletterUnsubscribeEmail,
  exampleProps: {
    email: "max@example.com",
  },
  render: (params) => {
    const { requestData, locale, user } = params;
    const t: typeof params.t = (key, values) => params.t(key, values);
    try {
      return success({
        toEmail: requestData.email,
        toName: requestData.email,
        subject: t("email.unsubscribe.subject"),
        leadId: user.leadId,
        jsx: newsletterUnsubscribeEmailTemplate.component({
          props: { email: requestData.email },
          t,
          locale,
          recipientEmail: requestData.email,
          tracking: createTrackingContext(locale),
        }),
      });
    } catch {
      return fail({
        message: t("errors.email_generation_failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  },
};

// ============================================================================
// ADMIN NOTIFICATION TEMPLATE (Component - Not Registered)
// ============================================================================

function AdminUnsubscribeNotificationEmailContent({
  requestData,
  requesterLocale,
  t,
  locale,
  recipientEmail,
  unsubscribedAt,
}: {
  requestData: NewsletterUnsubscribeType;
  requesterLocale?: string;
  t: ModuleT;
  locale: CountryLanguage;
  recipientEmail: string;
  unsubscribedAt: string;
}): ReactElement {
  const tracking = createTrackingContext(locale);

  return (
    <EmailTemplate
      locale={locale}
      title={t("email.unsubscribe.admin_unsubscribe_notification.title")}
      previewText={t(
        "email.unsubscribe.admin_unsubscribe_notification.preview",
      )}
      recipientEmail={recipientEmail}
      tracking={tracking}
    >
      <div
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "16px",
        }}
      >
        {t("email.unsubscribe.admin_unsubscribe_notification.message")}
      </div>

      <Hr style={{ borderColor: "#e5e7eb", margin: "16px 0" }} />

      <div
        style={{
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#4b5563",
          marginBottom: "8px",
        }}
      >
        <strong>
          {t("email.unsubscribe.admin_unsubscribe_notification.email")}:
        </strong>{" "}
        {requestData.email}
      </div>

      <div
        style={{
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#4b5563",
          marginBottom: "8px",
        }}
      >
        <strong>
          {t("email.unsubscribe.admin_unsubscribe_notification.date")}:
        </strong>{" "}
        {unsubscribedAt}
      </div>

      {requesterLocale && (
        <InternalMailRequesterLocale
          requesterLocale={requesterLocale}
          locale={locale}
        />
      )}
      <Hr style={{ borderColor: "#e5e7eb", margin: "16px 0" }} />

      <Section style={{ textAlign: "center", marginTop: "24px" }}>
        <Button
          href={`${coreEnv.NEXT_PUBLIC_APP_URL}/${locale}/tools?q=newsletter`}
          style={{
            backgroundColor: "#2563eb",
            borderRadius: "6px",
            color: "#ffffff",
            fontSize: "14px",
            padding: "10px 20px",
            textDecoration: "none",
            display: "inline-block",
          }}
        >
          {t("email.unsubscribe.admin_unsubscribe_notification.view_dashboard")}
        </Button>
      </Section>
    </EmailTemplate>
  );
}

// ============================================================================
// ADMIN NOTIFICATION TEMPLATE
// ============================================================================

const adminNewsletterUnsubscribePropsSchema = z.object({
  unsubscribedEmail: z.email(),
  requesterLocale: z.string().optional(),
});

type AdminNewsletterUnsubscribeProps = z.infer<
  typeof adminNewsletterUnsubscribePropsSchema
>;

export const adminNewsletterUnsubscribeEmailTemplate: EmailTemplateDefinition<
  AdminNewsletterUnsubscribeProps,
  typeof scopedTranslation,
  NewsletterUnsubscribeType,
  NewsletterUnsubscribeResponseType,
  undefined,
  typeof definition.POST.allowedRoles
> = {
  meta: {
    id: "newsletter-unsubscribe-admin",
    version: "1.0.0",
    name: "emailTemplates.unsubscribe.name",
    description: "emailTemplates.unsubscribe.description",
    category: "emailTemplates.unsubscribe.category",
    path: "/newsletter/unsubscribe/email.tsx",
    defaultSubject: "email.unsubscribe.admin_unsubscribe_notification.subject",
    previewFields: {
      unsubscribedEmail: {
        type: "email",
        label: "emailTemplates.unsubscribe.preview.email.label",
        defaultValue: "unsubscribed@example.com",
        required: true,
      },
    },
  },
  scopedTranslation,
  schema: adminNewsletterUnsubscribePropsSchema,
  component: ({ props, t, locale, recipientEmail }) =>
    AdminUnsubscribeNotificationEmailContent({
      requesterLocale: props.requesterLocale,
      requestData: { email: props.unsubscribedEmail },
      t,
      locale,
      recipientEmail,
      unsubscribedAt: new Date().toLocaleDateString(stableIntlLocale(locale)),
    }),
  exampleProps: {
    requesterLocale: "pl-PL",
    unsubscribedEmail: "unsubscribed@example.com",
  },
  render: (params) => {
    const { requestData, user } = params;
    const locale = getInternalMailLocale();
    const recipientEmail = contactClientRepository.getSupportEmail(
      params.locale,
    );
    const { t } = scopedTranslation.scopedT(locale);
    const { t: configT } = configScopedTranslation.scopedT(locale);
    try {
      return success({
        mailLocale: locale,
        toEmail: recipientEmail,
        toName: configT("appName"),
        subject: t("email.unsubscribe.admin_unsubscribe_notification.subject"),
        leadId: user.leadId,
        jsx: AdminUnsubscribeNotificationEmailContent({
          requesterLocale: params.locale,
          requestData,
          t,
          locale,
          recipientEmail,
          unsubscribedAt: new Date().toLocaleDateString(
            stableIntlLocale(locale),
          ),
        }),
      });
    } catch {
      return fail({
        message: t("errors.email_generation_failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  },
};
