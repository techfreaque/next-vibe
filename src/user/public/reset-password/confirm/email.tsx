/**
 * Password Reset Confirmation Email Template
 */

import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import type { ReactElement } from "react";
import { z } from "zod";

import { contactClientRepository } from "@/contact/repository-client";
import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import {
  createTrackingContext,
  type TrackingContext,
} from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import { ACCOUNT_START_PATH } from "../../login/account-start";
import type definition from "./definition";
import type {
  ResetPasswordConfirmPostRequestOutput,
  ResetPasswordConfirmPostResponseOutput,
} from "./definition";
import { scopedTranslation as confirmScopedTranslation } from "./i18n";

// ============================================================================
// SCHEMA
// ============================================================================

const passwordResetConfirmPropsSchema = z.object({
  publicName: z.string(),
  userId: z.string(),
});

type PasswordResetConfirmProps = z.infer<
  typeof passwordResetConfirmPropsSchema
>;

type ScopedT = ReturnType<typeof confirmScopedTranslation.scopedT>["t"];

// ============================================================================
// COMPONENT
// ============================================================================

function PasswordResetConfirmEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: PasswordResetConfirmProps;
  t: ScopedT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  const { t: globalT } = configScopedTranslation.scopedT(locale);
  const appName = globalT("appName");
  const loginUrl = publicLink(ACCOUNT_START_PATH, {
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    reader: locale,
  });

  return (
    <EmailTemplate
      locale={locale}
      title={t("email.title")}
      previewText={t("email.previewText", { appName })}
      recipientEmail={recipientEmail}
      tracking={tracking}
      showFeedback={false}
    >
      <Text
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "8px",
        }}
      >
        <MailGreeting locale={locale} tone="hi" name={props.publicName} />
      </Text>

      <Text
        style={{
          fontSize: "16px",
          lineHeight: "1.6",
          color: "#374151",
          marginBottom: "28px",
        }}
      >
        {t("email.successMessage")}
      </Text>

      <Section style={{ textAlign: "center", marginBottom: "28px" }}>
        <Button
          href={loginUrl}
          style={{
            backgroundColor: "#2563eb",
            borderRadius: "6px",
            color: "#ffffff",
            fontSize: "16px",
            fontWeight: "600",
            padding: "14px 32px",
            textDecoration: "none",
          }}
        >
          {t("email.loginButton", { appName })}
        </Button>
      </Section>

      <Text
        style={{
          fontSize: "15px",
          fontWeight: "700",
          lineHeight: "1.5",
          color: "#111827",
          borderTop: "1px solid #e5e7eb",
          paddingTop: "20px",
          marginBottom: "4px",
        }}
      >
        {t("email.securityTitle")}
      </Text>

      <Text
        style={{
          fontSize: "14px",
          lineHeight: "1.5",
          color: "#6b7280",
          marginTop: "0",
          marginBottom: "16px",
        }}
      >
        {t("email.securityWarning")}
      </Text>

      <Section style={{ textAlign: "center", marginBottom: "8px" }}>
        <Button
          href={`mailto:${contactClientRepository.getSupportEmail(locale)}`}
          style={{
            backgroundColor: "#ffffff",
            border: "1.5px solid #2563eb",
            borderRadius: "6px",
            color: "#2563eb",
            fontSize: "14px",
            fontWeight: "600",
            padding: "10px 24px",
            textDecoration: "none",
          }}
        >
          {t("email.supportButton")}
        </Button>
      </Section>
    </EmailTemplate>
  );
}

// ============================================================================
// TEMPLATE DEFINITION
// ============================================================================

export const passwordResetConfirmEmailTemplate: EmailTemplateDefinition<
  PasswordResetConfirmProps,
  typeof confirmScopedTranslation,
  ResetPasswordConfirmPostRequestOutput,
  ResetPasswordConfirmPostResponseOutput,
  never,
  typeof definition.POST.allowedRoles
> = {
  scopedTranslation: confirmScopedTranslation,
  meta: {
    id: "password-reset-confirm",
    version: "1.0.0",
    name: "emailTemplates.confirm.name",
    description: "emailTemplates.confirm.description",
    category: "emailTemplates.confirm.category",
    path: "/user/public/reset-password/confirm/email.tsx",
    defaultSubject: "email.subject",
    previewFields: {
      publicName: {
        type: "text",
        label: "emailTemplates.confirm.preview.publicName.label",
        description: "emailTemplates.confirm.preview.publicName.description",
        defaultValue: "Max Mustermann",
        required: true,
      },
      userId: {
        type: "text",
        label: "emailTemplates.confirm.preview.userId.label",
        description: "emailTemplates.confirm.preview.userId.description",
        defaultValue: "example-user-id-123",
        required: true,
      },
    },
  },
  schema: passwordResetConfirmPropsSchema,
  component: PasswordResetConfirmEmail,
  exampleProps: {
    publicName: "Max Mustermann",
    userId: "example-user-id-123",
  },
  render: async ({ requestData, locale, logger }) => {
    logger.debug("Rendering password reset confirmation email", {
      email: requestData.email,
    });

    const { t } = confirmScopedTranslation.scopedT(locale);
    const { t: globalT } = configScopedTranslation.scopedT(locale);
    const appName = globalT("appName");

    const userResponse = await UserRepository.getUserByEmail(
      requestData.email,
      UserDetailLevel.STANDARD,
      locale,
      logger,
    );
    if (!userResponse.success) {
      return fail({
        message: t("errors.no_email"),
        errorType: ErrorResponseTypes.NOT_FOUND,
        cause: userResponse,
      });
    }

    const user = userResponse.data;

    const templateProps: PasswordResetConfirmProps = {
      publicName: user.publicName,
      userId: user.id,
    };

    return success({
      toEmail: requestData.email,
      toName: user.publicName,
      subject: t("email.subject", { appName }),
      leadId: user.leadId,
      jsx: passwordResetConfirmEmailTemplate.component({
        props: templateProps,
        t,
        locale,
        recipientEmail: requestData.email,
        tracking: createTrackingContext(locale, user.leadId, user.id),
      }),
    });
  },
};
