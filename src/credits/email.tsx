/**
 * Credit Pack Email Templates
 * User confirmation + admin notification
 */

import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text as Span } from "@react-email/text";
import { eq } from "drizzle-orm";
import type { UndefinedType } from "next-vibe/core/definition/common.schema";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import type { UserRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import type { ReactElement } from "react";
import { z } from "zod";

import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import {
  createTrackingContext,
  type TrackingContext,
} from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import type {
  AdminAddCreditsPostRequestOutput,
  AdminAddCreditsPostResponseOutput,
} from "./admin-add/definition";
import type { CreditsT } from "./i18n";
import { scopedTranslation } from "./i18n";

// ============================================================================
// SCHEMA
// ============================================================================

const creditPackEmailPropsSchema = z.object({
  privateName: z.string(),
  userId: z.string(),
  leadId: z.string(),
  credits: z.number(),
  userEmail: z.email(),
});

type CreditPackEmailProps = z.infer<typeof creditPackEmailPropsSchema>;

// ============================================================================
// COMPONENT
// ============================================================================

function CreditPackUserEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: CreditPackEmailProps;
  t: CreditsT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  const { t: globalT } = configScopedTranslation.scopedT(locale);
  const appName = globalT("appName");
  const userTracking = createTrackingContext(
    locale,
    props.leadId,
    props.userId,
  );

  return (
    <EmailTemplate
      locale={locale}
      title={t("email.creditPack.user.title")}
      previewText={t("email.creditPack.user.previewText", {
        credits: props.credits.toLocaleString(stableIntlLocale(locale)),
      })}
      recipientEmail={recipientEmail}
      tracking={userTracking}
    >
      <Span
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "8px",
          display: "block",
        }}
      >
        <MailGreeting locale={locale} tone="hi" name={props.privateName} />
      </Span>

      <Span
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "24px",
          display: "block",
        }}
      >
        {t("email.creditPack.user.body", {
          credits: props.credits.toLocaleString(stableIntlLocale(locale)),
        })}
      </Span>

      <Section
        style={{
          backgroundColor: "#f0fdf4",
          borderRadius: "12px",
          padding: "20px 24px",
          marginBottom: "24px",
          border: "1px solid #bbf7d0",
          textAlign: "center",
        }}
      >
        <Span
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "#166534",
            display: "block",
          }}
        >
          +{props.credits.toLocaleString(stableIntlLocale(locale))}
        </Span>
        <Span
          style={{
            fontSize: "14px",
            color: "#15803d",
            display: "block",
          }}
        >
          {t("email.creditPack.user.noExpiry")}
        </Span>
      </Section>

      <Section style={{ textAlign: "center", marginBottom: "28px" }}>
        <Button
          href={publicLink("/", { origin: tracking.baseUrl, reader: locale })}
          style={{
            backgroundColor: "#2563eb",
            borderRadius: "8px",
            color: "#ffffff",
            fontSize: "16px",
            padding: "14px 40px",
            textDecoration: "none",
            fontWeight: "700",
          }}
        >
          {t("email.creditPack.user.cta")}
        </Button>
      </Section>

      <Span
        style={{
          fontSize: "15px",
          lineHeight: "1.6",
          color: "#374151",
          whiteSpace: "pre-line",
          display: "block",
        }}
      >
        {t("email.creditPack.user.signoff", { appName })}
      </Span>
    </EmailTemplate>
  );
}

// ============================================================================
// TEMPLATE DEFINITION
// ============================================================================

/** The only place that builds this subject; the amount reads as in the body. */
export function creditPackSubject(
  credits: number,
  locale: CountryLanguage,
): string {
  return scopedTranslation.scopedT(locale).t("email.creditPack.user.subject", {
    appName: configScopedTranslation.scopedT(locale).t("appName"),
    credits: credits.toLocaleString(stableIntlLocale(locale)),
  });
}

export const creditPackUserEmailTemplate: EmailTemplateDefinition<
  CreditPackEmailProps,
  typeof scopedTranslation,
  AdminAddCreditsPostRequestOutput,
  AdminAddCreditsPostResponseOutput,
  UndefinedType,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation,
  meta: {
    id: "credits-credit-pack-user",
    version: "1.0.0",
    name: "email.creditPack.user.title",
    description: "email.creditPack.user.previewText",
    category: "email.creditPack.user.title",
    path: "/credits/email.tsx",
    defaultSubject: "email.creditPack.user.subject",
    previewFields: {
      privateName: {
        type: "text",
        label: "email.creditPack.admin.labelUser",
        defaultValue: "Max",
        required: true,
      },
      userId: {
        type: "text",
        label: "email.creditPack.admin.labelUser",
        defaultValue: "example-user-id-123",
        required: true,
      },
      leadId: {
        type: "text",
        label: "email.creditPack.admin.labelUser",
        defaultValue: "example-lead-id-456",
        required: true,
      },
      credits: {
        type: "number",
        label: "email.creditPack.admin.labelCredits",
        defaultValue: 5000,
        required: true,
      },
      userEmail: {
        type: "email",
        label: "email.creditPack.admin.labelUser",
        defaultValue: "user@example.com",
        required: true,
      },
    },
  },
  schema: creditPackEmailPropsSchema,
  component: CreditPackUserEmail,
  subject: ({ props, locale }) => creditPackSubject(props.credits, locale),
  exampleProps: {
    privateName: "Max",
    userId: "example-user-id-123",
    leadId: "example-lead-id-456",
    credits: 5000,
    userEmail: "user@example.com",
  },
  render: async ({ requestData, locale, logger }) => {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [userRow] = await db
        .select({ email: users.email, privateName: users.privateName })
        .from(users)
        .where(eq(users.id, requestData.targetUserId));
      if (!userRow) {
        return fail({
          message: t("errors.userNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const [leadLink] = await db
        .select({ leadId: userLeadLinks.leadId })
        .from(userLeadLinks)
        .where(eq(userLeadLinks.userId, requestData.targetUserId));
      const leadId = leadLink?.leadId ?? requestData.targetUserId;
      const templateProps: CreditPackEmailProps = {
        privateName: userRow.privateName,
        userId: requestData.targetUserId,
        leadId,
        credits: requestData.amount,
        userEmail: userRow.email,
      };
      const tracking = createTrackingContext(
        locale,
        leadId,
        requestData.targetUserId,
      );
      return success({
        toEmail: templateProps.userEmail,
        toName: templateProps.privateName,
        subject: creditPackSubject(templateProps.credits, locale),
        leadId,
        jsx: creditPackUserEmailTemplate.component({
          props: templateProps,
          t,
          locale,
          recipientEmail: templateProps.userEmail,
          tracking,
        }),
      });
    } catch (err) {
      logger.error("Failed to render credit pack user email", parseError(err));
      return fail({
        message: t("email.creditPack.user.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  },
};
