/**
 * Newsletter Unsubscribe Email Templates
 * Refactored to separate template from business logic
 */

import { Link } from "@react-email/link";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLocaleDisplayName } from "next-vibe/core/i18n/core/display-names";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { hasPage } from "next-vibe/core/site/has-page";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { ReactElement } from "react";
import { z } from "zod";

import { scopedTranslation as contactTranslation } from "@/contact/i18n";
import { contactClientRepository } from "@/contact/repository-client";
import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import { EmailTemplate } from "../../messenger/providers/email/smtp-client/components/template.email";
import {
  createTrackingContext,
  type TrackingContext,
} from "../../messenger/providers/email/smtp-client/components/tracking_context.email";
import { readNewsletterOperatorFacts } from "../operator-mail-facts";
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

const NEWSLETTER_PATH = "/story/newsletter";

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
        <MailGreeting locale={locale} tone="hello" />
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

      {hasPage(NEWSLETTER_PATH) ? (
        <>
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
              href={publicLink(NEWSLETTER_PATH, {
                origin: coreEnv.NEXT_PUBLIC_APP_URL,
                reader: locale,
              })}
              style={{ color: "#2563eb", fontSize: "14px" }}
            >
              {t("email.unsubscribe.resubscribe_button")}
            </Link>
          </div>
        </>
      ) : null}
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
  source,
  t,
  locale,
  unsubscribedAt,
}: {
  requestData: NewsletterUnsubscribeType;
  requesterLocale?: string;
  source?: { label: string; value: string };
  t: ModuleT;
  locale: CountryLanguage;
  unsubscribedAt: string;
}): ReactElement {
  return renderInternalMail({
    locale,
    headline: t("email.unsubscribe.admin_unsubscribe_notification.message"),
    figures: [
      ...(source ? [source] : []),
      {
        label: t("email.unsubscribe.admin_unsubscribe_notification.email"),
        value: requestData.email,
      },
      {
        label: t("email.unsubscribe.admin_unsubscribe_notification.date"),
        value: unsubscribedAt,
      },
    ],
    buttons: [
      {
        label: t("email.unsubscribe.admin_unsubscribe_notification.trends"),
        href: adminToolUrl(
          coreEnv.NEXT_PUBLIC_APP_URL,
          locale,
          "newsletter-unsubscribes",
        ),
      },
    ],
    details: requesterLocale
      ? [
          {
            label: contactTranslation
              .scopedT(locale)
              .t("email.admin_notification.locale"),
            value: formatLocaleDisplayName(requesterLocale, locale),
          },
        ]
      : [],
  }).jsx;
}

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
  component: ({ props, t, locale }) =>
    AdminUnsubscribeNotificationEmailContent({
      requesterLocale: props.requesterLocale,
      requestData: { email: props.unsubscribedEmail },
      t,
      locale,
      unsubscribedAt: new Date().toLocaleDateString(stableIntlLocale(locale)),
    }),
  exampleProps: {
    requesterLocale: "pl-PL",
    unsubscribedEmail: "unsubscribed@example.com",
  },
  render: async (params) => {
    const { requestData, user } = params;
    const locale = getInternalMailLocale();
    const recipientEmail = contactClientRepository.getSupportEmail(
      params.locale,
    );
    const { t } = scopedTranslation.scopedT(locale);
    const { t: configT } = configScopedTranslation.scopedT(locale);
    try {
      const facts = await readNewsletterOperatorFacts(
        requestData.email,
        locale,
        params.logger,
      );
      return success({
        mailLocale: locale,
        toEmail: recipientEmail,
        toName: configT("appName"),
        subject: t("email.unsubscribe.admin_unsubscribe_notification.subject"),
        leadId: user.leadId,
        jsx: AdminUnsubscribeNotificationEmailContent({
          requesterLocale: params.locale,
          source: facts.source,
          requestData,
          t,
          locale,
          unsubscribedAt: (
            facts.unsubscribedAt ?? new Date()
          ).toLocaleDateString(stableIntlLocale(locale)),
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
