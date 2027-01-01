import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import React from "react";

import type { ForwardLeadFn } from "../types";
import { scopedTranslation } from "./i18n";
import type { LeadNotificationEmailProps } from "./lead-notification.email";

export const forwardLead: ForwardLeadFn = async (
  credentials,
  lead,
  t,
  locale,
) => {
  const { notifyEmail, notifyEmailName } = credentials;
  const { firstName, email } = lead;

  if (!notifyEmail) {
    return success(undefined);
  }

  const { identityEnv } = await import("next-vibe/identity/env");
  const { CONTACT_NOTIFICATION_RECIPIENTS } =
    await import("@/contact/constants");
  const { contactClientRepository } =
    await import("@/contact/repository-client");
  const internal = [
    ...CONTACT_NOTIFICATION_RECIPIENTS,
    identityEnv.VIBE_ADMIN_USER_EMAIL,
    contactClientRepository.getSupportEmail(locale),
  ].some(
    (address) => address.toLowerCase() === notifyEmail.trim().toLowerCase(),
  );
  const { getInternalMailLocale } =
    await import("@/messenger/internal-mail-locale");
  const mailLocale = internal ? getInternalMailLocale() : locale;
  const { stableIntlLocale } =
    await import("next-vibe/core/i18n/core/language-utils");
  const now = new Date();
  const capturedAt = internal
    ? `${now.toLocaleString(stableIntlLocale(mailLocale), {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      })} UTC`
    : now.toISOString();
  const skillId = lead.listId ?? "unknown";

  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const { LeadNotificationEmail } = await import("./lead-notification.email");
  const { CampaignType } = await import("@/messenger/accounts/enum");

  const { t: emailT } = scopedTranslation.scopedT(mailLocale);

  const props: LeadNotificationEmailProps = {
    firstName,
    email,
    skillId,
    toName: notifyEmailName ?? "Creator",
    capturedAt,
    locale: mailLocale,
    requesterLocale: internal ? locale : undefined,
  };

  const jsx = React.createElement(LeadNotificationEmail, props);

  const { createEndpointLogger } = await import("next-vibe/logger/server");
  const logger = createEndpointLogger(false, locale);

  const result = await EmailSendingRepository.sendEmail(
    {
      jsx,
      subject: `${emailT("previewPrefix")} ${firstName} ${emailT("previewSuffix")}`,
      toEmail: notifyEmail,
      toName: notifyEmailName ?? "Creator",
      locale: mailLocale,
      templateId: "lead-magnet-forward",
      campaignType: CampaignType.TRANSACTIONAL,
    },
    logger,
    mailLocale,
  );

  if (!result.success) {
    return fail({
      message: t("errors.providerError"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }

  return success(undefined);
};
