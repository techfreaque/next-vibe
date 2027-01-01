import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLocaleFromLanguageAndCountry } from "next-vibe/core/i18n/core/language-utils";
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

import { RESET_TOKEN_EXPIRY } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import {
  createTrackingContext,
  type TrackingContext,
} from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";
import { scopedTranslation as resetTranslation } from "@/user/public/reset-password/i18n";
import { PasswordRepository } from "@/user/public/reset-password/repository";

import type definition from "./definition";
import type {
  UserCreateRequestOutput,
  UserCreateResponseOutput,
} from "./definition";
import { scopedTranslation, type UsersCreateT } from "./i18n";

const userInvitePropsSchema = z.object({
  name: z.string(),
  passwordUrl: z.url(),
  loginUrl: z.url(),
});

type UserInviteProps = z.infer<typeof userInvitePropsSchema>;

const paragraph = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#374151",
  marginBottom: "16px",
};

function UserInviteEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: UserInviteProps;
  t: UsersCreateT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  return (
    <EmailTemplate
      locale={locale}
      title={t("invite.title")}
      previewText={t("invite.preview")}
      recipientEmail={recipientEmail}
      tracking={tracking}
      showFeedback={false}
    >
      <Text style={paragraph}>
        <MailGreeting locale={locale} tone="hello" name={props.name} />
      </Text>
      <Text style={paragraph}>
        {t("invite.body", { appName, email: recipientEmail })}
      </Text>
      <Section style={{ textAlign: "center", margin: "28px 0" }}>
        <Button
          href={props.passwordUrl}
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
          {t("invite.button")}
        </Button>
      </Section>
      <Text style={{ ...paragraph, fontSize: "14px", color: "#6b7280" }}>
        {t("invite.expiry", {
          hours: RESET_TOKEN_EXPIRY,
          loginUrl: props.loginUrl,
        })}
      </Text>
    </EmailTemplate>
  );
}

/** Sent when an administrator creates an account without a password. */
export const userInviteEmailTemplate: EmailTemplateDefinition<
  UserInviteProps,
  typeof scopedTranslation,
  UserCreateRequestOutput,
  UserCreateResponseOutput,
  never,
  typeof definition.POST.allowedRoles
> = {
  scopedTranslation,
  meta: {
    id: "user-invite",
    version: "1.0.0",
    name: "invite.name",
    description: "invite.preview",
    category: "category",
    path: "/users/create/email.tsx",
    defaultSubject: "invite.subject",
    previewFields: {},
  },
  schema: userInvitePropsSchema,
  component: UserInviteEmail,
  exampleProps: {
    name: "Max Mustermann",
    passwordUrl: "https://example.com/user/reset-password/token123",
    loginUrl: "https://example.com/user/login",
  },
  render: async ({ requestData, logger }) => {
    const { email, password, language, country } = requestData.basicInfo;
    if (password) {
      return success({ skip: true as const, reason: "password was set" });
    }
    // The mail speaks the language chosen for the new account.
    const locale = getLocaleFromLanguageAndCountry(language, country);
    const { t } = scopedTranslation.scopedT(locale);
    const token = await PasswordRepository.createResetToken(
      email,
      locale,
      logger,
      resetTranslation.scopedT(locale).t,
    );
    if (!token.success) {
      return token;
    }
    if (token.data === null) {
      return fail({
        message: t("post.errors.internal.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const account = await UserRepository.getUserByEmail(
      email,
      UserDetailLevel.STANDARD,
      locale,
      logger,
    );
    if (!account.success) {
      return account;
    }
    const { leadId, id, privateName } = account.data;
    const link = (path: string): string =>
      publicLink(path, { origin: coreEnv.NEXT_PUBLIC_APP_URL, reader: locale });
    return success({
      toEmail: email,
      validUntil: new Date(Date.now() + RESET_TOKEN_EXPIRY * 60 * 60_000),
      toName: privateName,
      subject: t("invite.subject", {
        appName: configScopedTranslation.scopedT(locale).t("appName"),
      }),
      leadId,
      jsx: userInviteEmailTemplate.component({
        props: {
          name: privateName,
          passwordUrl: link(`/user/reset-password/${token.data}`),
          loginUrl: link("/user/login"),
        },
        t,
        locale,
        recipientEmail: email,
        tracking: createTrackingContext(locale, leadId, id),
      }),
    });
  },
};
